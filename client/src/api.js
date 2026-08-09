const BASE = '/api';

function jsonResponse(res) {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text();
}

function authHeader() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, opts = {}) {
  const headers = Object.assign({ 'Content-Type': 'application/json' }, authHeader(), opts.headers || {});
  const res = await fetch(BASE + path, Object.assign({}, opts, { headers }));
  const body = await jsonResponse(res);
  if (!res.ok) {
    const err = new Error(body && body.error ? body.error : 'API Error');
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

export default {
  health() {
    return request('/health');
  },
  getPlans() {
    return request('/plans');
  },
  getSessions(q = {}) {
    const params = new URLSearchParams();
    Object.keys(q).forEach(k => { if (q[k] !== undefined && q[k] !== null) params.append(k, q[k]); });
    const url = '/sessions' + (Array.from(params).length ? ('?' + params.toString()) : '');
    return request(url);
  },
  getSession(id) {
    return request(`/sessions/${id}`);
  },
  getTrainers() {
    return request('/trainers');
  },
  // Auth-ish (may not be implemented on server) - still call the API and handle failures gracefully
  login(email, password) {
    return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  register(payload) {
    return request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
  },
  me() {
    return request('/auth/me');
  },
  // Booking calls (may return 404 until backend implements)
  createBooking(session_id) {
    return request('/bookings', { method: 'POST', body: JSON.stringify({ session_id }) });
  },
  getBookings() {
    return request('/bookings');
  },
  cancelBooking(id) {
    return request(`/bookings/${id}`, { method: 'DELETE' });
  }
};
