import { Application, STATUSES } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';

const sortOptions = {
  newest: { appliedOn: -1, createdAt: -1 },
  oldest: { appliedOn: 1, createdAt: 1 },
  company: { company: 1, role: 1 },
  deadline: { deadline: 1, appliedOn: -1 },
  updated: { updatedAt: -1 },
};

export async function list(req, res) {
  const { status, type, q, sort = 'newest' } = req.query;
  const limit = req.query.limit === undefined ? 20 : Number(req.query.limit);
  const skip = req.query.skip === undefined ? 0 : Number(req.query.skip);

  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    throw new ApiError(400, 'limit must be a positive integer no greater than 100');
  }
  if (!Number.isSafeInteger(skip) || skip < 0) {
    throw new ApiError(400, 'skip must be a non-negative integer');
  }

  const filter = {};

  if (status) {
    if (!STATUSES.includes(status)) throw new ApiError(400, `status must be one of ${STATUSES.join(', ')}`);
    filter.status = status;
  }

  if (type) {
    if (!['internship', 'full-time'].includes(type)) throw new ApiError(400, 'type must be internship or full-time');
    filter.type = type;
  }

  if (q && q.trim()) {
    const match = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ company: match }, { role: match }, { source: match }, { notes: match }];
  }

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .sort(sortOptions[sort] ?? sortOptions.newest)
      .skip(skip)
      .limit(limit)
      .lean(),
    Application.countDocuments(filter),
  ]);
  res.json({ count: applications.length, total, applications });
}

export async function create(req, res) {
  const application = await Application.create(req.validatedBody);
  res.status(201).json({ application });
}

export async function get(req, res) {
  const application = await Application.findById(req.params.id);
  if (!application) throw new ApiError(404, 'No application with that id');
  res.json({ application });
}

export async function update(req, res) {
  const application = await Application.findById(req.params.id);
  if (!application) throw new ApiError(404, 'No application with that id');

  Object.assign(application, req.validatedBody);
  await application.save();

  res.json({ application });
}

export async function changeStatus(req, res) {
  const application = await Application.findById(req.params.id);
  if (!application) throw new ApiError(404, 'No application with that id');

  const { status } = req.validatedBody;
  if (application.status === status) throw new ApiError(400, `Already marked as ${status}`);

  application.status = status;
  await application.save();

  res.json({ application });
}

export async function remove(req, res) {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) throw new ApiError(404, 'No application with that id');
  res.status(204).end();
}

export async function stats(req, res) {
  const [statusRows, typeRows] = await Promise.all([
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]),
  ]);

  const byStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const row of statusRows) byStatus[row._id] = row.count;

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
      byType: Object.fromEntries(typeRows.map((row) => [row._id, row.count])),
      active: total - byStatus.Rejected - byStatus.Offer,
      upcomingDeadlines,
    },
  });
}
