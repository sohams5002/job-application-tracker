import { useState } from 'react';
import StatusBadge from './StatusBadge.jsx';
import { daysUntil, formatDate } from '../format.js';

const statuses = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

export default function ApplicationList({ applications, onStatusChange, onEdit, onDelete }) {
  const [openId, setOpenId] = useState(null);

  if (!applications.length) {
    return (
      <div className="empty">
        <h2>No applications match</h2>
        <p className="muted">Clear the filters, or add your first application.</p>
      </div>
    );
  }

  return (
    <ul className="list">
      {applications.map((item) => {
        const open = openId === item._id;
        const days = item.deadline ? daysUntil(item.deadline) : null;

        return (
          <li key={item._id} className={`row ${open ? 'expanded' : ''}`}>
            <div className="row-main">
              <button
                type="button"
                className="row-toggle"
                onClick={() => setOpenId(open ? null : item._id)}
                aria-expanded={open}
                title={open ? 'Hide history' : 'Show status history'}
              >
                {open ? '▾' : '▸'}
              </button>

              <div className="row-title">
                <span className="company">{item.company}</span>
                <span className="role">{item.role}</span>
              </div>

              <div className="row-meta">
                <span className="pill">{item.type === 'internship' ? 'Internship' : 'Full-time'}</span>
                {item.source ? <span className="muted small">{item.source}</span> : null}
              </div>

              <div className="row-dates">
                <span className="muted small">Applied {formatDate(item.appliedOn)}</span>
                {item.deadline ? (
                  <span className={`deadline ${days >= 0 && days <= 3 ? 'urgent' : ''}`}>
                    Due {formatDate(item.deadline)}
                  </span>
                ) : (
                  <span className="muted small">No deadline</span>
                )}
              </div>

              <div className="row-status">
                <StatusBadge status={item.status} />
              </div>

              <div className="row-actions">
                <select
                  value=""
                  onChange={(event) => event.target.value && onStatusChange(item, event.target.value)}
                  aria-label={`Change status for ${item.company}`}
                >
                  <option value="">Move to…</option>
                  {statuses
                    .filter((status) => status !== item.status)
                    .map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                </select>
                <button type="button" className="button ghost" onClick={() => onEdit(item)}>
                  Edit
                </button>
                <button type="button" className="button ghost danger" onClick={() => onDelete(item)}>
                  Delete
                </button>
              </div>
            </div>

            {open ? (
              <div className="row-detail">
                {item.notes ? <p className="notes">{item.notes}</p> : <p className="muted">No notes.</p>}
                {item.link ? (
                  <a href={item.link} target="_blank" rel="noreferrer" className="link">
                    {item.link}
                  </a>
                ) : null}

                <h3>Status history</h3>
                <ol className="history">
                  {item.history.map((entry, i) => (
                    <li key={i}>
                      <span className="history-dot" aria-hidden="true" />
                      <span className="history-status">{entry.status}</span>
                      <span className="history-date">{formatDate(entry.changedAt)}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
