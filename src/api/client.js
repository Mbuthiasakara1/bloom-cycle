// ─── BASE URL ─────────────────────────────────────────────────────────────────
// In development this points to your local Flask server.
// When you deploy to Railway you change this one line and everything updates.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// ─── GET TOKEN ────────────────────────────────────────────────────────────────
// Reads the JWT token from localStorage.
// Every protected API call sends this in the Authorization header.
const getToken = () => localStorage.getItem('bloomcycle_token')

// ─── CORE REQUEST FUNCTION ────────────────────────────────────────────────────
// All API calls go through this one function.
// It handles headers, token, errors and JSON parsing automatically.
const request = async (method, path, body = null, requiresAuth = true) => {
  const headers = { 'Content-Type': 'application/json' }

  if (requiresAuth) {
    const token = getToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  const config = { method, headers }
  if (body) config.body = JSON.stringify(body)

  try {
    const response = await fetch(`${BASE_URL}${path}`, config)
    const data     = await response.json()

    if (!response.ok) {
      // Throw the error message from Flask so we can show it to the user
      throw new Error(data.error || data.message || 'Something went wrong')
    }

    return data

  } catch (err) {
    // Re-throw so each page can handle errors its own way
    throw err
  }
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (name, email, password) =>
    request('POST', '/auth/register', { name, email, password }, false),

  login: (email, password) =>
    request('POST', '/auth/login', { email, password }, false),
  
  googleAuth: (credential) =>
  request('POST', '/auth/google', { credential }, false),

  me: () =>
    request('GET', '/auth/me'),

  changePassword: (current_password, new_password) =>
    request('PUT', '/auth/change-password', { current_password, new_password }),
}

// ─── CYCLE ────────────────────────────────────────────────────────────────────
export const cycleAPI = {
  setup: (period_start, cycle_length, period_duration) =>
    request('POST', '/cycle/setup', { period_start, cycle_length, period_duration }),

  logStart: (started_on, notes) =>
    request('POST', '/cycle/log-start', { started_on, notes }),

  logEnd: (ended_on) =>
    request('PUT', '/cycle/log-end', { ended_on }),

  getCurrent: () =>
    request('GET', '/cycle/current'),

  getHistory: () =>
    request('GET', '/cycle/history'),

  getPhaseForDate: (date) =>
    request('GET', `/cycle/phase-for-date?date=${date}`),
}

// ─── JOURNAL ──────────────────────────────────────────────────────────────────
export const journalAPI = {
  save: (note, font_size) =>
    request('POST', '/journal/save', { note, font_size }),

  getToday: () =>
    request('GET', '/journal/today'),

  getHistory: (page = 1, per_page = 20) =>
    request('GET', `/journal/history?page=${page}&per_page=${per_page}`),

  getByDate: (date) =>
    request('GET', `/journal/entry?date=${date}`),

  deleteEntry: (id) =>
    request('DELETE', `/journal/entry/${id}`),
}

// ─── SCHEDULE ─────────────────────────────────────────────────────────────────
export const scheduleAPI = {
  getAll: () =>
    request('GET', '/schedule/'),

  add: (time, activity, category) =>
    request('POST', '/schedule/', { time, activity, category }),

  update: (id, data) =>
    request('PUT', `/schedule/${id}`, data),

  reorder: (order) =>
    request('PUT', '/schedule/reorder', { order }),

  delete: (id) =>
    request('DELETE', `/schedule/${id}`),

  clear: () =>
    request('DELETE', '/schedule/clear'),
}

// ─── AI ───────────────────────────────────────────────────────────────────────
export const aiAPI = {
  chat: (message) =>
    request('POST', '/ai/chat', { message }),

  getHistory: (page = 1) =>
    request('GET', `/ai/history?page=${page}`),

  clearHistory: () =>
    request('DELETE', '/ai/clear'),
}

