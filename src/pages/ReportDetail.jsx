import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { getReport, upvoteReport, advanceStatus } from '../api/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import SeverityBadge from '../components/SeverityBadge.jsx';
import { catOf, fmtDate } from '../constants.js';
import '../components/LocationPicker.jsx'; // loads the marker icon fix

const STEPS = [
  ['reported', 'Reported', 'Your report was received and analyzed.'],
  ['in_progress', 'In Progress', 'Authorities are working on this issue.'],
  ['resolved', 'Resolved', 'The problem has been fixed.'],
];

export default function ReportDetail() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getReport(id).then(setReport).catch((e) => setError(e.message));
  }, [id]);

  if (error) {
    return (
      <div className="page"><div className="container">
        <div className="alert alert-error" role="alert">{error}</div>
        <Link to="/dashboard" className="btn btn-primary">Back to dashboard</Link>
      </div></div>
    );
  }
  if (!report) return <div className="page"><div className="container"><p className="muted-text">Loading…</p></div></div>;

  const cat = catOf(report.category);
  const aiCat = catOf(report.aiCategory || report.category);
  const reachedIndex = STEPS.findIndex(([s]) => s === report.status);
  const timeFor = (s) => report.timeline.find((t) => t.status === s)?.at;

  return (
    <div className="page">
      <div className="container narrow">
        <Link to="/dashboard" className="back-link">← Back</Link>

        <div className="panel">
          <div className="detail-head">
            <h1>{report.title}</h1>
            <StatusBadge status={report.status} />
          </div>
          <p className="report-meta">
            {cat.icon} {cat.label} · {report.address || 'Pinned location'} · {fmtDate(report.createdAt)}
          </p>

          {report.photo && <img className="detail-photo" src={report.photo} alt={`Photo of: ${report.title}`} />}
          <p className="detail-desc">{report.description}</p>

          <div className="ai-panel">
            <h3>🤖 AI analysis</h3>
            <div className="ai-row"><span>Urgency</span><SeverityBadge severity={report.severity} /></div>
            <div className="ai-row"><span>Detected category</span><strong>{aiCat.icon} {aiCat.label}</strong></div>
            {report.duplicateOf ? (
              <div className="alert alert-warn">
                ⚠️ This looks similar to a nearby open report.{' '}
                <Link to={`/report/${report.duplicateOf}`}>View it</Link> and upvote instead of reporting twice.
              </div>
            ) : (
              <div className="ai-row"><span>Duplicates</span><strong>None found nearby</strong></div>
            )}
          </div>

          <h3 className="sec-title">Progress</h3>
          <ol className="timeline">
            {STEPS.map(([s, label, text], i) => (
              <li key={s} className={i <= reachedIndex ? 'done' : ''}>
                <div className="dot" />
                <div>
                  <strong>{label}</strong>
                  <p>{i <= reachedIndex ? `${text} · ${fmtDate(timeFor(s))}` : 'Waiting…'}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="detail-actions">
            <button
              className="btn btn-outline"
              onClick={async () => setReport(await upvoteReport(report.id))}
            >
              ▲ I'm affected too ({report.upvotes})
            </button>
            {report.status !== 'resolved' && (
              <button
                className="btn btn-outline demo-btn"
                title="Demo tool: simulates an admin updating the status"
                onClick={async () => setReport(await advanceStatus(report.id))}
              >
                🧪 Demo: advance status
              </button>
            )}
          </div>

          <h3 className="sec-title">Location</h3>
          <div className="map-box small">
            <MapContainer center={[report.lat, report.lng]} zoom={16} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[report.lat, report.lng]} />
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
}