/**
 * Thin fetch wrapper around the REST API. Every function returns parsed JSON
 * or throws an ApiError carrying the message and field details from the
 * server, so components never parse error shapes themselves.
 */
const BASE_URL = '/api';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (response.status === 204) return null;

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const message = body?.error?.message ?? `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, body?.error?.details);
  }

  return body;
}

export function listApplications({ status, type, q, sort } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (type) params.set('type', type);
  if (q) params.set('q', q);
  if (sort) params.set('sort', sort);
  const query = params.toString();
  return request(`/applications${query ? `?${query}` : ''}`);
}

export function createApplication(payload) {
  return request('/applications', { method: 'POST', body: JSON.stringify(payload) });
}

export function updateApplication(id, payload) {
  return request(`/applications/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
}

export function changeStatus(id, status) {
  return request(`/applications/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteApplication(id) {
  return request(`/applications/${id}`, { method: 'DELETE' });
}

export function getStats() {
  return request('/stats');
}
