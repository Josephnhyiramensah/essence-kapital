import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'

// ── Axios instance with interceptors ──────────────────────────────────────────
export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 5 * 60 * 1000,  // 15 minutes for large video uploads
})

// Add token to every request
apiClient.interceptors.request.use(
  function (config) {
    const token = localStorage.getItem('ek_token')
    if (token) {
      config.headers.Authorization = 'Bearer ' + token
    }
    return config
  },
  function (error) { return Promise.reject(error) }
)

// Handle 401 — clear token and redirect
apiClient.interceptors.response.use(
  function (res) { return res },
  function (error) {
    if (error.response?.status === 401) {
      const url = error.config?.url || ''
      const isAuth = url.includes('/auth/login') || url.includes('/auth/register')
      if (!isAuth) {
        localStorage.removeItem('ek_token')
        localStorage.removeItem('ek_user')
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: function (data) { return apiClient.post('/auth/login', data) },
  register: function (data) { return apiClient.post('/auth/register', data) },
  me: function () { return apiClient.get('/auth/me') },
  getUsers: function () { return apiClient.get('/auth/users') },
  createUser: function (data) { return apiClient.post('/auth/users', data) },
  updateUser: function (id, data) { return apiClient.patch('/auth/users/' + id, data) },
  deactivateUser: function (id) { return apiClient.patch('/auth/users/' + id + '/deactivate') },
  deleteUser: function (id) { return apiClient.delete('/auth/users/' + id) },
  forgotPassword: function (email) { return apiClient.post('/auth/forgot-password', { email }) },
  resetPassword: function (token, password) { return apiClient.post('/auth/reset-password/' + token, { password }) },
}

// ── SETTINGS ──────────────────────────────────────────────────────────────────
export const settingsAPI = {
  get: function () { return apiClient.get('/settings') },
  update: function (data) { return apiClient.patch('/settings', data) },
}

// ── SHOP (categories + products) ──────────────────────────────────────────────
export const shopAPI = {
  // Categories
  getCategories: function () { return apiClient.get('/shop/categories') },
  createCategory: function (data) { return apiClient.post('/shop/categories', data) },
  updateCategory: function (id, data) { return apiClient.patch('/shop/categories/' + id, data) },
  deleteCategory: function (id) { return apiClient.delete('/shop/categories/' + id) },

  // Products
  getProducts: function (params) { return apiClient.get('/shop/products', { params }) },
  getProduct: function (slugOrId) { return apiClient.get('/shop/products/' + slugOrId) },
  createProduct: function (formData, config) {
    return apiClient.post('/shop/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...(config || {}),
    })
  },
  updateProduct: function (id, formData, config) {
    return apiClient.patch('/shop/products/' + id, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...(config || {}),
    })
  },
  deleteProduct: function (id) { return apiClient.delete('/shop/products/' + id) },
}

// ── ORDERS ────────────────────────────────────────────────────────────────────
export const ordersAPI = {
  getAll: function (params) { return apiClient.get('/orders', { params }) },
  getOne: function (id) { return apiClient.get('/orders/' + id) },
  create: function (data) { return apiClient.post('/orders', data) },
  updateStatus: function (id, data) { return apiClient.patch('/orders/' + id + '/status', data) },
  cancel: function (id) { return apiClient.delete('/orders/' + id) },
  getAnalytics: function () { return apiClient.get('/orders/analytics') },
  exportCSV: function () { return apiClient.get('/orders/export', { responseType: 'blob' }) },
  trackOrder: function (orderNumber) { return apiClient.get('/orders/track/' + orderNumber) },
}

// ── PORTFOLIO ─────────────────────────────────────────────────────────────────
export const portfolioAPI = {
  // Categories
  getCategories: function () { return apiClient.get('/portfolio/categories') },
  createCategory: function (data) { return apiClient.post('/portfolio/categories', data) },
  updateCategory: function (id, data) { return apiClient.patch('/portfolio/categories/' + id, data) },
  deleteCategory: function (id) { return apiClient.delete('/portfolio/categories/' + id) },

  // Projects
  getAll: function (params) { return apiClient.get('/portfolio', { params }) },
  getAdminAll: function () { return apiClient.get('/portfolio/admin/all') },
  getOne: function (slugOrId) { return apiClient.get('/portfolio/' + slugOrId) },
  create: function (formData, config) {
    return apiClient.post('/portfolio', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...(config || {}),
    })
  },
  update: function (id, formData, config) {
    return apiClient.patch('/portfolio/' + id, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...(config || {}),
    })
  },
  delete: function (id) { return apiClient.delete('/portfolio/' + id) },
}

// ── CRM ───────────────────────────────────────────────────────────────────────
export const crmAPI = {
  // Quotes
  getQuotes: function (params) { return apiClient.get('/crm/quotes', { params }) },
  getQuote: function (id) { return apiClient.get('/crm/quotes/' + id) },
  submitQuote: function (data) { return apiClient.post('/crm/quotes', data) },
  updateQuoteStatus: function (id, data) { return apiClient.patch('/crm/quotes/' + id + '/status', data) },
  addQuoteNote: function (id, data) { return apiClient.post('/crm/quotes/' + id + '/notes', data) },
  deleteQuote: function (id) { return apiClient.delete('/crm/quotes/' + id) },

  // Contact messages
  getMessages: function (params) { return apiClient.get('/crm/contact', { params }) },
  submitContact: function (data) { return apiClient.post('/crm/contact', data) },
  markRead: function (id) { return apiClient.patch('/crm/contact/' + id + '/read') },
  deleteMessage: function (id) { return apiClient.delete('/crm/contact/' + id) },
}

// ── CONTENT (legal pages, ads, FAQ) ───────────────────────────────────────────
export const contentAPI = {
  // Legal pages (privacy-policy, terms-conditions, refund-policy, cookie-policy)
  getLegal: function (slug) { return apiClient.get('/content/legal/' + slug) },
  saveLegal: function (slug, data) { return apiClient.put('/content/legal/' + slug, data) },

  // Ad banners
  getAds: function (params) { return apiClient.get('/content/ads', { params }) },
  createAd: function (data) { return apiClient.post('/content/ads', data) },
  updateAd: function (id, data) { return apiClient.patch('/content/ads/' + id, data) },
  deleteAd: function (id) { return apiClient.delete('/content/ads/' + id) },

  // FAQs
  getFAQs: function () { return apiClient.get('/content/faqs') },
  createFAQ: function (data) { return apiClient.post('/content/faqs', data) },
  updateFAQ: function (id, data) { return apiClient.patch('/content/faqs/' + id, data) },
  deleteFAQ: function (id) { return apiClient.delete('/content/faqs/' + id) },
}

// ── MEDIA LIBRARY ─────────────────────────────────────────────────────────────
export const mediaAPI = {
  getAll: function (params) { return apiClient.get('/media', { params }) },
  upload: function (formData, config) {
    return apiClient.post('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...(config || {}),
    })
  },
  delete: function (id) { return apiClient.delete('/media/' + id) },
}

// ── PROJECT TRACKER ───────────────────────────────────────────────────────────
export const trackerAPI = {
  getAll: function (params) { return apiClient.get('/tracker', { params }) },
  getOne: function (id) { return apiClient.get('/tracker/' + id) },
  trackByCode: function (code) { return apiClient.get('/tracker/code/' + code) },
  create: function (data) { return apiClient.post('/tracker', data) },
  update: function (id, data) { return apiClient.patch('/tracker/' + id, data) },
  updateStage: function (id, data) { return apiClient.patch('/tracker/' + id + '/stage', data) },
  delete: function (id) { return apiClient.delete('/tracker/' + id) },
}

// ── ESTIMATOR ─────────────────────────────────────────────────────────────────
export const estimatorAPI = {
  // Templates (admin)
  getTemplates: function () { return apiClient.get('/estimator/templates') },
  createTemplate: function (data) { return apiClient.post('/estimator/templates', data) },
  updateTemplate: function (id, data) { return apiClient.patch('/estimator/templates/' + id, data) },
  deleteTemplate: function (id) { return apiClient.delete('/estimator/templates/' + id) },

  // Public calculation
  calculate: function (data) { return apiClient.post('/estimator/calculate', data) },

  // Leads
  getLeads: function () { return apiClient.get('/estimator/leads') },
  deleteLead: function (id) { return apiClient.delete('/estimator/leads/' + id) },
}

// ── SUBSCRIPTIONS ─────────────────────────────────────────────────────────────
export const subscriptionsAPI = {
  // Plans
  getPlans: function () { return apiClient.get('/subscriptions/plans') },
  createPlan: function (data) { return apiClient.post('/subscriptions/plans', data) },
  updatePlan: function (id, data) { return apiClient.patch('/subscriptions/plans/' + id, data) },
  deletePlan: function (id) { return apiClient.delete('/subscriptions/plans/' + id) },

  // Subscriptions
  getAll: function () { return apiClient.get('/subscriptions') },
  subscribe: function (data) { return apiClient.post('/subscriptions/subscribe', data) },
  updateStatus: function (id, data) { return apiClient.patch('/subscriptions/' + id + '/status', data) },
  delete: function (id) { return apiClient.delete('/subscriptions/' + id) },
}

// ── TESTIMONIALS ──────────────────────────────────────────────────────────────
export const testimonialsAPI = {
  getAll: function () { return apiClient.get('/testimonials/admin') },
  getApproved: function (params) { return apiClient.get('/testimonials', { params }) },
  submit: function (data) { return apiClient.post('/testimonials', data) },
  approve: function (id) { return apiClient.patch('/testimonials/' + id + '/approve') },
  update: function (id, data) { return apiClient.patch('/testimonials/' + id, data) },
  delete: function (id) { return apiClient.delete('/testimonials/' + id) },
}

// ── INVOICES ──────────────────────────────────────────────────────────────────
export const invoicesAPI = {
  getAll: function (params) { return apiClient.get('/invoices', { params }) },
  getOne: function (id) { return apiClient.get('/invoices/' + id) },
  create: function (data) { return apiClient.post('/invoices', data) },
  update: function (id, data) { return apiClient.patch('/invoices/' + id, data) },
  delete: function (id) { return apiClient.delete('/invoices/' + id) },
  send: function (id) { return apiClient.post('/invoices/' + id + '/send') },
  getPDFUrl: function (id) {
    const token = localStorage.getItem('ek_token')
    return API_URL + '/invoices/' + id + '/pdf?token=' + token
  },
}

// ── AUDIT LOG ─────────────────────────────────────────────────────────────────
export const auditAPI = {
  getAll: function (params) { return apiClient.get('/audit-log', { params }) },
}

// ── LIVE CHAT ─────────────────────────────────────────────────────────────────
export const chatAPI = {
  // Visitor side (public)
  sendMessage: function (data) { return apiClient.post('/chat/visitor/message', data) },
  getMyMessages: function (visitorId) { return apiClient.get('/chat/visitor/' + visitorId) },

  // Admin side (protected)
  getConversations: function () { return apiClient.get('/chat/conversations') },
  getUnreadCount: function () { return apiClient.get('/chat/unread-count') },
  getMessages: function (id) { return apiClient.get('/chat/conversations/' + id) },
  reply: function (id, data) { return apiClient.post('/chat/conversations/' + id + '/reply', data) },
  resolve: function (id) { return apiClient.patch('/chat/conversations/' + id + '/resolve') },
  delete: function (id) { return apiClient.delete('/chat/conversations/' + id) },
}

// ── PROMOS ────────────────────────────────────────────────────────────────────
export const promosAPI = {
  getAll: function () { return apiClient.get('/promos') },
  create: function (data) { return apiClient.post('/promos', data) },
  update: function (id, data) { return apiClient.patch('/promos/' + id, data) },
  delete: function (id) { return apiClient.delete('/promos/' + id) },
  validate: function (code) { return apiClient.post('/promos/validate', { code }) },
}