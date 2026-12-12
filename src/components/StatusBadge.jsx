const MAP = {
  reported: ['badge-reported', 'Reported'],
  in_progress: ['badge-progress', 'In Progress'],
  resolved: ['badge-resolved', 'Resolved'],
};

export default function StatusBadge({ status }) {
  const [cls, label] = MAP[status] || MAP.reported;
  return <span className={`badge ${cls}`}>{label}</span>;
}