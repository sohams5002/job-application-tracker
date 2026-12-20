import { useState } from 'react';
import StatusBadge from './StatusBadge.jsx';
import { formatDate, daysUntil } from '../format.js';

const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

function History({ entries }) {
  return (
    <ol className="history">
      {entries.map((entry, index) => (
        <li key={`${entry.status}-${index}`}>
          <span className="history-dot" aria-hidden="true" />
          <span className="history-status">{entry.status}</span>
          <span className="history-date">{formatDate(entry.changedAt)}</span>
        </li>
      ))}
    </ol>
  );
}

export default function ApplicationList({ applications, onStatusChange, onEdit, onDelete }) {
  const [expandedId, setExpandedId] = useState(null);

  if (applications.length === 0) {
    return (
      <div className="empty">
        <h2>No applications match</h2>
        <p className="muted">Clear the filters, or add your first application.</p>
      </div>
    );
  }

  return (
    <ul className="list">
      {applications.map((application) => {
        const expanded = expandedId === application._id;
        const days = application.deadline ? daysUntil(application.deadline) : null;

        return (
          <li key={application._id} className={`row ${expanded ? 'expanded' : ''}`}>
            <div className="row-main">
              <button
                type="button"
                className="row-toggle"
                onClick={() => setExpandedId(expanded ? null : application._id)}
                aria-expanded={expanded}
                title={expanded ? 'Hide history' : 'Show status history'}
              >
                {expanded ? '▾' : '▸'}
              </button>

              <div className="row-title">
                <span className="company">{application.company}</span>
                <span className="role">{application.role}</span>
              </div>

              <div className="row-meta">
                <span className="pill">{application.type === 'internship' ? 'Internship' : 'Full-time'}</span>
                {application.source ? <span className="muted small">{application.source}</span> : null}
              </div>

              <div className="row-dates">
                <span className="muted small">Applied {formatDate(application.appliedOn)}</span>
                {application.deadline ? (
                  <span className={`deadline ${days !== null && days >= 0 && days <= 3 ? 'urgent' : ''}`}>
                    Due {formatDate(application.deadline)}
                  </span>
                ) : (
                  <span className="muted small">No deadline</span>
                )}
              </div>

              <div className="row-status">
                <StatusBadge status={application.status} />
              </div>

              <div className="row-actions">
                <select
                  value=""
                  onChange={(event) => {
                    if (event.target.value) onStatusChange(application, event.target.value);
                  }}
                  aria-label={`Change status for ${application.company}`}
                >
                  <option value="">Move to…</option>
                  {STATUSES.filter((status) => status !== application.status).map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <button type="button" className="button ghost" onClick={() => onEdit(application)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="button ghost danger"
                  onClick={() => onDelete(application)}
                >
                  Delete
                </button>
              </div>
            </div>

            {expanded ? (
              <div className="row-detail">
                {application.notes ? <p className="notes">{application.notes}</p> : <p className="muted">No notes.</p>}
                {application.link ? (
                  <a href={application.link} target="_blank" rel="noreferrer" className="link">
                    {application.link}
                  </a>
                ) : null}
                <h3>Status history</h3>
                <History entries={application.history} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
