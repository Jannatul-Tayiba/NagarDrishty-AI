export const CATEGORIES = [
  { value: 'road', label: 'Damaged Road', icon: '🛣️' },
  { value: 'garbage', label: 'Garbage', icon: '🗑️' },
  { value: 'light', label: 'Streetlight', icon: '💡' },
  { value: 'water', label: 'Waterlogging', icon: '🌊' },
  { value: 'safety', label: 'Unsafe Place', icon: '⚠️' },
];

export const catOf = (value) =>
  CATEGORIES.find((c) => c.value === value) || { value, label: 'Other', icon: '📍' };

export const SYLHET_CENTER = [24.8949, 91.8687];

export const fmtDate = (ts) =>
  new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });