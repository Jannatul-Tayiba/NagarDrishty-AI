const MAP = {
  high: ['badge-sev-high', '🔴 High'],
  medium: ['badge-sev-medium', '🟠 Medium'],
  low: ['badge-sev-low', '🟢 Low'],
};

export default function SeverityBadge({ severity }) {
  const [cls, label] = MAP[severity] || MAP.low;
  return <span className={`badge ${cls}`}>{label} priority</span>;
}