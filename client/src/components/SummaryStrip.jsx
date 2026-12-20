import { formatDate, daysUntil } from '../format.js';

function Stat({ label, value, tone = '' }) {
  return (
    <div className={`stat ${tone}`}>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

export default function SummaryStrip({ stats }) {
  if (!stats) return null;

  const { total, byStatus, active, upcomingDeadlines } = stats;

  return (
    <section className="summary" aria-label="Summary">
      <div className="summary-stats">
        <Stat label="Total" value={total} />
        <Stat label="Active" value={active} />
        <Stat label="Interviews" value={byStatus.Interview} tone="tone-interview" />
        <Stat label="Offers" value={byStatus.Offer} tone="tone-offer" />
        <Stat label="Rejected" value={byStatus.Rejected} tone="tone-rejected" />
      </div>

      <div className="summary-deadlines">
        <h2>Next deadlines</h2>
        {upcomingDeadlines.length === 0 ? (
          <p className="muted">Nothing due. Add a deadline to an application to see it here.</p>
        ) : (
          <ul>
            {upcomingDeadlines.map((item) => {
              const days = daysUntil(item.deadline);
              return (
                <li key={item._id}>
                  <span className="deadline-company">{item.company}</span>
                  <span className="deadline-role">{item.role}</span>
                  <span className={`deadline-when ${days <= 3 ? 'urgent' : ''}`}>
                    {formatDate(item.deadline)} · {days === 0 ? 'today' : `in ${days}d`}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
