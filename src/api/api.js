// ------------------------------------------------------------
// Flip USE_MOCK to false when Member 2's backend is ready,
// and set BASE_URL to their server address.
// ------------------------------------------------------------
export const USE_MOCK = true;
const BASE_URL = 'http://localhost:5000/api';

const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms));

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

async function request(path, options = {}) {
  const token = localStorage.getItem('nd_token');
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

// ---------------- AUTH ----------------
export async function registerUser({ name, email, password }) {
  if (!USE_MOCK) {
    return request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
  }
  await delay();
  const users = load('nd_users', []);
  if (users.some((u) => u.email === email.toLowerCase())) {
    throw new Error('An account with this email already exists.');
  }
  const user = { id: Date.now(), name, email: email.toLowerCase(), password };
  save('nd_users', [...users, user]);
  return { token: `mock-${user.id}`, user: { id: user.id, name, email: user.email } };
}

export async function loginUser({ email, password }) {
  if (!USE_MOCK) {
    return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  }
  await delay();
  const users = load('nd_users', []);
  const found = users.find((u) => u.email === email.toLowerCase() && u.password === password);
  if (!found) throw new Error('Incorrect email or password.');
  return { token: `mock-${found.id}`, user: { id: found.id, name: found.name, email: found.email } };
}

// ---------------- STATS ----------------
export async function getStats() {
  if (!USE_MOCK) return request('/stats');
  await delay(300);
  return { total: 128, resolved: 74, inProgress: 31, citizens: 212 };
}

// ---------------- REPORTS ----------------
function distanceM(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function seedReports() {
  const existing = load('nd_reports', null);
  if (existing) return existing;
  const now = Date.now();
  const day = 86400000;
  const tl = (start, ...steps) =>
    steps.map((s, i) => ({ status: s, at: start + i * day }));
  const seed = [
    {
      id: 1, title: 'Deep pothole causing accidents', category: 'road', status: 'in_progress', severity: 'high',
      description: 'A deep pothole in the middle of the road. Two motorbikes slipped here this week, especially dangerous at night.',
      lat: 24.8967, lng: 91.8719, address: 'Zindabazar area', photo: null, upvotes: 18, upvotedBy: [], userId: 0,
      createdAt: now - 3 * day, timeline: tl(now - 3 * day, 'reported', 'in_progress'),
    },
    {
      id: 2, title: 'Garbage pile near the market', category: 'garbage', status: 'reported', severity: 'medium',
      description: 'Garbage has not been collected for over a week and the smell is spreading to nearby shops.',
      lat: 24.9012, lng: 91.8651, address: 'Ambarkhana area', photo: null, upvotes: 9, upvotedBy: [], userId: 0,
      createdAt: now - 1 * day, timeline: tl(now - 1 * day, 'reported'),
    },
    {
      id: 3, title: 'Streetlight not working', category: 'light', status: 'resolved', severity: 'low',
      description: 'Streetlight has been off for several days, making the lane dark in the evening.',
      lat: 24.8921, lng: 91.8745, address: 'Subid Bazar area', photo: null, upvotes: 5, upvotedBy: [], userId: 0,
      createdAt: now - 6 * day, timeline: tl(now - 6 * day, 'reported', 'in_progress', 'resolved'),
    },
    {
      id: 4, title: 'Waterlogging after every rain', category: 'water', status: 'reported', severity: 'high',
      description: 'The drain is blocked and water floods the road and enters shops after even light rain. Urgent.',
      lat: 24.9058, lng: 91.8802, address: 'Mirabazar area', photo: null, upvotes: 24, upvotedBy: [], userId: 0,
      createdAt: now - 2 * day, timeline: tl(now - 2 * day, 'reported'),
    },
  ];
  save('nd_reports', seed);
  return seed;
}

// Mock AI. Member 2's real AI will replace this: the backend should return
// { severity, aiCategory, duplicateOf } inside the created report.
function mockAnalyze({ title, description, category, lat, lng }, reports) {
  const text = `${title} ${description}`.toLowerCase();
  const urgent = ['accident', 'danger', 'flood', 'injur', 'collapse', 'fire', 'exposed', 'wire', 'urgent', 'child', 'school', 'night'];
  const hits = urgent.filter((w) => text.includes(w)).length;
  const severity = hits >= 2 ? 'high' : hits === 1 || text.length > 200 ? 'medium' : 'low';

  const keywords = {
    road: ['road', 'pothole', 'crack', 'asphalt'],
    garbage: ['garbage', 'trash', 'waste', 'dump', 'smell'],
    light: ['light', 'lamp', 'dark'],
    water: ['water', 'flood', 'drain', 'rain'],
    safety: ['unsafe', 'theft', 'harass', 'crime'],
  };
  let aiCategory = category;
  let best = 0;
  for (const [cat, words] of Object.entries(keywords)) {
    const n = words.filter((w) => text.includes(w)).length;
    if (n > best) { best = n; aiCategory = cat; }
  }

  const dup = reports.find(
    (r) => r.category === aiCategory && r.status !== 'resolved' && distanceM(r.lat, r.lng, lat, lng) < 150
  );
  return { severity, aiCategory, duplicateOf: dup ? dup.id : null };
}

export async function getAllReports() {
  if (!USE_MOCK) return request('/reports');
  await delay(300);
  return seedReports();
}

export async function getMyReports() {
  if (!USE_MOCK) return request('/reports/mine');
  await delay(300);
  const user = load('nd_user', null);
  return seedReports().filter((r) => r.userId === user?.id);
}

export async function getReport(id) {
  if (!USE_MOCK) return request(`/reports/${id}`);
  await delay(250);
  const found = seedReports().find((r) => String(r.id) === String(id));
  if (!found) throw new Error('Report not found.');
  return found;
}

export async function createReport(data) {
  if (!USE_MOCK) return request('/reports', { method: 'POST', body: JSON.stringify(data) });
  await delay(900);
  const user = load('nd_user', null);
  const reports = seedReports();
  const ai = mockAnalyze(data, reports);
  const now = Date.now();
  const report = {
    id: now, ...data, ...ai, status: 'reported', upvotes: 0, upvotedBy: [],
    userId: user?.id ?? 0, createdAt: now, timeline: [{ status: 'reported', at: now }],
  };
  save('nd_reports', [report, ...reports]);
  return report;
}

export async function upvoteReport(id) {
  if (!USE_MOCK) return request(`/reports/${id}/upvote`, { method: 'POST' });
  const user = load('nd_user', null);
  const reports = seedReports();
  const updated = reports.map((r) => {
    if (String(r.id) !== String(id)) return r;
    const has = r.upvotedBy.includes(user?.id);
    return {
      ...r,
      upvotedBy: has ? r.upvotedBy.filter((u) => u !== user?.id) : [...r.upvotedBy, user?.id],
      upvotes: r.upvotes + (has ? -1 : 1),
    };
  });
  save('nd_reports', updated);
  return updated.find((r) => String(r.id) === String(id));
}

// Demo helper so you can show the tracking timeline in your video.
// Real status changes will come from the admin dashboard (Member 2).
export async function advanceStatus(id) {
  const order = ['reported', 'in_progress', 'resolved'];
  const reports = seedReports();
  const updated = reports.map((r) => {
    if (String(r.id) !== String(id)) return r;
    const next = order[Math.min(order.indexOf(r.status) + 1, order.length - 1)];
    if (next === r.status) return r;
    return { ...r, status: next, timeline: [...r.timeline, { status: next, at: Date.now() }] };
  });
  save('nd_reports', updated);
  return updated.find((r) => String(r.id) === String(id));
}

// ---------------- GOOGLE SIGN-IN ----------------
function decodeJwt(token) {
  const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const json = decodeURIComponent(
    atob(base64)
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  );
  return JSON.parse(json);
}

export async function googleLogin(credential) {
  // Real mode: Member 2's backend verifies the token with Google and returns { token, user }
  if (!USE_MOCK) {
    return request('/auth/google', { method: 'POST', body: JSON.stringify({ credential }) });
  }
  await delay(300);
  const p = decodeJwt(credential);
  return {
    token: `mock-google-${p.sub}`,
    user: { id: `g-${p.sub}`, name: p.name || p.email, email: p.email },
  };
}