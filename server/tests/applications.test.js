// runs against an in-memory MongoDB, never the real one
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Application } from '../src/models/Application.js';

let mongod;
let app;

const sample = {
  company: 'Test Company',
  role: 'Backend Intern',
  type: 'internship',
  source: 'LinkedIn',
  appliedOn: '2026-12-01',
  deadline: '2026-12-31',
  notes: 'A note',
};

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  app = createApp({ logger: false });
});

after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Application.deleteMany({});
});

describe('POST /api/applications', () => {
  it('creates an application with defaults and an initial history entry', async () => {
    const res = await request(app).post('/api/applications').send(sample);

    assert.equal(res.status, 201);
    assert.equal(res.body.application.company, 'Test Company');
    assert.equal(res.body.application.status, 'Applied');
    assert.equal(res.body.application.history.length, 1);
    assert.equal(res.body.application.history[0].status, 'Applied');
    assert.ok(res.body.application._id);
  });

  it('rejects a missing company with a field-level 400', async () => {
    const res = await request(app).post('/api/applications').send({ ...sample, company: '   ' });

    assert.equal(res.status, 400);
    assert.equal(res.body.error.message, 'Validation failed');
    assert.match(res.body.error.details.company, /required/);
  });

  it('rejects an unknown status and an invalid type', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...sample, status: 'Ghosted', type: 'contract' });

    assert.equal(res.status, 400);
    assert.ok(res.body.error.details.status);
    assert.ok(res.body.error.details.type);
  });

  it('rejects a malformed JSON body', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send('{"company":');

    assert.equal(res.status, 400);
    assert.equal(res.body.error.message, 'Malformed JSON body');
  });
});

describe('GET /api/applications', () => {
  beforeEach(async () => {
    await Application.create([
      { ...sample, company: 'Alpha', status: 'Applied', type: 'internship' },
      { ...sample, company: 'Beta', status: 'Interview', type: 'full-time' },
      { ...sample, company: 'Gamma', status: 'Applied', type: 'full-time' },
    ]);
  });

  it('lists everything by default, newest first', async () => {
    const res = await request(app).get('/api/applications');
    assert.equal(res.status, 200);
    assert.equal(res.body.count, 3);
  });

  it('paginates results and rejects a limit above 100', async () => {
    const page = await request(app).get('/api/applications?limit=2&skip=1&sort=company');
    assert.equal(page.status, 200);
    assert.equal(page.body.count, 2);
    assert.equal(page.body.total, 3);
    assert.deepEqual(page.body.applications.map(({ company }) => company), ['Beta', 'Gamma']);

    const pastEnd = await request(app).get('/api/applications?limit=2&skip=5');
    assert.equal(pastEnd.status, 200);
    assert.equal(pastEnd.body.count, 0);
    assert.equal(pastEnd.body.total, 3);
    assert.deepEqual(pastEnd.body.applications, []);

    const invalidLimit = await request(app).get('/api/applications?limit=101');
    assert.equal(invalidLimit.status, 400);
  });

  it('filters by status and type', async () => {
    const byStatus = await request(app).get('/api/applications?status=Applied');
    assert.equal(byStatus.body.count, 2);

    const byType = await request(app).get('/api/applications?type=full-time');
    assert.equal(byType.body.count, 2);

    const both = await request(app).get('/api/applications?status=Applied&type=full-time');
    assert.equal(both.body.count, 1);
    assert.equal(both.body.applications[0].company, 'Gamma');
  });

  it('searches company and role text', async () => {
    const res = await request(app).get('/api/applications?q=bet');
    assert.equal(res.body.count, 1);
    assert.equal(res.body.applications[0].company, 'Beta');
  });

  it('rejects an invalid status filter', async () => {
    const res = await request(app).get('/api/applications?status=Nope');
    assert.equal(res.status, 400);
  });
});

describe('GET /api/applications/:id', () => {
  it('returns 404 for a valid but unknown id', async () => {
    const res = await request(app).get(`/api/applications/${new mongoose.Types.ObjectId()}`);
    assert.equal(res.status, 404);
    assert.match(res.body.error.message, /No application/);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await request(app).get('/api/applications/not-an-id');
    assert.equal(res.status, 400);
  });
});

describe('PATCH /api/applications/:id', () => {
  it('updates fields and keeps history intact', async () => {
    const created = await Application.create(sample);
    const res = await request(app)
      .patch(`/api/applications/${created._id}`)
      .send({ notes: 'Updated note', deadline: null });

    assert.equal(res.status, 200);
    assert.equal(res.body.application.notes, 'Updated note');
    assert.equal(res.body.application.deadline, null);
    assert.equal(res.body.application.history.length, 1);
  });

  it('rejects an empty update body', async () => {
    const created = await Application.create(sample);
    const res = await request(app).patch(`/api/applications/${created._id}`).send({});
    assert.equal(res.status, 400);
  });
});

describe('PATCH /api/applications/:id/status', () => {
  it('appends a history entry on each status change', async () => {
    const created = await Application.create(sample);

    const first = await request(app)
      .patch(`/api/applications/${created._id}/status`)
      .send({ status: 'Assessment' });
    assert.equal(first.status, 200);
    assert.equal(first.body.application.status, 'Assessment');
    assert.deepEqual(
      first.body.application.history.map((entry) => entry.status),
      ['Applied', 'Assessment']
    );

    const second = await request(app)
      .patch(`/api/applications/${created._id}/status`)
      .send({ status: 'Interview' });
    assert.deepEqual(
      second.body.application.history.map((entry) => entry.status),
      ['Applied', 'Assessment', 'Interview']
    );
    assert.ok(second.body.application.history.every((entry) => entry.changedAt));
  });

  it('rejects an invalid status', async () => {
    const created = await Application.create(sample);
    const res = await request(app)
      .patch(`/api/applications/${created._id}/status`)
      .send({ status: 'Hired' });

    assert.equal(res.status, 400);
    assert.ok(res.body.error.details.status);
  });

  it('rejects a no-op status change', async () => {
    const created = await Application.create(sample);
    const res = await request(app)
      .patch(`/api/applications/${created._id}/status`)
      .send({ status: 'Applied' });

    assert.equal(res.status, 400);
    assert.match(res.body.error.message, /Already/);
  });
});

describe('DELETE /api/applications/:id', () => {
  it('deletes and then returns 404 on a second delete', async () => {
    const created = await Application.create(sample);

    const first = await request(app).delete(`/api/applications/${created._id}`);
    assert.equal(first.status, 204);

    const second = await request(app).delete(`/api/applications/${created._id}`);
    assert.equal(second.status, 404);
  });
});

describe('GET /api/stats', () => {
  it('counts by status and returns at most three upcoming deadlines', async () => {
    const future = new Date();
    future.setDate(future.getDate() + 5);
    const later = new Date();
    later.setDate(later.getDate() + 10);
    const past = new Date();
    past.setDate(past.getDate() - 5);

    await Application.create([
      { ...sample, company: 'A', status: 'Applied', deadline: future },
      { ...sample, company: 'B', status: 'Applied', deadline: later },
      { ...sample, company: 'C', status: 'Interview', deadline: past },
      { ...sample, company: 'D', status: 'Rejected', deadline: future },
      { ...sample, company: 'E', status: 'Applied', deadline: null },
      { ...sample, company: 'F', status: 'Assessment', deadline: later },
      { ...sample, company: 'G', status: 'Assessment', deadline: later },
    ]);

    const res = await request(app).get('/api/stats');

    assert.equal(res.status, 200);
    assert.equal(res.body.stats.total, 7);
    assert.equal(res.body.stats.byStatus.Applied, 3);
    assert.equal(res.body.stats.byStatus.Interview, 1);
    assert.equal(res.body.stats.byStatus.Assessment, 2);
    assert.equal(res.body.stats.byStatus.Rejected, 1);
    assert.equal(res.body.stats.upcomingDeadlines.length, 3);
    assert.ok(
      res.body.stats.upcomingDeadlines.every(
        (item) => item.deadline && new Date(item.deadline) >= new Date(new Date().setHours(0, 0, 0, 0))
      )
    );
    assert.ok(!res.body.stats.upcomingDeadlines.some((item) => item.status === 'Rejected'));
  });

  it('returns zero counts on an empty database', async () => {
    const res = await request(app).get('/api/stats');
    assert.equal(res.body.stats.total, 0);
    assert.equal(res.body.stats.byStatus.Applied, 0);
    assert.deepEqual(res.body.stats.upcomingDeadlines, []);
  });
});

describe('unknown routes', () => {
  it('returns a JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    assert.equal(res.status, 404);
    assert.match(res.body.error.message, /No route/);
  });
});
