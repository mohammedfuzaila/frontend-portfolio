import axios from 'axios'

const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV || isLocalHost
    ? `http://${isLocalHost ? window.location.hostname : 'localhost'}:8000/api`
    : 'https://backend-fuzailportfolio.onrender.com/api')

const api = axios.create({
  baseURL: API_BASE,
  timeout: 60000, // 60s — Render free tier can take ~30-50s on cold start
})

// ─── Wake-up ping ───────────────────────────────────────────
// Fire immediately when this module loads (before any component mounts).
// This starts warming the Render free-tier server as early as possible.
axios.get(`${API_BASE}/health/`, { timeout: 60000 }).catch(() => {})

// ─── Keep-alive pinger ──────────────────────────────────────
// Render free tier sleeps after 15 min of inactivity.
// Ping every 14 min to keep it awake while the tab is open.
setInterval(() => {
  axios.get(`${API_BASE}/health/`, { timeout: 10000 }).catch(() => {})
}, 14 * 60 * 1000)

// Attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auto-retry for 50x / Network errors (Render backend starting up)
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config

    // Skip multi-second cold-start retries when talking to a local dev server
    if (!isLocalHost && (!error.response || error.response.status >= 500) && (!original._retryCount || original._retryCount < 3)) {
      original._retryCount = (original._retryCount || 0) + 1
      await new Promise((resolve) => setTimeout(resolve, 3000))
      return api(original)
    }

    // ─── Auto-refresh on 401 ───────────────────────────────────────
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_BASE}/auth/refresh/`, { refresh })
          localStorage.setItem('access_token', data.access)
          if (data.refresh) {
            localStorage.setItem('refresh_token', data.refresh)
          }
          original.headers.Authorization = `Bearer ${data.access}`
          return api(original)
        } catch {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          window.location.href = '/admin'
        }
      }
    }
    return Promise.reject(error)
  }
)

// ─── Public API ────────────────────────────────────────────────────
export const fetchPortfolio = () => api.get('/portfolio/')
export const fetchHero = () => api.get('/hero/')
export const fetchAbout = () => api.get('/about/')
export const fetchSkills = (params) => api.get('/skills/', { params })
export const fetchProjects = (params) => api.get('/projects/', { params })
export const fetchProject = (id) => api.get(`/projects/${id}/`)
export const fetchExperience = (params) => api.get('/experience/', { params })
export const fetchCertificates = () => api.get('/certificates/')
export const fetchTestimonials = () => api.get('/testimonials/')
export const fetchBlogs = (params) => api.get('/blogs/', { params })
export const fetchSocialLinks = () => api.get('/social-links/')
export const fetchSeo = () => api.get('/seo/')
export const fetchSettings = () => api.get('/settings/')
export const fetchServices = () => api.get('/services/')
export const sendContact = (data) => api.post('/contact/', data)
export const trackVisit = (data = {}) => api.post('/visit/', data)
export const trackEvent = (event_type, label = '', target_id = null) =>
  api.post('/track/', { event_type, label, target_id }).catch(() => {})

// ─── Admin API ─────────────────────────────────────────────────────
export const adminLogin = (credentials) => api.post('/auth/login/', credentials)
export const adminLogout = (refresh) => api.post('/auth/logout/', { refresh })
export const changePassword = (data) => api.post('/auth/change-password/', data)
export const fetchDashboardStats = () => api.get('/admin/stats/')
export const fetchAllMessages = () => api.get('/contact/')
export const markMessageRead = (id) => api.patch(`/admin/messages/${id}/read/`)
export const markAllMessagesRead = () => api.post('/admin/messages/mark-all-read/')
export const bulkDeleteMessages = (ids) => api.post('/admin/messages/bulk-delete/', { ids })
export const deleteMessage = (id) => api.delete(`/contact/${id}/`)
export const restorePortfolioBackup = (data) => api.post('/admin/backup/restore/', data)

// Skills CRUD
export const createSkill = (data) => api.post('/skills/', data)
export const updateSkill = (id, data) => api.patch(`/skills/${id}/`, data)
export const deleteSkill = (id) => api.delete(`/skills/${id}/`)
export const renameSkillCategory = (data) => api.post('/skills/rename-category/', data)

// Projects CRUD
export const createProject = (data) => api.post('/projects/', data)
export const updateProject = (id, data) => api.patch(`/projects/${id}/`, data)
export const deleteProject = (id) => api.delete(`/projects/${id}/`)
export const renameProjectCategory = (data) => api.post('/projects/rename-category/', data)

// Experience CRUD
export const createExperience = (data) => api.post('/experience/', data)
export const updateExperience = (id, data) => api.patch(`/experience/${id}/`, data)
export const deleteExperience = (id) => api.delete(`/experience/${id}/`)

// Blogs CRUD
export const createBlog = (data) => api.post('/blogs/', data)
export const updateBlog = (id, data) => api.patch(`/blogs/${id}/`, data)
export const deleteBlog = (id) => api.delete(`/blogs/${id}/`)
export const renameBlogCategory = (data) => api.post('/blogs/rename-category/', data)

// Testimonials CRUD
export const createTestimonial = (data) => api.post('/testimonials/', data)
export const updateTestimonial = (id, data) => api.patch(`/testimonials/${id}/`, data)
export const deleteTestimonial = (id) => api.delete(`/testimonials/${id}/`)

// Certificates CRUD
export const createCertificate = (data) => api.post('/certificates/', data)
export const updateCertificate = (id, data) => api.patch(`/certificates/${id}/`, data)
export const deleteCertificate = (id) => api.delete(`/certificates/${id}/`)

// Singleton updates
export const updateHero = (data) => api.patch('/hero/', data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateAbout = (data) => api.patch('/about/', data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateSeo = (data) => api.patch('/seo/', data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateSiteSettings = (data) => api.patch('/settings/', data)

// Social Links CRUD
export const createSocialLink = (data) => api.post('/social-links/', data)
export const updateSocialLink = (id, data) => api.patch(`/social-links/${id}/`, data)
export const deleteSocialLink = (id) => api.delete(`/social-links/${id}/`)

// Services CRUD
export const createService = (data) => api.post('/services/', data)
export const updateService = (id, data) => api.patch(`/services/${id}/`, data)
export const deleteService = (id) => api.delete(`/services/${id}/`)

export default api
