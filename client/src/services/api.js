const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'tripmate_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getStoredToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the TripMate server. Make sure the backend is running.');
  }

  let data = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await res.json();
  }

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = data?.details;
    throw err;
  }

  return data;
}

export const api = {
  health: () => request('/api/health', { auth: false }),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload, auth: false }),
  me: () => request('/api/auth/me'),

  parseIntent: (payload) => request('/api/ai/parse-intent', { method: 'POST', body: payload, auth: false }),
  generateTrip: (payload) => request('/api/ai/generate', { method: 'POST', body: payload, auth: false }),
  modifyTrip: (payload) => request('/api/ai/modify', { method: 'POST', body: payload, auth: false }),

  listTrips: () => request('/api/trips'),
  getTrip: (id) => request(`/api/trips/${id}`),
  createTrip: (trip) => request('/api/trips', { method: 'POST', body: trip }),
  updateTrip: (id, trip) => request(`/api/trips/${id}`, { method: 'PUT', body: trip }),
  deleteTrip: (id) => request(`/api/trips/${id}`, { method: 'DELETE' }),

  listSavedPlaces: () => request('/api/places'),
  savePlace: (place) => request('/api/places', { method: 'POST', body: place }),
  deleteSavedPlace: (id) => request(`/api/places/${id}`, { method: 'DELETE' }),
};
