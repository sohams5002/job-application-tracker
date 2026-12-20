import { STATUSES, TYPES } from '../models/Application.js';

function readText(errors, data, field, value, max) {
  if (value === undefined) return;
  if (typeof value !== 'string') {
    errors[field] = `${field} must be text`;
    return;
  }
  const trimmed = value.trim();
  if (trimmed.length > max) errors[field] = `${field} is too long`;
  else data[field] = trimmed;
}

function readDate(errors, data, field, value) {
  if (value === undefined) return;
  if (value === null || value === '') {
    data[field] = null;
    return;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) errors[field] = `${field} is not a valid date`;
  else data[field] = date;
}

export function validateCreate(body = {}) {
  const errors = {};
  const data = {};

  const company = typeof body.company === 'string' ? body.company.trim() : '';
  if (!company) errors.company = 'Company is required';
  else if (company.length > 120) errors.company = 'Company is too long';
  else data.company = company;

  const role = typeof body.role === 'string' ? body.role.trim() : '';
  if (!role) errors.role = 'Role is required';
  else if (role.length > 160) errors.role = 'Role is too long';
  else data.role = role;

  if (!TYPES.includes(body.type)) errors.type = `Type must be ${TYPES.join(' or ')}`;
  else data.type = body.type;

  readText(errors, data, 'source', body.source, 80);
  readText(errors, data, 'notes', body.notes, 2000);
  readDate(errors, data, 'appliedOn', body.appliedOn);
  readDate(errors, data, 'deadline', body.deadline);

  if (body.link !== undefined) {
    const link = typeof body.link === 'string' ? body.link.trim() : '';
    if (link && !/^https?:\/\//i.test(link)) errors.link = 'Link must start with http:// or https://';
    else data.link = link;
  }

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) errors.status = `Status must be one of ${STATUSES.join(', ')}`;
    else data.status = body.status;
  }

  return { errors, data };
}

export function validateUpdate(body = {}) {
  const errors = {};
  const data = {};

  if (body.company !== undefined) {
    const company = typeof body.company === 'string' ? body.company.trim() : '';
    if (!company) errors.company = 'Company is required';
    else if (company.length > 120) errors.company = 'Company is too long';
    else data.company = company;
  }

  if (body.role !== undefined) {
    const role = typeof body.role === 'string' ? body.role.trim() : '';
    if (!role) errors.role = 'Role is required';
    else if (role.length > 160) errors.role = 'Role is too long';
    else data.role = role;
  }

  if (body.type !== undefined) {
    if (!TYPES.includes(body.type)) errors.type = `Type must be ${TYPES.join(' or ')}`;
    else data.type = body.type;
  }

  readText(errors, data, 'source', body.source, 80);
  readText(errors, data, 'notes', body.notes, 2000);
  readDate(errors, data, 'appliedOn', body.appliedOn);
  readDate(errors, data, 'deadline', body.deadline);

  if (body.link !== undefined) {
    const link = typeof body.link === 'string' ? body.link.trim() : '';
    if (link && !/^https?:\/\//i.test(link)) errors.link = 'Link must start with http:// or https://';
    else data.link = link;
  }

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) errors.status = `Status must be one of ${STATUSES.join(', ')}`;
    else data.status = body.status;
  }

  if (!Object.keys(errors).length && !Object.keys(data).length) {
    errors.body = 'Nothing to update';
  }

  return { errors, data };
}

export function validateStatus(body = {}) {
  const errors = {};
  const data = {};

  if (!STATUSES.includes(body.status)) errors.status = `Status must be one of ${STATUSES.join(', ')}`;
  else data.status = body.status;

  return { errors, data };
}
