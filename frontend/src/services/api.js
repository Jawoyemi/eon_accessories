import axios from 'axios'

export const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/+$/, '')
export const API_BASE = `${BACKEND_URL}/api`

export const backendAssetUrl = (path) => {
  if (!path || /^https?:\/\//i.test(path)) return path
  return `${BACKEND_URL}${path.startsWith('/') ? path : `/${path}`}`
}

// Create axios instance
const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000, // 30 seconds timeout for robustness
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't redirect if it's a login attempt failure (401)
    if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) {
      localStorage.removeItem('access_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Authentication API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/signup', userData),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/me', userData),
}

// Products API
export const productsAPI = {
  getProducts: (params) => api.get('/products/', { params }),
  getProduct: (id) => api.get(`/products/${id}`),
  getCategories: () => api.get('/products/categories'),
  createProduct: (productData) => api.post('/products/', productData),
  updateProduct: (id, productData) => api.put(`/products/${id}`, productData),
  deleteProduct: (id) => api.delete(`/products/${id}`),
}

// Cart API
export const cartAPI = {
  getCart: () => api.get('/cart/'),
  addToCart: (item) => api.post('/cart/', item),
  updateCartItem: (itemId, data) => api.put(`/cart/${itemId}`, data),
  removeFromCart: (itemId) => api.delete(`/cart/${itemId}`),
  clearCart: () => api.delete('/cart/'),
}

// Wishlist API
export const wishlistAPI = {
  getWishlist: () => api.get('/wishlist/'),
  addToWishlist: (item) => api.post('/wishlist/', item),
  removeFromWishlist: (productId) => api.delete(`/wishlist/product/${productId}`),
  checkWishlistStatus: (productId) => api.get(`/wishlist/check/${productId}`),
}

// Orders API
export const ordersAPI = {
  getUserOrders: () => api.get('/orders/'),
  getOrder: (id) => api.get(`/orders/${id}`),
  createOrder: (orderData, customKey) => {
    // Use provided key or generate a fallback
    const idempotencyKey = customKey || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    return api.post('/orders/', orderData, {
      headers: { 'X-Idempotency-Key': idempotencyKey }
    })
  },

  getInvoice: (orderId) => api.get(`/orders/${orderId}/invoice`, { responseType: 'blob' }),
  verifyPaystackPayment: (reference) => api.post(`/orders/paystack/verify/${reference}`),
}

// Payments API (Go Service)
export const paymentsAPI = {
  initializePayment: (paymentData) => api.post('/payments/initialize', paymentData),
  verifyPayment: (reference) => api.get(`/payments/verify/${reference}`),
}

// Reviews API
export const reviewsAPI = {
  getProductReviews: (productId, params) => api.get(`/reviews/product/${productId}`, { params }),
  createReview: (reviewData) => api.post('/reviews/', reviewData),
  updateReview: (reviewId, reviewData) => api.put(`/reviews/${reviewId}`, reviewData),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`),
  getUserReviews: () => api.get('/reviews/my-reviews'),
}

// Admin API
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard'),

  // Orders
  getAllOrders: (params) => api.get('/admin/orders', { params }),
  getAdminOrder: (id) => api.get(`/admin/orders/${id}`),

  markDelivered: (orderId) => api.post(`/admin/orders/${orderId}/mark-delivered`),
  markShipped: (orderId) => api.post(`/admin/orders/${orderId}/mark-shipped`),
  confirmPayment: (orderId) => api.post(`/admin/orders/${orderId}/verify-payment`),
  updateOrder: (orderId, data) => api.put(`/admin/orders/${orderId}`, data),

  // Products
  getAdminProducts: (params) => api.get('/admin/products', { params }),
  createAdminProduct: (productData) => api.post('/admin/products', productData),
  updateAdminProduct: (id, productData) => api.put(`/admin/products/${id}`, productData),
  deleteAdminProduct: (id) => api.delete(`/admin/products/${id}`),
  deleteOrder: (id) => api.delete(`/admin/orders/${id}`),

  // Reviews
  getAllReviews: (params) => api.get('/admin/reviews', { params }),
  deleteReview: (reviewId) => api.delete(`/admin/reviews/${reviewId}`),

  // Users
  getAllUsers: (params) => api.get('/admin/users', { params }),
  toggleUserBlock: (userId) => api.post(`/admin/users/${userId}/toggle-block`),
}

export default api
