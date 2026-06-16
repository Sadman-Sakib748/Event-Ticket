import axios from 'axios'
import toast from 'react-hot-toast'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'

// Axios instance তৈরি করুন
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

// Request Interceptor - Token যোগ করার জন্য
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response Interceptor - Error হ্যান্ডলিং এর জন্য
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    })

    const message = error.response?.data?.message || error.message || 'Something went wrong'

    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      toast.error('Session expired. Please login again.')
      setTimeout(() => {
        window.location.href = '/login'
      }, 1500)
    } else if (error.response?.status === 400) {
      const errors = error.response?.data?.errors
      if (errors && errors.length > 0) {
        errors.forEach((err: any) => toast.error(err.message))
      } else {
        toast.error(message)
      }
    } else {
      toast.error(message)
    }

    return Promise.reject(error)
  }
)

// ==================== AUTH APIs ====================
export const authAPI = {
  register: async (name: string, email: string, password: string, role: string = 'user') => {
    const response = await api.post('/auth/register', { name, email, password, role })
    const data = response.data.data
    if (data && data.token) {
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
    }
    return data
  },

  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password })
    const data = response.data.data
    if (data && data.token) {
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
    }
    return data
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/'
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me')
    return response.data.data
  },

  updateProfile: async (data: any) => {
    const response = await api.put('/auth/profile', data)
    const userData = response.data.data
    localStorage.setItem('user', JSON.stringify(userData))
    return userData
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.put('/auth/change-password', {
      currentPassword,
      newPassword,
      confirmPassword: newPassword
    })
    return response.data.data
  },
}

// ==================== EVENT APIs ====================
// ==================== EVENT APIs ====================
export const eventAPI = {
  getAll: async (page = 1, limit = 12, filters?: any) => {
    let url = `/events?page=${page}&limit=${limit}`
    if (filters?.search) url += `&search=${filters.search}`
    if (filters?.category) url += `&category=${filters.category}`
    if (filters?.location) url += `&location=${filters.location}`
    if (filters?.minPrice) url += `&minPrice=${filters.minPrice}`
    if (filters?.maxPrice) url += `&maxPrice=${filters.maxPrice}`
    if (filters?.sortBy) url += `&sortBy=${filters.sortBy}`
    
    const response = await api.get(url)
    return response.data.data
  },

  getById: async (id: string) => {
    const response = await api.get(`/events/${id}`)
    return response.data.data
  },

  getBySlug: async (slug: string) => {
    const response = await api.get(`/events/slug/${slug}`)
    return response.data.data
  },

  getFeatured: async () => {
    const response = await api.get('/events/featured')
    return response.data.data
  },

  create: async (data: any) => {
    try {
      console.log('📤 Creating event:', data)
      const response = await api.post('/events', data)
      console.log('📥 Event created:', response.data)
      return response.data.data
    } catch (error: any) {
      console.error('❌ Create event error:', error.response?.data || error.message)
      throw error
    }
  },

  update: async (id: string, data: any) => {
    const response = await api.put(`/events/${id}`, data)
    return response.data.data
  },

  delete: async (id: string) => {
    const response = await api.delete(`/events/${id}`)
    return response.data.data
  },

  getMyEvents: async (page = 1, limit = 10) => {
    const response = await api.get(`/events/my-events?page=${page}&limit=${limit}`)
    return response.data.data
  },
}

// ==================== CATEGORY APIs ====================
export const categoryAPI = {
  getAll: async () => {
    const response = await api.get('/categories')
    return response.data.data
  },

  create: async (name: string, icon?: string, color?: string) => {
    const response = await api.post('/categories', { name, icon, color })
    return response.data.data
  },

  update: async (id: string, data: any) => {
    const response = await api.put(`/categories/${id}`, data)
    return response.data.data
  },

  delete: async (id: string) => {
    const response = await api.delete(`/categories/${id}`)
    return response.data.data
  },
}

// ==================== TICKET APIs ====================
export const ticketAPI = {
  getMyTickets: async (page = 1, limit = 10) => {
    const response = await api.get(`/tickets/my-tickets?page=${page}&limit=${limit}`)
    return response.data.data
  },

  getByNumber: async (ticketNumber: string) => {
    const response = await api.get(`/tickets/${ticketNumber}`)
    return response.data.data
  },

  cancel: async (ticketNumber: string) => {
    const response = await api.post(`/tickets/cancel/${ticketNumber}`)
    return response.data.data
  },

  downloadPDF: async (ticketNumber: string): Promise<Blob> => {
    const token = localStorage.getItem('token')
    const response = await fetch(`${API_BASE_URL}/tickets/download/${ticketNumber}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/pdf',
      },
    })
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || 'Failed to download ticket')
    }
    return response.blob()
  },

  verify: async (ticketNumber: string) => {
    const response = await api.post('/tickets/verify', { ticketNumber })
    return response.data.data
  },

  getEventTickets: async (eventId: string) => {
    const response = await api.get(`/tickets/event/${eventId}`)
    return response.data.data
  },
}

// ==================== TRANSACTION APIs ====================
export const transactionAPI = {
  create: async (data: {
    eventId: string;
    ticketType: string;
    quantity: number;
    paymentGateway?: string;
    couponCode?: string
  }) => {
    const response = await api.post('/transactions/create', data)
    return response.data.data
  },

  confirmPayment: async (transactionId: string, paymentData: any) => {
    try {
      console.log('📤 Confirming payment for transaction:', transactionId)
      const response = await api.post(`/transactions/${transactionId}/confirm`, paymentData)
      console.log('📥 Confirm payment response:', response.data)
      return response.data.data
    } catch (error: any) {
      console.error('❌ Confirm payment error:', error.response?.data || error.message)
      throw error
    }
  },

  deleteTransaction: async (transactionId: string) => {
    const response = await api.delete(`/transactions/${transactionId}`)
    return response.data.data
  },

  getMyTransactions: async (page = 1, limit = 10) => {
    const response = await api.get(`/transactions/my-transactions?page=${page}&limit=${limit}`)
    return response.data.data
  },

  getById: async (id: string) => {
    const response = await api.get(`/transactions/${id}`)
    return response.data.data
  },
}
// ==================== COUPON APIs ====================
export const couponAPI = {
  verify: async (code: string, eventId: string, ticketType: string, subtotal: number) => {
    const response = await api.post('/coupons/verify', { code, eventId, ticketType, subtotal })
    return response.data.data
  },
}

export default api