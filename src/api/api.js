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