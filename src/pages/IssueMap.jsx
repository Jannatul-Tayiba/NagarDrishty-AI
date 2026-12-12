import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { getAllReports } from '../api/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import SeverityBadge from '../components/SeverityBadge.jsx';
import { CATEGORIES, catOf, SYLHET_CENTER } from '../constants.js';

const SEV_COLOR = { high: '#dc2626', medium: '#f59e0b', low: '#16a34a' };

const STATUS_FILTERS = [
  ['all', 'All'],
  ['reported', 'Reported'],
  ['in_progress', 'In Progress'],
  ['resolved', 'Resolved'],
];

export default function IssueMap() {
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAllReports()
      .then(setReports)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const shown = useMemo(
    () =>
      reports.filter(
        (r) =>
          (status === 'all' || r.status === status) &&
          (category === 'all' || r.category === category)
      ),
    [reports, status, category]
  );

  const urgent = useMemo(
    () =>
      reports
        .filter((r) => r.status !== 'resolved')
        .sort((a, b) => b.upvotes - a.upvotes)
        .slice(0, 3),
    [reports]
  );

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1>Issue map</h1>
            <p>{loading ? 'Loading…' : `${shown.length} of ${reports.length} issues shown`}</p>
          </div>
        </div>

        {error && <div className="alert alert-error" role="alert">{error}</div>}

        <div className="map-filters">
          <div className="tabs" role="tablist" aria-label="Filter by status">
            {STATUS_FILTERS.map(([value, label]) => (
              <button
                key={value}
                role="tab"
                aria-selected={status === value}
                className={`tab ${status === value ? 'active' : ''}`}
                onClick={() => setStatus(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            className="cat-select"
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.icon} {c.label}</option>
            ))}
          </select>
        </div>

        <div className="map-box tall">
          <MapContainer center={SYLHET_CENTER} zoom={13} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {shown.map((r) => (
              <CircleMarker
                key={r.id}
                center={[r.lat, r.lng]}
                radius={r.status === 'resolved' ? 8 : 11}
                pathOptions={{
                  color: '#ffffff',
                  weight: 2,
                  fillColor: SEV_COLOR[r.severity] || SEV_COLOR.low,
                  fillOpacity: r.status === 'resolved' ? 0.45 : 0.9,
                }}
              >
                <Popup>
                  <div className="popup">
                    <strong>{r.title}</strong>
                    <div className="popup-meta">{catOf(r.category).icon} {catOf(r.category).label}</div>
                    <div className="popup-badges">
                      <StatusBadge status={r.status} />
                      <SeverityBadge severity={r.severity} />
                    </div>
                    <div className="popup-meta">▲ {r.upvotes} affected</div>
                    <Link to={`/report/${r.id}`} className="popup-link">View details →</Link>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>

        <div className="legend" aria-label="Map legend">
          <span><i style={{ background: SEV_COLOR.high }} /> High priority</span>
          <span><i style={{ background: SEV_COLOR.medium }} /> Medium</span>
          <span><i style={{ background: SEV_COLOR.low }} /> Low</span>
          <span className="muted-text">Faded = resolved</span>
        </div>

        {urgent.length > 0 && (
          <>
            <h2 className="sec-title">🔥 Most affected right now</h2>
            <div className="trending">
              {urgent.map((r) => (
                <Link key={r.id} to={`/report/${r.id}`} className="trend-card">
                  <strong>{r.title}</strong>
                  <span>{catOf(r.category).icon} {catOf(r.category).label} · ▲ {r.upvotes} affected</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}