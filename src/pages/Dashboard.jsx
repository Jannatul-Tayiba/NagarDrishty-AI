import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getMyReports } from '../api/api.js';
import ReportCard from '../components/ReportCard.jsx';

const FILTERS = [
  ['all', 'All'],
  ['reported', 'Reported'],
  ['in_progress', 'In Progress'],
  ['resolved', 'Resolved'],
];

export default function Dashboard() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyReports()
      .then(setReports)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const shown = filter === 'all' ? reports : reports.filter((r) => r.status === filter);
  const count = (s) => reports.filter((r) => r.status === s).length;

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1>Hello, {user.name.split(' ')[0]} 👋</h1>
            <p>Here are the problems you've reported.</p>
          </div>
          <Link to="/report/new" className="btn btn-primary">+ New report</Link>
        </div>

        <div className="mini-stats">
          <div><strong>{reports.length}</strong><span>Total</span></div>
          <div><strong>{count('in_progress')}</strong><span>In progress</span></div>
          <div><strong>{count('resolved')}</strong><span>Resolved</span></div>
        </div>

        <div className="tabs" role="tablist">
          {FILTERS.map(([value, label]) => (
            <button
              key={value}
              role="tab"
              aria-selected={filter === value}
              className={`tab ${filter === value ? 'active' : ''}`}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {loading && <p className="muted-text">Loading your reports…</p>}

        {!loading && shown.length === 0 && (
          <div className="empty">
            <div className="icon">📭</div>
            <p>{filter === 'all' ? "You haven't reported anything yet." : 'No reports with this status.'}</p>
            {filter === 'all' && (
              <Link to="/report/new" className="btn btn-primary">Report your first problem</Link>
            )}
          </div>
        )}

        <div className="report-list">
          {shown.map((r) => <ReportCard key={r.id} report={r} />)}
        </div>
      </div>
    </div>
  );
}