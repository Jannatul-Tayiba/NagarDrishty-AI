import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import SeverityBadge from './SeverityBadge.jsx';
import { catOf, fmtDate } from '../constants.js';

export default function ReportCard({ report }) {
  const cat = catOf(report.category);
  return (
    <Link to={`/report/${report.id}`} className="report-card">
      <div className="thumb">
        {report.photo ? <img src={report.photo} alt="" /> : <span>{cat.icon}</span>}
      </div>
      <div className="report-body">
        <div className="report-top">
          <h3>{report.title}</h3>
          <StatusBadge status={report.status} />
        </div>
        <p className="report-meta">
          {cat.icon} {cat.label} · {report.address || 'Pinned location'} · {fmtDate(report.createdAt)}
        </p>
        <div className="report-bottom">
          <SeverityBadge severity={report.severity} />
          <span className="report-votes">▲ {report.upvotes}</span>
        </div>
      </div>
    </Link>
  );
}