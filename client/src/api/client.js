const base = '/api';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const res = await fetch(base + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) return null;

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(body?.error?.message ?? `Request failed (${res.status})`, res.status, body?.error?.details);
  }
  return body;
}

export function listApplications(filters = {}) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();
  return request(`/applications${query ? `?${query}` : ''}`);
}

export const createApplication = (data) => request('/applications', { method: 'POST', body: JSON.stringify(data) });
export const updateApplication = (id, data) => request(`/applications/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
export const changeStatus = (id, status) => request(`/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
export const deleteApplication = (id) => request(`/applications/${id}`, { method: 'DELETE' });
export const getStats = () => request('/stats');
