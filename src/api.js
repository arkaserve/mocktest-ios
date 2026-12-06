/**
 * api.js — Axios client with complete error handling.
 *
 * Every API call now:
 *  1. Shows meaningful error messages (not raw axios errors)
 *  2. Handles network offline separately
 *  3. Handles timeout separately
 *  4. Retries submission once on network failure (critical — protects exam data)
 *  5. Logs errors in dev mode
 */
import axios from 'axios'
import { supabase } from './supabase.js'

// ── Friendly error messages ───────────────────────────────────────────
const ERROR_MESSAGES = {
  // Network
  'Network Error':              'Cannot connect to server. Check your internet connection.',
  'ERR_NETWORK':                'Cannot connect to server. Check your internet connection.',
  'ECONNABORTED':               'Request timed out. The server is taking too long to respond.',
  // HTTP status codes
  400: 'Invalid request. Please try again.',
  401: 'Session expired. Please log in again.',
  403: 'You do not have permission to do this.',
  404: 'Resource not found. Please refresh and try again.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'Server error. Our team has been notified.',
  502: 'Server is temporarily unavailable. Please try again in a moment.',
  503: 'Server is restarting. Please try again in 30 seconds.',
}

function getFriendlyMessage(error) {
  if (!navigator.onLine) {
    return 'You are offline. Please check your internet connection.'
  }
  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    return ERROR_MESSAGES['ECONNABORTED']
  }
  if (error.message === 'Network Error' || error.code === 'ERR_NETWORK') {
    return ERROR_MESSAGES['Network Error']
  }
  if (error.response?.status) {
    return ERROR_MESSAGES[error.response.status] || `Server error (${error.response.status}). Please try again.`
  }
  // Server returned a detail message
  const detail = error.response?.data?.detail || error.response?.data?.error
  if (detail && typeof detail === 'string') {
    return detail
  }
  return 'An unexpected error occurred. Please try again.'
}

// ── Axios instance ────────────────────────────────────────────────────
// The app never calls Python directly: every question/test call goes through the Node users server,
// which forwards an allow-listed set of routes to Python (mocktest-node-users: /api/python).
export const PYTHON_VIA_NODE = `${(import.meta.env.VITE_ACCESS_API_URL || '').replace(/\/+$/, '')}/api/python`
const api = axios.create({
  baseURL: PYTHON_VIA_NODE,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' }
})

// ── Request interceptor — sign-in token for the Python API ────────────
// The live Python API (arkaserve/mocktest-engine main) requires the student's Supabase access token on every
// route except health / exams / question count / blueprint / visitor. It also ties tests to their owner by
// student_id, so the generate routes send the signed-in user's own id (it must match the token, or Python
// refuses with 403). Works in both sign-in modes (Node server or Supabase directly).
const GENERATE_ROUTES = new Set(['/tests/generate', '/tests/topic', '/tests/mini', '/tests/concept-mini'])
api.interceptors.request.use(
  async config => {
    try {
      const { data } = await supabase.auth.getSession()
      const session = data?.session
      if (session?.access_token) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${session.access_token}`
        const path = String(config.url || '').split('?')[0]
        const uid = session.user?.id
        if (uid && config.method === 'post' && GENERATE_ROUTES.has(path) && config.data && typeof config.data === 'object' && !config.data.student_id) {
          config.data = { ...config.data, student_id: uid }
        }
      }
    } catch { /* not signed in — public routes still work */ }
    return config
  },
  error => Promise.reject(error)
)

// ── Response interceptor — normalise errors ───────────────────────────
api.interceptors.response.use(
  response => response,
  error => {
    const message = getFriendlyMessage(error)

    if (import.meta.env.DEV) {
      console.error('[API Error]', {
        url:     error.config?.url,
        status:  error.response?.status,
        message,
        detail:  error.response?.data,
      })
    }

    // Attach friendly message so callers don't need to decode axios errors
    error.friendlyMessage = message
    return Promise.reject(error)
  }
)

// ── Helper: retry on network error with exponential backoff ──────────
async function withRetry(fn, retries = 3, attempt = 0) {
  try {
    return await fn()
  } catch (error) {
    const isNetworkError = !error.response && (
      error.message === 'Network Error' ||
      error.code === 'ERR_NETWORK' ||
      !navigator.onLine
    )
    if (isNetworkError && retries > 0) {
      await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt)))
      return withRetry(fn, retries - 1, attempt + 1)
    }
    throw error
  }
}

// ── API functions ─────────────────────────────────────────────────────

export const generateTest = (studentName, exam = 'bank_clerk_prelims') =>
  api.post('/tests/generate', {
    exam,
    student_name: studentName
  }).then(r => r.data)

/**
 * submitTest — retries once on network failure.
 * Student's answers are too important to lose on a single network blip.
 */
export const submitTest = (testId, answers, timeSpent) =>
  withRetry(() =>
    api.post('/tests/submit', {
      test_id:    testId,
      answers,
      time_spent: timeSpent
    }).then(r => r.data)
  )

export const generateTopicTest = (section, topic, count = 15, student_id = null) =>
  api.post('/tests/topic', {
    exam: 'bank_clerk_prelims',
    section,
    topic,
    count,
    ...(student_id ? { student_id } : {})
  }).then(r => r.data)

export const generateMiniTest = (section, topic, count = 10, difficulty = 'mixed', student_id = null, time_mins = null) =>
  api.post('/tests/mini', {
    exam: 'bank_clerk_prelims',
    section,
    topic,
    difficulty,
    count,
    ...(student_id ? { student_id } : {}),
    ...(time_mins !== null ? { time_mins } : {})
  }).then(r => r.data)

export const getQuestionCount = () =>
  api.get('/questions/count').then(r => r.data)

export const checkHealth = () =>
  api.get('/').then(r => r.data)

// (Stripe checkout helpers removed — payments are Cashfree-only via arkaserve/cashfree-payments, see payments.js.)

// ── Exam blueprint (pattern + topic-wise weightage) ───────────────────
export const getExamBlueprint = (examId) =>
  api.get(`/exams/${examId}/blueprint`).then(r => r.data)

// ── Concept-level drill (P&L pilot) ──────────────────────────────────
export const generateConceptMini = (conceptCode, difficulty = 'easy', count = 5, student_id = null) =>
  api.post('/tests/concept-mini', {
    concept_code: conceptCode,
    difficulty,
    count,
    ...(student_id ? { student_id } : {})
  }).then(r => r.data)

export const getPLConcepts = (student_id = null) =>
  api.get('/concepts/profit-loss', { params: student_id ? { student_id } : {} }).then(r => r.data)

// Generic concept catalogue — topic: 'percentage' | 'time_work' | 'time_speed_distance' | 'average' | 'mixture_alligation'
export const getTopicConcepts = (topic, student_id = null) =>
  api.get(`/concepts/${topic}`, { params: student_id ? { student_id } : {} }).then(r => r.data)

// Formula sheet + shortcut for a topic — back-fills old saved results that pre-date these fields
export const getTopicFormulas = (topic) =>
  api.get(`/formulas/${topic}`).then(r => r.data)

// ── ML Prediction (reads from student_topic_stats persisted after every test) ──
export const getPrediction = (userId) =>
  api.get(`/analytics/predict/${userId}`).then(r => r.data)

export { getFriendlyMessage }
export default api
