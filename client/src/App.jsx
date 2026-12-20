import { useCallback, useEffect, useState } from 'react';
import * as api from './api/client.js';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';
import Filters from './components/Filters.jsx';
import SummaryStrip from './components/SummaryStrip.jsx';

const noFilters = { status: '', type: '', q: '', sort: 'newest' };

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(noFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(undefined);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [list, summary] = await Promise.all([api.listApplications(filters), api.getStats()]);
      setApplications(list.applications);
      setStats(summary.stats);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(refresh, filters.q ? 250 : 0);
    return () => clearTimeout(timer);
  }, [refresh, filters.q]);

  function flash(message) {
    setNotice(message);
    setTimeout(() => setNotice(''), 3000);
  }

  async function save(data, id) {
    if (id) {
      await api.updateApplication(id, data);
      flash('Application updated');
    } else {
      await api.createApplication(data);
      flash('Application added');
    }
    setEditing(undefined);
    await refresh();
  }

  async function move(item, status) {
    try {
      await api.changeStatus(item._id, status);
      flash(`${item.company} moved to ${status}`);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete the application for ${item.company}?`)) return;
    try {
      await api.deleteApplication(item._id);
      flash('Application deleted');
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>Application Tracker</h1>
          <p className="muted">Every application, its status history and what is due next, in one place.</p>
        </div>
      </header>

      <SummaryStrip stats={stats} />

      <Filters filters={filters} onChange={setFilters} onNew={() => setEditing(null)} />

      {error ? <div className="banner error" role="alert">{error}</div> : null}
      {notice ? <div className="banner success" role="status">{notice}</div> : null}

      {loading && !applications.length ? (
        <p className="muted">Loading applications…</p>
      ) : (
        <ApplicationList applications={applications} onStatusChange={move} onEdit={setEditing} onDelete={remove} />
      )}

      {editing !== undefined ? (
        <ApplicationForm application={editing} onCancel={() => setEditing(undefined)} onSave={save} />
      ) : null}

      <footer className="footer muted small">
        MERN stack demo · Express API, MongoDB, React · synthetic seed data only
      </footer>
    </div>
  );
}
