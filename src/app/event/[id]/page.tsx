'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Calendar, MapPin, Clock, Ticket, ArrowLeft, Users, Shield, 
  Sparkles, Star, Award, Crown, CheckCircle, CreditCard, Lock,
  Heart, Share2, User, Building, Globe, ChevronRight
} from 'lucide-react'

import { eventAPI, transactionAPI } from '@/lib/api-client'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'

interface Event {
  _id: string
  title: string
  description: string
  date: string
  time?: string
  location: string
  venue?: string
  image?: string
  ticketTypes: {
    regular: { price: number; total: number; sold: number }
    vip: { price: number; total: number; sold: number }
    vvip: { price: number; total: number; sold: number }
  }
  ticketsSold: number
}

export default function EventDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedType, setSelectedType] = useState<'regular' | 'vip' | 'vvip'>('regular')
  const [buying, setBuying] = useState(false)
  const [isLiked, setIsLiked] = useState(false)

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const id = params.id as string
        const data = await eventAPI.getById(id)
        setEvent(data)
      } catch (error) {
        console.error('Error loading event:', error)
        toast.error('Failed to load event')
      } finally {
        setLoading(false)
      }
    }
    loadEvent()
  }, [params.id])

  const handleBuyTicket = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to purchase tickets')
      router.push('/login')
      return
    }

    if (!event) {
      toast.error('Event not found')
      return
    }

    if (quantity < 1) {
      toast.error('Please select at least 1 ticket')
      return
    }

    const availableTickets = event.ticketTypes[selectedType].total - event.ticketTypes[selectedType].sold
    if (quantity > availableTickets) {
      toast.error(`Only ${availableTickets} tickets available for ${selectedType}`)
      return
    }

    setBuying(true)
    try {
      const transactionData = {
        eventId: event._id,
        ticketType: selectedType,
        quantity: quantity,
        paymentGateway: 'sslcommerz'
      }

      const response = await transactionAPI.create(transactionData)
      const transactionId = response?._id || response?.transactionId || response?.id

      if (transactionId) {
        toast.success('Transaction created! Redirecting to payment...')
        router.push(`/payment/${transactionId}`)
      } else {
        toast.error('Failed to create transaction')
      }

    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to initiate payment'
      toast.error(errorMessage)
    } finally {
      setBuying(false)
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: event?.title,
          text: event?.description,
          url: window.location.href,
        })
      } catch (error) {
        console.log('Share cancelled')
      }
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Link copied to clipboard!')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">

        <div className="max-w-7xl mx-auto px-4 py-32 text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="inline-block"
          >
            <div className="relative">
              <div className="w-20 h-20 border-4 border-purple-500/30 border-t-purple-500 rounded-full"></div>
              <div className="absolute inset-0 w-20 h-20 border-4 border-pink-500/30 border-b-pink-500 rounded-full"></div>
            </div>
          </motion.div>
          <p className="mt-6 text-purple-600 font-medium animate-pulse">Loading event details...</p>
        </div>

      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <div className="max-w-7xl mx-auto px-4 py-32 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-12 max-w-md mx-auto shadow-xl border border-purple-100"
          >
            <h1 className="text-3xl font-bold text-gray-800 mb-4">Event Not Found</h1>
            <p className="text-gray-600 mb-6">The event you're looking for doesn't exist or has been removed.</p>
            <Link 
              href="/" 
              className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-all duration-300 group"
            >
              Browse all events
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </div>
    )
  }

  const eventDate = new Date(event.date)
  const formattedDate = eventDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const currentPrice = event.ticketTypes[selectedType].price
  const totalPrice = currentPrice * quantity
  const availableTickets = event.ticketTypes[selectedType].total - event.ticketTypes[selectedType].sold

  const ticketIcons = {
    regular: Ticket,
    vip: Star,
    vvip: Crown
  }

  const ticketColors = {
    regular: 'from-blue-500 to-cyan-500',
    vip: 'from-purple-500 to-pink-500',
    vvip: 'from-amber-500 to-orange-500'
  }

  const ticketBadges = {
    regular: 'Standard',
    vip: 'Premium',
    vvip: 'Exclusive'
  }

  const TicketIcon = ticketIcons[selectedType]
  const totalAvailable = Object.values(event.ticketTypes).reduce((acc, t) => acc + (t.total - t.sold), 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 overflow-x-hidden">


      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-800 transition-all duration-300 mb-6 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to  Events
          </Link>
        </motion.div>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl overflow-hidden mb-12 shadow-2xl shadow-purple-500/10"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-10"></div>
          {event.image ? (
            <div className="relative h-[500px] w-full">
              <Image
                src={event.image}
                alt={event.title}
                fill
                className="object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.src = 'https://via.placeholder.com/1200x500?text=Event+Image'
                }}
              />
            </div>
          ) : (
            <div className="h-[500px] w-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center">
              <Sparkles className="w-24 h-24 text-white/20 animate-pulse" />
            </div>
          )}
          
          {/* Hero Overlay Content */}
          <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 z-20 bg-gradient-to-br from-amber-600 via-orange-600 to-yellow-600">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-4 max-w-3xl">
                <div className="flex flex-wrap items-center gap-3">
                  <motion.span 
                    whileHover={{ scale: 1.05 }}
                    className="px-4 py-1.5 bg-purple-500/30 backdrop-blur-sm text-white rounded-full text-xs font-medium border border-purple-500/30"
                  >
                    <Users className="w-3 h-3 inline mr-1" />
                    {event.ticketsSold} tickets sold
                  </motion.span>
                  <motion.span 
                    whileHover={{ scale: 1.05 }}
                    className={`px-4 py-1.5 backdrop-blur-sm rounded-full text-xs font-medium border ${
                      availableTickets > 0 
                        ? 'bg-emerald-500/30 text-emerald-200 border-emerald-500/30' 
                        : 'bg-red-500/30 text-red-200 border-red-500/30'
                    }`}
                  >
                    {availableTickets > 0 ? `${availableTickets} left` : 'Sold Out'}
                  </motion.span>
                  {event.ticketTypes.vip.total > 0 && (
                    <motion.span 
                      whileHover={{ scale: 1.05 }}
                      className="px-4 py-1.5 bg-amber-500/30 backdrop-blur-sm text-amber-200 rounded-full text-xs font-medium border border-amber-500/30"
                    >
                      <Star className="w-3 h-3 inline mr-1 fill-amber-400" />
                      VIP Available
                    </motion.span>
                  )}
                </div>
                
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight"
                >
                  {event.title}
                </motion.h1>
                
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-wrap items-center gap-x-6 gap-y-2 text-white/90"
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-300" />
                    <span>{formattedDate}</span>
                  </div>
                  {event.time && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-purple-300" />
                      <span>{event.time}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-purple-300" />
                    <span>{event.location}{event.venue && ` • ${event.venue}`}</span>
                  </div>
                </motion.div>
              </div>
              
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsLiked(!isLiked)}
                  className="p-3 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-300 border border-white/10"
                >
                  <Heart className={`w-5 h-5 ${isLiked ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleShare}
                  className="p-3 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-300 border border-white/10"
                >
                  <Share2 className="w-5 h-5 text-white" />
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl p-8 shadow-lg border border-purple-100 hover:shadow-xl transition-all duration-300"
            >
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                About This Event
              </h2>
              <p className="text-gray-600 leading-relaxed">
                {event.description}
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100 text-center hover:shadow-xl transition-all duration-300">
                <div className="text-3xl font-bold text-purple-600">{event.ticketsSold}</div>
                <div className="text-sm text-gray-500 mt-1">Tickets Sold</div>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100 text-center hover:shadow-xl transition-all duration-300">
                <div className="text-3xl font-bold text-purple-600">{totalAvailable}</div>
                <div className="text-sm text-gray-500 mt-1">Available</div>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100 text-center hover:shadow-xl transition-all duration-300">
                <div className="text-3xl font-bold text-emerald-600">
                  {event.ticketTypes.regular.total > 0 ? '✓' : '✗'}
                </div>
                <div className="text-sm text-gray-500 mt-1">Regular Tier</div>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100 text-center hover:shadow-xl transition-all duration-300">
                <div className="text-3xl font-bold text-purple-600">
                  {event.ticketTypes.vip.total > 0 || event.ticketTypes.vvip.total > 0 ? '✓' : '✗'}
                </div>
                <div className="text-sm text-gray-500 mt-1">Premium Tiers</div>
              </div>
            </motion.div>

            {/* Ticket Types Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl p-8 shadow-lg border border-purple-100"
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Ticket Options</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(['regular', 'vip', 'vvip'] as const).map((type) => {
                  const available = event.ticketTypes[type].total - event.ticketTypes[type].sold
                  const Icon = ticketIcons[type]
                  const color = ticketColors[type]
                  const badge = ticketBadges[type]
                  const price = event.ticketTypes[type].price

                  return (
                    <div 
                      key={type}
                      className={`p-4 rounded-xl border ${
                        available > 0 ? 'border-purple-200 bg-purple-50/50' : 'border-gray-200 bg-gray-50 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className={`w-4 h-4 ${available > 0 ? 'text-purple-600' : 'text-gray-400'}`} />
                        <span className="font-semibold text-gray-700 capitalize">{type}</span>
                        <span className={`ml-auto text-xs px-2 py-1 rounded-full bg-gradient-to-r ${color} text-white`}>
                          {badge}
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-gray-800">${price}</p>
                      <p className="text-sm text-gray-500">{available} available</p>
                    </div>
                  )
                })}
              </div>
            </motion.div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="sticky top-24 bg-white rounded-2xl p-6 shadow-xl border border-purple-100 hover:shadow-2xl transition-all duration-300"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl">
                  <Ticket className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">Get Your Tickets</h3>
                  <p className="text-xs text-gray-500">Secure your spot now</p>
                </div>
              </div>

              {/* Ticket Type Selection */}
              <div className="space-y-3 mb-6">
                <label className="text-sm font-medium text-gray-700 block">Choose Ticket Tier</label>
                {(['regular', 'vip', 'vvip'] as const).map((type) => {
                  const price = event.ticketTypes[type].price
                  const available = event.ticketTypes[type].total - event.ticketTypes[type].sold
                  const isAvailable = available > 0
                  const Icon = ticketIcons[type]
                  const color = ticketColors[type]
                  const badge = ticketBadges[type]

                  return (
                    <motion.button
                      key={type}
                      whileHover={isAvailable ? { scale: 1.02 } : {}}
                      whileTap={isAvailable ? { scale: 0.98 } : {}}
                      onClick={() => isAvailable && setSelectedType(type)}
                      disabled={!isAvailable}
                      className={`w-full group relative p-4 rounded-xl border-2 transition-all duration-300 text-left
                        ${selectedType === type
                          ? `border-transparent bg-gradient-to-r ${color} shadow-lg shadow-purple-500/20`
                          : `border-purple-200 bg-white hover:border-purple-300`
                        }
                        ${!isAvailable ? 'opacity-40 cursor-not-allowed border-gray-200 bg-gray-50' : 'cursor-pointer'}
                      `}
                    >
                      {selectedType === type && (
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-2 -right-2"
                        >
                          <CheckCircle className="w-5 h-5 text-emerald-500 fill-emerald-500/20" />
                        </motion.div>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${selectedType === type ? 'bg-white/20' : 'bg-purple-50'}`}>
                            <Icon className={`w-4 h-4 ${selectedType === type ? 'text-white' : 'text-purple-600'}`} />
                          </div>
                          <div>
                            <p className={`font-semibold capitalize ${selectedType === type ? 'text-white' : 'text-gray-700'}`}>
                              {type}
                            </p>
                            <p className={`text-xs ${selectedType === type ? 'text-white/80' : 'text-gray-500'}`}>
                              {badge} • {available} left
                            </p>
                          </div>
                        </div>
                        <p className={`font-bold ${selectedType === type ? 'text-white' : 'text-gray-700'}`}>
                          ${price}
                        </p>
                      </div>
                    </motion.button>
                  )
                })}
              </div>

              {/* Quantity Selector */}
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 block mb-2">Quantity</label>
                <div className="flex items-center gap-3 bg-purple-50 rounded-xl p-1 border border-purple-200">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-lg hover:bg-purple-100 transition-colors text-purple-600 disabled:opacity-40"
                    disabled={quantity <= 1}
                  >
                    −
                  </motion.button>
                  <span className="flex-1 text-center font-bold text-gray-800 text-lg">{quantity}</span>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setQuantity(Math.min(availableTickets, quantity + 1))}
                    className="w-10 h-10 rounded-lg hover:bg-purple-100 transition-colors text-purple-600 disabled:opacity-40"
                    disabled={quantity >= availableTickets}
                  >
                    +
                  </motion.button>
                </div>
                {availableTickets < 10 && availableTickets > 0 && (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-xs text-amber-600 mt-2"
                  >
                    ⚠️ Only {availableTickets} tickets remaining!
                  </motion.p>
                )}
                {availableTickets === 0 && (
                  <p className="text-xs text-red-600 mt-2">❌ Sold out!</p>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="mb-6 p-4 bg-purple-50 rounded-xl border border-purple-200">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Ticket Price</span>
                    <span className="text-gray-800 font-medium">${currentPrice}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Quantity</span>
                    <span className="text-gray-800 font-medium">× {quantity}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-purple-200">
                    <span className="text-gray-800">Total</span>
                    <motion.span 
                      key={totalPrice}
                      initial={{ scale: 1.2 }}
                      animate={{ scale: 1 }}
                      className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600"
                    >
                      ${totalPrice}
                    </motion.span>
                  </div>
                </div>
              </div>

              {/* Buy Button */}
              <motion.button
                whileHover={!buying && availableTickets > 0 ? { scale: 1.02 } : {}}
                whileTap={!buying && availableTickets > 0 ? { scale: 0.98 } : {}}
                onClick={handleBuyTicket}
                disabled={buying || availableTickets === 0}
                className="w-full relative overflow-hidden group py-3.5 px-6 rounded-xl font-semibold text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 group-hover:from-purple-700 group-hover:to-pink-700 transition-all duration-300"></div>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-purple-400 to-pink-400 blur-xl"></div>
                <span className="relative flex items-center justify-center gap-2">
                  {buying ? (
                    <>
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      />
                      Processing...
                    </>
                  ) : availableTickets === 0 ? (
                    'Sold Out'
                  ) : (
                    <>
                      <Ticket className="w-5 h-5" />
                      Get Tickets Now
                    </>
                  )}
                </span>
              </motion.button>

              {/* Security Badge */}
              <div className="mt-4 flex items-center justify-center gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <Lock className="w-3 h-3 text-purple-600" />
                  Secure Payment
                </div>
                <div className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-purple-600" />
                  SSL Encrypted
                </div>
                <div className="flex items-center gap-1">
                  <CreditCard className="w-3 h-3 text-purple-600" />
                  Multiple Methods
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

    </div>
  )
}