import { useCallback, useEffect, useState } from 'react';
import * as api from './api/client.js';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';
import Filters from './components/Filters.jsx';
import SummaryStrip from './components/SummaryStrip.jsx';

const defaultFilters = { status: '', type: '', q: '', sort: 'newest' };

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [formFor, setFormFor] = useState(undefined); // undefined = closed, null = create, object = edit

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, statsResponse] = await Promise.all([api.listApplications(filters), api.getStats()]);
      setApplications(list.applications);
      setStats(statsResponse.stats);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(load, filters.q ? 250 : 0);
    return () => clearTimeout(timer);
  }, [load, filters.q]);

  function flash(message) {
    setNotice(message);
    setTimeout(() => setNotice(''), 3000);
  }

  async function handleSave(payload, id) {
    if (id) {
      await api.updateApplication(id, payload);
      flash('Application updated');
    } else {
      await api.createApplication(payload);
      flash('Application added');
    }
    setFormFor(undefined);
    await load();
  }

  async function handleStatusChange(application, status) {
    try {
      await api.changeStatus(application._id, status);
      flash(`${application.company} moved to ${status}`);
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDelete(application) {
    if (!window.confirm(`Delete the application for ${application.company}?`)) return;
    try {
      await api.deleteApplication(application._id);
      flash('Application deleted');
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>Application Tracker</h1>
          <p className="muted">
            Every application, its status history and what is due next, in one place.
          </p>
        </div>
      </header>

      <SummaryStrip stats={stats} />

      <Filters filters={filters} onChange={setFilters} onNew={() => setFormFor(null)} />

      {error ? (
        <div className="banner error" role="alert">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div className="banner success" role="status">
          {notice}
        </div>
      ) : null}

      {loading && applications.length === 0 ? (
        <p className="muted">Loading applications…</p>
      ) : (
        <ApplicationList
          applications={applications}
          onStatusChange={handleStatusChange}
          onEdit={(application) => setFormFor(application)}
          onDelete={handleDelete}
        />
      )}

      {formFor !== undefined ? (
        <ApplicationForm
          application={formFor}
          onCancel={() => setFormFor(undefined)}
          onSave={handleSave}
        />
      ) : null}

      <footer className="footer muted small">
        MERN stack demo · Express API, MongoDB, React · synthetic seed data only
      </footer>
    </div>
  );
}
