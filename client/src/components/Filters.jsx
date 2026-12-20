const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

export default function Filters({ filters, onChange, onNew }) {
  const set = (field) => (event) => onChange({ ...filters, [field]: event.target.value });

  return (
    <div className="toolbar">
      <input
        type="search"
        className="search"
        placeholder="Search company, role or notes"
        value={filters.q}
        onChange={set('q')}
        aria-label="Search applications"
      />

      <select value={filters.status} onChange={set('status')} aria-label="Filter by status">
        <option value="">All statuses</option>
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      <select value={filters.type} onChange={set('type')} aria-label="Filter by type">
        <option value="">All types</option>
        <option value="internship">Internship</option>
        <option value="full-time">Full-time</option>
      </select>

      <select value={filters.sort} onChange={set('sort')} aria-label="Sort">
        <option value="newest">Newest applied</option>
        <option value="oldest">Oldest applied</option>
        <option value="deadline">Deadline soonest</option>
        <option value="company">Company A–Z</option>
        <option value="updated">Recently updated</option>
      </select>

      <button type="button" className="button primary" onClick={onNew}>
        New application
      </button>
    </div>
  );
}
