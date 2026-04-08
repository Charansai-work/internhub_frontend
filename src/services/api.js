import axios from 'axios'

// ✅ Base API (Vite proxy)
const API = axios.create({
  baseURL: 'https://internhub-backend-2.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// ✅ Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// ✅ RESPONSE HANDLING (FIXED)
API.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('API ERROR:', err.response?.data || err.message)

    // ⚠️ DO NOT REMOVE TOKEN AUTOMATICALLY
    if (err.response?.status === 401) {
      console.warn('Unauthorized - check token or login again')
    }

    return Promise.reject(err)
  }
)


// ─── AUTH ───────────────────────────────────────────────
export const register = (data) => API.post('/auth/register', data)
export const login = (data) => API.post('/auth/login', data)
export const getMe = () => API.get('/auth/me')
export const updateProfile = (data) => API.put('/auth/profile', data)


// ─── INTERNSHIPS ─────────────────────────────────────────
export const getInternships = (params) => API.get('/internships', { params })
export const getInternship = (id) => API.get(`/internships/${id}`)
export const createInternship = (data) => API.post('/internships', data)
export const updateInternship = (id, data) => API.put(`/internships/${id}`, data)
export const deleteInternship = (id) => API.delete(`/internships/${id}`)
export const getApplicants = (id) => API.get(`/internships/${id}/applicants`)


// ─── APPLICATIONS ─────────────────────────────────────────
export const applyForInternship = (data) => API.post('/applications', data)
export const getMyApplications = () => API.get('/applications/my')

// 🔥 renamed (admin → employer usage)
export const getEmployerApplications = () => API.get('/applications/admin')

export const updateApplicationStatus = (id, data) =>
  API.put(`/applications/${id}/status`, data)


// ─── TASKS ───────────────────────────────────────────────

export const createTask = (data) => API.post('/tasks', data)

// ✅ student tasks
export const getMyTasks = () => API.get('/tasks/my')

// ✅ admin/employer tasks (use SAME endpoint if backend not separate)
export const getEmployerTasks = () => API.get('/tasks/admin')

export const updateTask = (id, data) => API.put(`/tasks/${id}`, data)

export const updateTaskStatus = (id, data) =>
  API.put(`/tasks/${id}/status`, data)

export const deleteTask = (id) => API.delete(`/tasks/${id}`)


// ─── SUBMISSIONS ─────────────────────────────────────────
export const submitTask = (data) => API.post('/submissions', data)
export const getMySubmissions = () => API.get('/submissions/my')

// 🔥 renamed
export const getEmployerSubmissions = () => API.get('/submissions/admin')

export const reviewSubmission = (id, data) =>
  API.put(`/submissions/${id}/review`, data)


// ─── FEEDBACK ─────────────────────────────────────────────
export const giveFeedback = (data) => API.post('/feedback', data)
export const getMyFeedback = () => API.get('/feedback/my')

// 🔥 renamed
export const getEmployerFeedback = () => API.get('/feedback/admin')

export const getStudentFeedback = (userId) =>
  API.get(`/feedback/student/${userId}`)


// ─── DASHBOARD ────────────────────────────────────────────
export const getEmployerDashboard = () => API.get('/dashboard/admin')
export const getStudentDashboard = () => API.get('/dashboard/student')


export default API
