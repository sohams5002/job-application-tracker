import { Application, STATUSES } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';

const SORTS = {
  newest: { appliedOn: -1, createdAt: -1 },
  oldest: { appliedOn: 1, createdAt: 1 },
  company: { company: 1, role: 1 },
  deadline: { deadline: 1, appliedOn: -1 },
  updated: { updatedAt: -1 },
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** GET /api/applications?status=&type=&q=&sort= */
export async function listApplications(req, res) {
  const { status, type, q, sort = 'newest' } = req.query;
  const filter = {};

  if (status) {
    if (!STATUSES.includes(status)) {
      throw ApiError.badRequest(`status must be one of: ${STATUSES.join(', ')}`);
    }
    filter.status = status;
  }
  if (type) {
    if (!['internship', 'full-time'].includes(type)) {
      throw ApiError.badRequest('type must be one of: internship, full-time');
    }
    filter.type = type;
  }
  if (q && q.trim()) {
    const pattern = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }, { source: pattern }, { notes: pattern }];
  }

  const sortSpec = SORTS[sort] ?? SORTS.newest;
  const applications = await Application.find(filter).sort(sortSpec).lean({ virtuals: false });

  res.json({ count: applications.length, applications });
}

/** POST /api/applications */
export async function createApplication(req, res) {
  const application = await Application.create(req.validatedBody);
  res.status(201).json({ application });
}

/** GET /api/applications/:id */
export async function getApplication(req, res) {
  const application = await Application.findById(req.params.id);
  if (!application) throw ApiError.notFound(`No application with id ${req.params.id}`);
  res.json({ application });
}

/** PATCH /api/applications/:id */
export async function updateApplication(req, res) {
  const application = await Application.findById(req.params.id);
  if (!application) throw ApiError.notFound(`No application with id ${req.params.id}`);

  Object.assign(application, req.validatedBody);
  await application.save();

  res.json({ application });
}

/** PATCH /api/applications/:id/status */
export async function changeStatus(req, res) {
  const application = await Application.findById(req.params.id);
  if (!application) throw ApiError.notFound(`No application with id ${req.params.id}`);

  const { status } = req.validatedBody;
  if (application.status === status) {
    throw ApiError.badRequest(`Application is already in status ${status}`);
  }

  application.status = status;
  await application.save();

  res.json({ application });
}

/** DELETE /api/applications/:id */
export async function deleteApplication(req, res) {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) throw ApiError.notFound(`No application with id ${req.params.id}`);
  res.status(204).send();
}

/** GET /api/stats */
export async function getStats(req, res) {
  const [statusRows, typeRows] = await Promise.all([
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]),
  ]);

  const byStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const row of statusRows) byStatus[row._id] = row.count;

  const byType = Object.fromEntries(typeRows.map((row) => [row._id, row.count]));
  const total = statusRows.reduce((sum, row) => sum + row.count, 0);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const upcomingDeadlines = await Application.find({
    deadline: { $gte: startOfToday },
    status: { $nin: ['Rejected', 'Offer'] },
  })
    .sort({ deadline: 1 })
    .limit(3)
    .select('company role deadline status type')
    .lean();

  res.json({
    stats: {
      total,
      byStatus,
      byType,
      active: total - byStatus.Rejected - byStatus.Offer,
      upcomingDeadlines,
    },
  });
}
