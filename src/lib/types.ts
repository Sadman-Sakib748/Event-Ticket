export interface User {
  _id: string
  id?: string
  name: string
  email: string
  role: 'user' | 'organizer' | 'admin'
  avatar?: string
  phone?: string
  address?: string
  isActive: boolean
  createdAt: string
}

export interface Category {
  _id: string
  id?: string
  name: string
  slug: string
  icon?: string
  color?: string
  isActive: boolean
}

export interface Event {
  _id: string
  id?: string
  title: string
  slug: string
  description: string
  fullDescription?: string
  date: string
  time: string
  endTime?: string
  location: string
  venue?: string
  image?: string
  gallery?: string[]
  tags?: string[]
  category?: Category
  organizerId?: User | string
  ticketTypes: {
    regular: { price: number; total: number; sold: number; available: boolean; maxPerUser: number }
    vip: { price: number; total: number; sold: number; available: boolean; maxPerUser: number }
    vvip: { price: number; total: number; sold: number; available: boolean; maxPerUser: number }
  }
  ticketsSold: number
  totalRevenue: number
  views: number
  isFeatured: boolean
  status: 'active' | 'cancelled' | 'completed'
  createdAt: string
  updatedAt: string
}

export interface Ticket {
  _id: string
  ticketNumber: string
  transactionId: string
  userId: User | string
  eventId: Event | string
  ticketType: 'regular' | 'vip' | 'vvip'
  qrCode: string
  status: 'active' | 'used' | 'cancelled' | 'refunded'
  usedAt?: string
  scannedBy?: string
  pdfUrl?: string
  emailSent: boolean
  createdAt: string
}

export interface Transaction {
  _id: string
  transactionId: string
  userId: User | string
  eventId: Event | string
  ticketType: 'regular' | 'vip' | 'vvip'
  quantity: number
  unitPrice: number
  subtotal: number
  discountAmount: number
  couponCode?: string
  totalAmount: number
  paymentGateway: 'sslcommerz' | 'stripe' | 'paypal'
  paymentStatus: 'pending' | 'success' | 'failed' | 'refunded'
  createdAt: string
}

export interface Coupon {
  _id: string
  code: string
  name: string
  description?: string
  discountType: 'percentage' | 'fixed'
  discountValue: number
  maxDiscount?: number
  minPurchase: number
  usageLimit?: number
  usedCount: number
  validFrom: string
  validTo: string
  applicableEvents?: string[]
  applicableTicketTypes?: ('regular' | 'vip' | 'vvip')[]
  isActive: boolean
}

export interface ApiResponse<T = any> {
  success: boolean
  statusCode: number
  message: string
  data?: T
  timestamp: string
}