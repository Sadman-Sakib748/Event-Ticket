'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  CreditCard, Wallet, Lock, ArrowLeft, AlertCircle, 
  CheckCircle, XCircle, User, Calendar, Shield, 
  Building2, Smartphone, Banknote, Sparkles, Loader2,
  Clock, Star, ChevronRight
} from 'lucide-react'
import Link from 'next/link'

import { transactionAPI } from '@/lib/api-client'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface Transaction {
  _id: string
  transactionId: string
  eventId: {
    _id: string
    title: string
    location: string
    image?: string
  }
  ticketType: string
  quantity: number
  totalAmount: number
  paymentStatus: string
}

// SSLCommerz Card Details Component
function SSLCommerzForm({ 
  onSubmit, 
  loading 
}: { 
  onSubmit: (data: any) => void, 
  loading: boolean 
}) {
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: ''
  })

  const [errors, setErrors] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: ''
  })

  const [touched, setTouched] = useState({
    cardNumber: false,
    cardName: false,
    expiryDate: false,
    cvv: false
  })

  const validateField = (field: string, value: string) => {
    switch (field) {
      case 'cardNumber':
        const clean = value.replace(/\s/g, '')
        if (!clean) return 'Card number is required'
        if (!/^\d{16}$/.test(clean)) return 'Card number must be 16 digits'
        return ''
      case 'cardName':
        if (!value.trim()) return 'Name on card is required'
        if (value.trim().length < 3) return 'Name must be at least 3 characters'
        return ''
      case 'expiryDate':
        if (!value) return 'Expiry date is required'
        if (!/^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(value)) return 'Format: MM/YY'
        const [month, year] = value.split('/')
        const currentYear = new Date().getFullYear() % 100
        const currentMonth = new Date().getMonth() + 1
        if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
          return 'Card has expired'
        }
        return ''
      case 'cvv':
        if (!value) return 'CVV is required'
        if (!/^\d{3,4}$/.test(value)) return 'CVV must be 3 or 4 digits'
        return ''
      default:
        return ''
    }
  }

  const handleInputChange = (field: string, value: string) => {
    let formatted = value
    
    if (field === 'cardNumber') {
      const cleaned = value.replace(/\D/g, '')
      const chunks = cleaned.match(/.{1,4}/g) || []
      formatted = chunks.join(' ').trim()
      if (formatted.length > 19) return
    }
    
    if (field === 'expiryDate') {
      const cleaned = value.replace(/\D/g, '')
      if (cleaned.length >= 2) {
        formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4)
      } else {
        formatted = cleaned
      }
      if (formatted.length > 5) return
    }
    
    if (field === 'cvv') {
      const cleaned = value.replace(/\D/g, '')
      if (cleaned.length > 4) return
      formatted = cleaned
    }
    
    setCardDetails({ ...cardDetails, [field]: formatted })
    if (errors[field as keyof typeof errors]) {
      setErrors({ ...errors, [field]: '' })
    }
  }

  const handleBlur = (field: string) => {
    setTouched({ ...touched, [field]: true })
    const error = validateField(field, cardDetails[field as keyof typeof cardDetails])
    setErrors({ ...errors, [field]: error })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const newErrors = {
      cardNumber: validateField('cardNumber', cardDetails.cardNumber),
      cardName: validateField('cardName', cardDetails.cardName),
      expiryDate: validateField('expiryDate', cardDetails.expiryDate),
      cvv: validateField('cvv', cardDetails.cvv)
    }
    
    setErrors(newErrors)
    setTouched({
      cardNumber: true,
      cardName: true,
      expiryDate: true,
      cvv: true
    })
    
    const isValid = !Object.values(newErrors).some(error => error !== '')
    if (isValid) {
      onSubmit(cardDetails)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 ">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Card Number <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={cardDetails.cardNumber}
              onChange={(e) => handleInputChange('cardNumber', e.target.value)}
              onBlur={() => handleBlur('cardNumber')}
              placeholder="1234 5678 9012 3456"
              maxLength={19}
              className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 ${
                touched.cardNumber && errors.cardNumber ? 'border-red-500 focus:ring-red-500' : 
                touched.cardNumber && !errors.cardNumber && cardDetails.cardNumber ? 'border-green-500 focus:ring-green-500' :
                'border-gray-200 dark:border-gray-600 focus:ring-purple-500'
              } bg-gray-50 dark:bg-gray-700/50 text-foreground focus:outline-none focus:ring-2 transition-all`}
            />
          </div>
          {touched.cardNumber && errors.cardNumber && (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.cardNumber}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Name on Card <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={cardDetails.cardName}
              onChange={(e) => handleInputChange('cardName', e.target.value)}
              onBlur={() => handleBlur('cardName')}
              placeholder="John Doe"
              className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 ${
                touched.cardName && errors.cardName ? 'border-red-500 focus:ring-red-500' : 
                touched.cardName && !errors.cardName && cardDetails.cardName ? 'border-green-500 focus:ring-green-500' :
                'border-gray-200 dark:border-gray-600 focus:ring-purple-500'
              } bg-gray-50 dark:bg-gray-700/50 text-foreground focus:outline-none focus:ring-2 transition-all`}
            />
          </div>
          {touched.cardName && errors.cardName && (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.cardName}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Expiry Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={cardDetails.expiryDate}
                onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                onBlur={() => handleBlur('expiryDate')}
                placeholder="MM/YY"
                maxLength={5}
                className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 ${
                  touched.expiryDate && errors.expiryDate ? 'border-red-500 focus:ring-red-500' : 
                  touched.expiryDate && !errors.expiryDate && cardDetails.expiryDate ? 'border-green-500 focus:ring-green-500' :
                  'border-gray-200 dark:border-gray-600 focus:ring-purple-500'
                } bg-gray-50 dark:bg-gray-700/50 text-foreground focus:outline-none focus:ring-2 transition-all`}
              />
            </div>
            {touched.expiryDate && errors.expiryDate && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.expiryDate}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              CVV <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={cardDetails.cvv}
                onChange={(e) => handleInputChange('cvv', e.target.value)}
                onBlur={() => handleBlur('cvv')}
                placeholder="123"
                maxLength={4}
                className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 ${
                  touched.cvv && errors.cvv ? 'border-red-500 focus:ring-red-500' : 
                  touched.cvv && !errors.cvv && cardDetails.cvv ? 'border-green-500 focus:ring-green-500' :
                  'border-gray-200 dark:border-gray-600 focus:ring-purple-500'
                } bg-gray-50 dark:bg-gray-700/50 text-foreground focus:outline-none focus:ring-2 transition-all`}
              />
            </div>
            {touched.cvv && errors.cvv && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.cvv}
              </p>
            )}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 hover:shadow-xl"
      >
        {loading ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
        ) : (
          <><Lock className="w-5 h-5" /> Pay with SSLCommerz</>
        )}
      </button>
    </form>
  )
}

// Stripe Payment Form Component
function StripePaymentForm({ 
  transaction, 
  onSuccess, 
  onError 
}: { 
  transaction: Transaction, 
  onSuccess: () => void, 
  onError: (error: string) => void 
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [processing, setProcessing] = useState(false)
  const [cardError, setCardError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!stripe || !elements) {
      toast.error('Stripe is not loaded. Please try again.')
      return
    }

    const cardElement = elements.getElement(CardElement)
    if (!cardElement) {
      toast.error('Card element not found')
      return
    }

    setProcessing(true)
    setCardError(null)

    try {
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Math.round(transaction.totalAmount * 100),
          currency: 'usd',
          transactionId: transaction._id,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Payment initialization failed')
      }

      const data = await response.json()
      const { clientSecret } = data
      
      if (!clientSecret) {
        throw new Error('No client secret received')
      }

      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: 'Customer',
          },
        },
      })

      if (stripeError) {
        console.error('Stripe error details:', stripeError)
        throw new Error(stripeError.message)
      }

      if (paymentIntent?.status === 'succeeded') {
        await transactionAPI.confirmPayment(transaction._id, {
          paymentMethod: 'stripe',
          gatewayTransactionId: paymentIntent.id,
          paymentStatus: 'success'
        })
        onSuccess()
      }
    } catch (error: any) {
      console.error('Stripe payment error:', error)
      setCardError(error.message || 'Payment failed')
      onError(error.message || 'Payment failed')
    } finally {
      setProcessing(false)
    }
  }

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': { color: '#aab7c4' },
      },
      invalid: { color: '#9e2146' },
    },
    hidePostalCode: true,
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 bg-white dark:bg-gray-700 rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-sm">
        <CardElement options={cardElementOptions} />
      </div>
      
      {cardError && (
        <p className="text-red-500 text-sm flex items-center gap-1">
          <AlertCircle className="w-4 h-4" /> {cardError}
        </p>
      )}

      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 hover:shadow-xl"
      >
        {processing ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
        ) : (
          <><Lock className="w-5 h-5" /> Pay ${transaction.totalAmount?.toFixed(2) || '0.00'} with Stripe</>
        )}
      </button>
    </form>
  )
}

// Mobile Payment Component
function MobilePaymentForm({ 
  method, 
  onSubmit, 
  loading 
}: { 
  method: 'bkash' | 'nagad', 
  onSubmit: (number: string) => void, 
  loading: boolean 
}) {
  const [number, setNumber] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleaned = number.replace(/\D/g, '')
    if (cleaned.length < 11) {
      setError('Please enter a valid mobile number (11 digits)')
      return
    }
    setError('')
    onSubmit(cleaned)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
          Mobile Number <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="tel"
            value={number}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/\D/g, '')
              if (cleaned.length <= 11) {
                setNumber(cleaned)
                setError('')
              }
            }}
            placeholder="017XXXXXXXX"
            className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 ${
              error ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 dark:border-gray-600 focus:ring-purple-500'
            } bg-gray-50 dark:bg-gray-700/50 text-foreground focus:outline-none focus:ring-2 transition-all`}
          />
        </div>
        {error && (
          <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> {error}
          </p>
        )}
        <p className="text-xs text-muted-foreground mt-2">
          You will receive a payment request on your {method === 'bkash' ? 'bKash' : 'Nagad'} number
        </p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`w-full py-4 rounded-xl font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl ${
          method === 'bkash' 
            ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white hover:from-pink-600 hover:to-rose-600 shadow-pink-500/25'
            : 'bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600 shadow-orange-500/25'
        }`}
      >
        {loading ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
        ) : (
          <><Smartphone className="w-5 h-5" /> Pay with {method === 'bkash' ? 'bKash' : 'Nagad'}</>
        )}
      </button>
    </form>
  )
}

export default function PaymentPage() {
  const params = useParams()
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const [transaction, setTransaction] = useState<Transaction | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'sslcommerz' | 'stripe' | 'bkash' | 'nagad'>('sslcommerz')
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle')

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please login to continue')
      router.push('/login')
      return
    }

    const loadTransaction = async () => {
      try {
        const id = params.id as string
        console.log('📥 Loading transaction:', id)
        const data = await transactionAPI.getById(id)
        console.log('📥 Transaction data:', data)
        setTransaction(data)
      } catch (error: any) {
        console.error('❌ Error loading transaction:', error)
        toast.error(error.response?.data?.message || 'Failed to load transaction')
        router.push('/')
      } finally {
        setLoading(false)
      }
    }
    loadTransaction()
  }, [params.id, isAuthenticated, router])

  const handlePayment = async (paymentData?: any) => {
    if (!transaction) return

    setProcessing(true)
    setPaymentStatus('processing')
    const toastId = toast.loading('Processing payment...')

    try {
      const result = await transactionAPI.confirmPayment(transaction._id, {
        paymentMethod: paymentMethod,
        gatewayTransactionId: `GATEWAY_${Date.now()}`,
        paymentStatus: 'success',
        ...paymentData
      })

      setPaymentStatus('success')

      setTimeout(() => {
        router.push(`/payment/success?transactionId=${transaction.transactionId}`)
      }, 1500)

    } catch (error: any) {
      console.error('❌ Payment error:', error)
      setPaymentStatus('failed')
      toast.error(error.response?.data?.message || error.message || 'Payment failed', { id: toastId })

      setTimeout(() => {
        router.push('/payment/failed')
      }, 1500)
    } finally {
      setProcessing(false)
    }
  }

  const handleStripeSuccess = () => {
    setPaymentStatus('success')
    toast.success('Payment successful! 🎉')
    setTimeout(() => {
      router.push(`/payment/success?transactionId=${transaction?.transactionId}`)
    }, 1500)
  }

  const handleStripeError = (error: string) => {
    setPaymentStatus('failed')
    toast.error(error)
    setTimeout(() => {
      router.push('/payment/failed')
    }, 1500)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">

        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
          <p className="mt-4 text-muted-foreground">Loading transaction details...</p>
        </div>

      </div>
    )
  }

  if (!transaction) {
    return (
      <div className="min-h-screen bg-background">

        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-4">Transaction Not Found</h1>
          <Link href="/" className="text-primary hover:underline">Go back to events</Link>
        </div>

      </div>
    )
  }

  const paymentMethods = [
    { id: 'sslcommerz', icon: Building2, label: 'SSLCommerz', sub: 'Card, bKash, Nagad', color: 'purple' },
    { id: 'stripe', icon: CreditCard, label: 'Stripe', sub: 'Card, PayPal', color: 'blue' },
    { id: 'bkash', icon: Smartphone, label: 'bKash', sub: 'Mobile Banking', color: 'pink' },
    { id: 'nagad', icon: Banknote, label: 'Nagad', sub: 'Mobile Banking', color: 'orange' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-purple-900/10">

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Link
            href={`/event/${transaction.eventId?._id}`}
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 transition-all duration-300 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Event</span>
          </Link>

          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, type: 'spring' }}
              className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/25"
            >
              <CreditCard className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className="text-3xl font-bold text-foreground">Complete Payment</h1>
            <p className="text-muted-foreground mt-1">Secure your tickets with a quick payment</p>
          </div>

          {/* Transaction Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6 border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Order Summary
              </h2>
              <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-semibold">
                {transaction.ticketType.toUpperCase()} × {transaction.quantity}
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Event</span>
                <span className="font-semibold text-foreground">{transaction.eventId?.title || 'Event'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Total Amount</span>
                <span className="text-2xl font-bold text-primary">${transaction.totalAmount?.toFixed(2) || '0.00'}</span>
              </div>
            </div>
          </motion.div>

          {/* Payment Methods */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6 border border-gray-100 dark:border-gray-700"
          >
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary" />
              Select Payment Method
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {paymentMethods.map(({ id, icon: Icon, label, sub, color }) => (
                <button
                  key={id}
                  onClick={() => setPaymentMethod(id as any)}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                    paymentMethod === id
                      ? `border-${color}-500 bg-${color}-50 dark:bg-${color}-900/20 shadow-lg shadow-${color}-500/10`
                      : 'border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-700'
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className={`p-2 rounded-full ${
                      paymentMethod === id ? `bg-${color}-100 dark:bg-${color}-900/40` : 'bg-gray-100 dark:bg-gray-700'
                    }`}>
                      <Icon className={`w-6 h-6 ${
                        paymentMethod === id ? `text-${color}-600` : 'text-muted-foreground'
                      }`} />
                    </div>
                    <span className={`font-semibold text-sm ${
                      paymentMethod === id ? `text-${color}-600 dark:text-${color}-400` : 'text-foreground'
                    }`}>{label}</span>
                    <span className="text-xs text-muted-foreground">{sub}</span>
                    {paymentMethod === id && (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Payment Forms */}
          <AnimatePresence mode="wait">
            <motion.div
              key={paymentMethod}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6 border border-gray-100 dark:border-gray-700"
            >
              {paymentMethod === 'sslcommerz' && (
                <>
                  <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-purple-600" />
                    SSLCommerz Card Details
                  </h2>
                  <SSLCommerzForm onSubmit={handlePayment} loading={processing} />
                </>
              )}

              {paymentMethod === 'stripe' && (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <Shield className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">Stripe Secure Payment</h3>
                      <p className="text-xs text-muted-foreground">Enter your card details below</p>
                    </div>
                  </div>

                  <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                    <p className="text-xs text-muted-foreground font-medium mb-1">🔑 Demo Card:</p>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div><span className="text-muted-foreground">Number:</span> <span className="font-mono">4242 4242 4242 4242</span></div>
                      <div><span className="text-muted-foreground">Expiry:</span> <span className="font-mono">12/30</span></div>
                      <div><span className="text-muted-foreground">CVC:</span> <span className="font-mono">123</span></div>
                    </div>
                  </div>

                  <Elements stripe={stripePromise}>
                    <StripePaymentForm 
                      transaction={transaction}
                      onSuccess={handleStripeSuccess}
                      onError={handleStripeError}
                    />
                  </Elements>
                </>
              )}

              {(paymentMethod === 'bkash' || paymentMethod === 'nagad') && (
                <MobilePaymentForm 
                  method={paymentMethod}
                  onSubmit={handlePayment}
                  loading={processing}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Payment Status */}
          <AnimatePresence>
            {paymentStatus === 'processing' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6 flex items-center gap-3"
              >
                <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                <p className="text-blue-700 dark:text-blue-300 font-medium">Processing your payment...</p>
              </motion.div>
            )}

            {paymentStatus === 'success' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 mb-6 flex items-center gap-3"
              >
                <CheckCircle className="w-5 h-5 text-green-500" />
                <p className="text-green-700 dark:text-green-300 font-medium">Payment successful! Redirecting...</p>
              </motion.div>
            )}

            {paymentStatus === 'failed' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6 flex items-center gap-3"
              >
                <XCircle className="w-5 h-5 text-red-500" />
                <p className="text-red-700 dark:text-red-300 font-medium">Payment failed. Redirecting...</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Payment Logos */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-4 mt-6"
          >
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Shield className="w-3 h-3" />
              <span>256-bit SSL</span>
            </div>
            <div className="w-px h-4 bg-border" />
            <div className="flex items-center gap-3">
              {['Visa', 'Mastercard', 'bKash', 'Nagad', 'Rocket', 'PayPal'].map((logo) => (
                <span key={logo} className="text-xs font-medium px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
                  {logo}
                </span>
              ))}
            </div>
          </motion.div>

          <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
            <Lock className="w-3 h-3" />
            Your payment is secure and encrypted. 🔒
          </p>
        </motion.div>
      </div>

    </div>
  )
}