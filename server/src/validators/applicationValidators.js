import { STATUSES, TYPES } from '../models/Application.js';

const MAX = {
  company: 120,
  role: 160,
  source: 80,
  link: 500,
  notes: 2000,
};

function asTrimmedString(value) {
  return typeof value === 'string' ? value.trim() : value;
}

function checkString(errors, data, field, value, { required = false } = {}) {
  if (value === undefined) return;
  if (value === null) {
    if (required) errors[field] = `${field} is required`;
    return;
  }
  if (typeof value !== 'string') {
    errors[field] = `${field} must be a string`;
    return;
  }
  const trimmed = asTrimmedString(value);
  if (required && trimmed.length === 0) {
    errors[field] = `${field} is required`;
    return;
  }
  if (trimmed.length > MAX[field]) {
    errors[field] = `${field} must be ${MAX[field]} characters or fewer`;
    return;
  }
  data[field] = trimmed;
}

function checkDate(errors, data, field, value, { required = false } = {}) {
  if (value === undefined) return;
  if (value === null || value === '') {
    if (required) {
      errors[field] = `${field} is required`;
      return;
    }
    data[field] = null;
    return;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    errors[field] = `${field} must be a valid date`;
    return;
  }
  data[field] = parsed;
}

function checkEnum(errors, data, field, value, allowed) {
  if (value === undefined) return;
  if (!allowed.includes(value)) {
    errors[field] = `${field} must be one of: ${allowed.join(', ')}`;
    return;
  }
  data[field] = value;
}

function checkLink(errors, data, value) {
  if (value === undefined) return;
  if (value === null) {
    data.link = '';
    return;
  }
  checkString(errors, data, 'link', value);
  if (errors.link || !data.link) return;
  try {
    const url = new URL(data.link);
    if (!['http:', 'https:'].includes(url.protocol)) {
      errors.link = 'link must start with http:// or https://';
    }
  } catch {
    errors.link = 'link must be a valid URL';
  }
}

/** Full validation for POST /api/applications. */
export function validateCreate(body = {}) {
  const errors = {};
  const data = {};

  checkString(errors, data, 'company', body.company, { required: true });
  checkString(errors, data, 'role', body.role, { required: true });
  checkEnum(errors, data, 'type', body.type, TYPES);
  if (body.type === undefined) errors.type = `type is required and must be one of: ${TYPES.join(', ')}`;
  checkString(errors, data, 'source', body.source);
  checkLink(errors, data, body.link);
  checkDate(errors, data, 'appliedOn', body.appliedOn);
  checkDate(errors, data, 'deadline', body.deadline);
  checkEnum(errors, data, 'status', body.status, STATUSES);
  checkString(errors, data, 'notes', body.notes);

  return { errors, data };
}

/** Partial validation for PATCH /api/applications/:id. */
export function validateUpdate(body = {}) {
  const errors = {};
  const data = {};

  checkString(errors, data, 'company', body.company, { required: true });
  checkString(errors, data, 'role', body.role, { required: true });
  checkEnum(errors, data, 'type', body.type, TYPES);
  checkString(errors, data, 'source', body.source);
  checkLink(errors, data, body.link);
  checkDate(errors, data, 'appliedOn', body.appliedOn);
  checkDate(errors, data, 'deadline', body.deadline);
  checkEnum(errors, data, 'status', body.status, STATUSES);
  checkString(errors, data, 'notes', body.notes);

  if (Object.keys(data).length === 0 && Object.keys(errors).length === 0) {
    errors.body = 'Provide at least one field to update';
  }

  return { errors, data };
}

/** Validation for PATCH /api/applications/:id/status. */
export function validateStatusChange(body = {}) {
  const errors = {};
  const data = {};

  if (body.status === undefined) {
    errors.status = `status is required and must be one of: ${STATUSES.join(', ')}`;
  } else {
    checkEnum(errors, data, 'status', body.status, STATUSES);
  }

  return { errors, data };
}
