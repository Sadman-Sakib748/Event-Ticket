'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Ticket, Calendar, MapPin, Download, XCircle, AlertCircle, RefreshCw, Clock, CheckCircle, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import { ticketAPI, transactionAPI } from '@/lib/api-client'
import toast from 'react-hot-toast'

interface TicketData {
  _id: string
  ticketNumber: string
  transactionId: string
  userId: string
  eventId: {
    _id: string
    title: string
    date: string
    location: string
    image?: string
  }
  ticketType: 'regular' | 'vip' | 'vvip'
  qrCode: string
  status: 'active' | 'used' | 'cancelled' | 'refunded'
  usedAt?: string
  createdAt: string
}

interface Transaction {
  _id: string
  transactionId: string
  eventId: {
    _id: string
    title: string
    date: string
    location: string
    image?: string
  }
  ticketType: string
  quantity: number
  totalAmount: number
  paymentStatus: 'pending' | 'success' | 'failed' | 'refunded'
  createdAt: string
}

export default function MyTicketsPage() {
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()
  const [tickets, setTickets] = useState<TicketData[]>([])
  const [pendingTransactions, setPendingTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [downloading, setDownloading] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'tickets' | 'pending'>('tickets')
  const [cancelling, setCancelling] = useState<string | null>(null)
  const [processingId, setProcessingId] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    loadData()
  }, [isAuthenticated, router])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const ticketResult = await ticketAPI.getMyTickets()
      const ticketData = ticketResult?.data || ticketResult || []
      setTickets(Array.isArray(ticketData) ? ticketData : [])
      
      const transactionResult = await transactionAPI.getMyTransactions(1, 10)
      const transactionData = transactionResult?.data || transactionResult || []
      const pending = Array.isArray(transactionData) 
        ? transactionData.filter((t: any) => t.paymentStatus === 'pending')
        : []
      setPendingTransactions(pending)
      
    } catch (error: any) {
      console.error('❌ Error loading data:', error)
      setError(error.response?.data?.message || 'Failed to load data')
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (ticketNumber: string) => {
    try {
      setDownloading(ticketNumber)
      toast.loading('Generating PDF...', { id: 'download' })
      
      const blob = await ticketAPI.downloadPDF(ticketNumber)
      
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `ticket-${ticketNumber}.pdf`
      document.body.appendChild(link)
      link.click()
      
      setTimeout(() => {
        window.URL.revokeObjectURL(url)
        document.body.removeChild(link)
      }, 100)
      
      toast.success('Ticket downloaded successfully!', { id: 'download' })
    } catch (error: any) {
      console.error('Download error:', error)
      toast.error(error.message || 'Failed to download ticket', { id: 'download' })
    } finally {
      setDownloading(null)
    }
  }

  const handleCancelTicket = async (ticketId: string, ticketNumber: string) => {
    if (!confirm(`Are you sure you want to cancel ticket #${ticketNumber}?`)) return
    
    try {
      setCancelling(ticketId)
      toast.loading('Cancelling ticket...', { id: 'cancel' })
      
      await ticketAPI.cancel(ticketNumber)
      toast.success('Ticket cancelled successfully!', { id: 'cancel' })
      
      setTickets(prev => prev.filter(t => t._id !== ticketId))
      await loadData()
    } catch (error: any) {
      console.error('Cancel error:', error)
      toast.error(error.response?.data?.message || 'Failed to cancel ticket', { id: 'cancel' })
    } finally {
      setCancelling(null)
    }
  }

  const handleCompletePayment = async (transaction: Transaction) => {
    try {
      setProcessingId(transaction._id)
      router.push(`/payment/${transaction._id}`)
    } catch (error: any) {
      console.error('Payment error:', error)
      toast.error('Failed to process payment', { id: 'payment' })
      setProcessingId(null)
    }
  }

  const handleDeletePending = async (transactionId: string) => {
    if (!confirm('Are you sure you want to remove this pending transaction?')) return
    
    try {
      setProcessingId(transactionId)
      toast.loading('Removing transaction...', { id: 'delete' })
      
      await transactionAPI.deleteTransaction(transactionId)
      
      setPendingTransactions(prev => prev.filter(t => t._id !== transactionId))
      toast.success('Pending transaction removed successfully', { id: 'delete' })
      
      await loadData()
    } catch (error: any) {
      console.error('Delete error:', error)
      toast.error(error.response?.data?.message || 'Failed to remove transaction', { id: 'delete' })
    } finally {
      setProcessingId(null)
    }
  }

  if (!isAuthenticated) {
    return null
  }

  const totalItems = tickets.length + pendingTransactions.length

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Ticket className="w-8 h-8 text-primary" />
              My Tickets
            </h1>
            <p className="text-muted-foreground">
              {totalItems > 0 
                ? `You have ${totalItems} ticket${totalItems > 1 ? 's' : ''}`
                : 'No tickets or pending transactions'}
            </p>
          </div>
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </motion.div>

        {/* Tabs */}
        {totalItems > 0 && (
          <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setActiveTab('tickets')}
              className={`px-4 py-2 font-semibold transition-all ${
                activeTab === 'tickets'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Tickets ({tickets.length})
            </button>
            {pendingTransactions.length > 0 && (
              <button
                onClick={() => setActiveTab('pending')}
                className={`px-4 py-2 font-semibold transition-all ${
                  activeTab === 'pending'
                    ? 'border-b-2 border-yellow-500 text-yellow-600'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Pending ({pendingTransactions.length})
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
            <p className="mt-4 text-muted-foreground">Loading your data...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Error Loading Data</h3>
            <p className="text-muted-foreground mb-6">{error}</p>
            <button
              onClick={loadData}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : totalItems === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
            <Ticket className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-2xl font-semibold text-foreground mb-2">No Tickets Yet</h3>
            <p className="text-muted-foreground mb-6">You haven't purchased any tickets yet.</p>
            <Link 
              href="/" 
              className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl"
            >
              Browse Events
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Active Tickets */}
            {activeTab === 'tickets' && tickets.length > 0 && (
              <>
                {tickets.map((ticket, index) => (
                  <motion.div
                    key={ticket._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-shadow"
                  >
                    <div className="p-6">
                      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center">
                              <Ticket className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-foreground">
                                {ticket.eventId?.title || 'Event'}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                Ticket #{ticket.ticketNumber}
                              </p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="w-4 h-4" />
                              <span>
                                {ticket.eventId?.date 
                                  ? new Date(ticket.eventId.date).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric'
                                    })
                                  : 'Date TBA'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span>{ticket.eventId?.location || 'Location TBA'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <span className="font-medium">Type:</span>
                              <span className="capitalize font-semibold text-foreground">
                                {ticket.ticketType}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <span className="font-medium">Status:</span>
                              <span className={`capitalize font-semibold ${
                                ticket.status === 'active' ? 'text-green-500' : 
                                ticket.status === 'used' ? 'text-blue-500' : 
                                ticket.status === 'cancelled' ? 'text-red-500' : 
                                'text-gray-500'
                              }`}>
                                {ticket.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
                          {ticket.status === 'active' && (
                            <>
                              <button
                                onClick={() => handleDownload(ticket.ticketNumber)}
                                disabled={downloading === ticket.ticketNumber}
                                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-colors flex items-center gap-2 text-sm disabled:opacity-50"
                              >
                                {downloading === ticket.ticketNumber ? (
                                  <>
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Downloading...
                                  </>
                                ) : (
                                  <>
                                    <Download className="w-4 h-4" />
                                    PDF
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => handleCancelTicket(ticket._id, ticket.ticketNumber)}
                                disabled={cancelling === ticket._id}
                                className="px-4 py-2 border border-red-500 text-red-500 rounded-lg font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center gap-2 text-sm disabled:opacity-50"
                              >
                                {cancelling === ticket._id ? (
                                  <>
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Cancelling...
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-4 h-4" />
                                    Cancel
                                  </>
                                )}
                              </button>
                            </>
                          )}
                          {ticket.status === 'used' && (
                            <span className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg font-semibold text-sm flex items-center gap-1">
                              <CheckCircle className="w-4 h-4" />
                              Used
                            </span>
                          )}
                          {ticket.status === 'cancelled' && (
                            <span className="px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg font-semibold text-sm flex items-center gap-1">
                              <XCircle className="w-4 h-4" />
                              Cancelled
                            </span>
                          )}
                          {ticket.status === 'refunded' && (
                            <span className="px-4 py-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-lg font-semibold text-sm flex items-center gap-1">
                              ⟳ Refunded
                            </span>
                          )}
                        </div>
                      </div>

                      {ticket.status === 'active' && ticket.qrCode && (
                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                            <div className="w-24 h-24 bg-white rounded-lg p-2 shadow-md flex-shrink-0">
                              <img 
                                src={ticket.qrCode} 
                                alt="QR Code" 
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground">Event Entry QR Code</p>
                              <p className="text-xs text-muted-foreground">Scan this QR code at the event entrance</p>
                              <p className="text-xs font-mono text-muted-foreground mt-1 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                {ticket.ticketNumber}
                              </p>
                            </div>
                            <button
                              onClick={() => handleDownload(ticket.ticketNumber)}
                              className="ml-auto px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors text-sm font-semibold flex items-center gap-2"
                            >
                              <Download className="w-4 h-4" />
                              Save QR
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </>
            )}

            {/* Pending Transactions */}
            {activeTab === 'pending' && pendingTransactions.length > 0 && (
              <>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 mb-4">
                  <p className="text-yellow-700 dark:text-yellow-300 text-sm flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    You have {pendingTransactions.length} pending transaction(s). Complete payment to get your tickets.
                  </p>
                </div>
                {pendingTransactions.map((transaction, index) => (
                  <motion.div
                    key={transaction._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-yellow-200 dark:border-yellow-800 overflow-hidden hover:shadow-xl transition-shadow"
                  >
                    <div className="p-6">
                      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                              <Clock className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-foreground">
                                {transaction.eventId?.title || 'Event'}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                Transaction #{transaction.transactionId}
                              </p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="w-4 h-4" />
                              <span>
                                {transaction.eventId?.date 
                                  ? new Date(transaction.eventId.date).toLocaleDateString()
                                  : 'Date TBA'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <span className="font-medium">Type:</span>
                              <span className="capitalize">{transaction.ticketType}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <span className="font-medium">Quantity:</span>
                              <span>{transaction.quantity}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <span className="font-medium">Total:</span>
                              <span className="font-bold text-primary">${transaction.totalAmount}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
                          <button
                            onClick={() => handleCompletePayment(transaction)}
                            disabled={processingId === transaction._id}
                            className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-semibold hover:from-green-600 hover:to-emerald-600 transition-colors flex items-center gap-2 text-sm disabled:opacity-50"
                          >
                            {processingId === transaction._id ? (
                              <>
                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Processing...
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-4 h-4" />
                                Complete Payment
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleDeletePending(transaction._id)}
                            disabled={processingId === transaction._id}
                            className="px-4 py-2 border border-red-500 text-red-500 rounded-lg font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center gap-2 text-sm disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </>
            )}
          </div>
        )}
      </div>


    </div>
  )
}