'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  Calendar, MapPin, DollarSign, Image as ImageIcon, Ticket,
  ArrowLeft, Loader2, AlertCircle, Clock, Users, FileText,
  Sparkles, ChevronRight
} from 'lucide-react'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import { eventAPI } from '@/lib/api-client'
import toast from 'react-hot-toast'

const categories = [
  "Technology", "Music", "Business", "Art", "Food",
  "Education", "Sports", "Health", "Entertainment", "Other"
]

const formVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
}

const previewVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
      delay: 0.2,
    },
  },
}

export default function CreateEventPage() {
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '18:00',
    endTime: '',
    location: '',
    venue: '',
    image: '',
    category: '',
    tags: [] as string[],
    isFeatured: false,
    ticketTypes: {
      regular: { price: 0, total: 100, available: true, maxPerUser: 10 },
      vip: { price: 0, total: 50, available: true, maxPerUser: 5 },
      vvip: { price: 0, total: 20, available: true, maxPerUser: 3 },
    },
  })

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
    }
    if (isAuthenticated && user?.role !== 'organizer' && user?.role !== 'admin') {
      toast.error('You need to be an organizer to create events')
      router.push('/')
    }
  }, [isAuthenticated, user, router])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) newErrors.title = 'Title is required'
    else if (formData.title.length < 3) newErrors.title = 'Title must be at least 3 characters'

    if (!formData.description.trim()) newErrors.description = 'Description is required'
    else if (formData.description.length < 10) newErrors.description = 'Description must be at least 10 characters'

    if (!formData.date) newErrors.date = 'Date is required'

    if (!formData.location.trim()) newErrors.location = 'Location is required'

    if (formData.ticketTypes.regular.price < 0) newErrors.regularPrice = 'Price cannot be negative'
    if (formData.ticketTypes.regular.total < 1) newErrors.regularTotal = 'Must have at least 1 ticket'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error('Please fix all validation errors')
      return
    }

    setLoading(true)
    try {
      const eventData = {
        ...formData,
        date: new Date(formData.date).toISOString(),
        ticketTypes: {
          regular: {
            price: Number(formData.ticketTypes.regular.price),
            total: Number(formData.ticketTypes.regular.total),
            available: true,
            maxPerUser: 10
          },
          vip: {
            price: Number(formData.ticketTypes.vip.price),
            total: Number(formData.ticketTypes.vip.total),
            available: true,
            maxPerUser: 5
          },
          vvip: {
            price: Number(formData.ticketTypes.vvip.price),
            total: Number(formData.ticketTypes.vvip.total),
            available: true,
            maxPerUser: 3
          }
        }
      }

      console.log('📤 Creating event:', eventData)
      const result = await eventAPI.create(eventData)
      console.log('✅ Event created:', result)

      toast.success('Event created successfully! 🎉')
      router.push('/')
    } catch (error: any) {
      console.error('❌ Create event error:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create event'
      toast.error(errorMessage)

      if (error.response?.data?.errors) {
        const backendErrors: Record<string, string> = {}
        error.response.data.errors.forEach((err: any) => {
          backendErrors[err.path?.[0] || 'general'] = err.message
        })
        setErrors(backendErrors)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const handleTicketChange = (type: 'regular' | 'vip' | 'vvip', field: string, value: number) => {
    setFormData(prev => ({
      ...prev,
      ticketTypes: {
        ...prev.ticketTypes,
        [type]: {
          ...prev.ticketTypes[type],
          [field]: value
        }
      }
    }))
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header Section */}
      <section className="relative pt-24 pb-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-700" style={{ clipPath: "polygon(0 0, 100% 0, 100% 80%, 0% 100%)" }} />

        <div className="relative z-10 container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center text-white max-w-3xl mx-auto"
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <Sparkles className="w-8 h-8 text-yellow-300" />
              <h1 className="text-4xl md:text-5xl font-bold">Create Your Event</h1>
              <Sparkles className="w-8 h-8 text-yellow-300" />
            </div>
            <p className="text-xl text-white/90">
              Bring your vision to life and connect with your community
            </p>
          </motion.div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-8 -mt-12 relative z-20">
        <div className="container mx-auto px-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 mb-6 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 max-w-7xl mx-auto">
            {/* Form - 3 columns */}
            <motion.div variants={formVariants} initial="hidden" animate="visible" className="lg:col-span-3">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
                      <Ticket className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Event Details</h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Fill in the information about your event</p>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Event Title */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        <FileText className="w-4 h-4 inline mr-1.5" />
                        Event Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => handleInputChange('title', e.target.value)}
                        placeholder="Enter your event title"
                        className={`w-full px-4 py-3 rounded-xl border-2 ${errors.title ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 dark:border-gray-600 focus:ring-purple-500'
                          } bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 transition-all`}
                      />
                      {errors.title && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {errors.title}
                        </p>
                      )}
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        Description <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        rows={4}
                        placeholder="Describe your event..."
                        className={`w-full px-4 py-3 rounded-xl border-2 ${errors.description ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 dark:border-gray-600 focus:ring-purple-500'
                          } bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 transition-all`}
                      />
                      {errors.description && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {errors.description}
                        </p>
                      )}
                    </div>

                    {/* Date & Time */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                          <Calendar className="w-4 h-4 inline mr-1.5" />
                          Date <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          value={formData.date}
                          onChange={(e) => handleInputChange('date', e.target.value)}
                          className={`w-full px-4 py-3 rounded-xl border-2 ${errors.date ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 dark:border-gray-600 focus:ring-purple-500'
                            } bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 transition-all`}
                        />
                        {errors.date && (
                          <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> {errors.date}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                          <Clock className="w-4 h-4 inline mr-1.5" />
                          Start Time
                        </label>
                        <input
                          type="time"
                          value={formData.time}
                          onChange={(e) => handleInputChange('time', e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                        />
                      </div>
                    </div>

                    {/* Location & Venue */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                          <MapPin className="w-4 h-4 inline mr-1.5" />
                          Location <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.location}
                          onChange={(e) => handleInputChange('location', e.target.value)}
                          placeholder="City, Country"
                          className={`w-full px-4 py-3 rounded-xl border-2 ${errors.location ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 dark:border-gray-600 focus:ring-purple-500'
                            } bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 transition-all`}
                        />
                        {errors.location && (
                          <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> {errors.location}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                          Venue
                        </label>
                        <input
                          type="text"
                          value={formData.venue}
                          onChange={(e) => handleInputChange('venue', e.target.value)}
                          placeholder="Venue name"
                          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                        />
                      </div>
                    </div>

                    {/* Category */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => handleInputChange('category', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                      >
                        <option value="">Select a category</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    {/* Image URL */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        <ImageIcon className="w-4 h-4 inline mr-1.5" />
                        Image URL
                      </label>
                      <input
                        type="url"
                        value={formData.image}
                        onChange={(e) => handleInputChange('image', e.target.value)}
                        placeholder="https://example.com/image.jpg"
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                      />
                    </div>

                    {/* Ticket Types */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Ticket className="w-5 h-5 text-purple-500" />
                        Ticket Types
                      </h3>

                      <div className="space-y-4">
                        {(['regular', 'vip', 'vvip'] as const).map((type) => (
                          <div key={type} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl border border-gray-200 dark:border-gray-600">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 capitalize">
                                <DollarSign className="w-4 h-4 inline mr-1" />
                                {type} Price <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={formData.ticketTypes[type].price}
                                onChange={(e) => handleTicketChange(type, 'price', Number(e.target.value))}
                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 capitalize">
                                <Users className="w-4 h-4 inline mr-1" />
                                {type} Total <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="number"
                                min="1"
                                value={formData.ticketTypes[type].total}
                                onChange={(e) => handleTicketChange(type, 'total', Number(e.target.value))}
                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Submit Button */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={loading}
                      className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Creating Event...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5" />
                          Create Event
                          <ChevronRight className="w-5 h-5" />
                        </>
                      )}
                    </motion.button>
                  </form>
                </div>
              </div>
            </motion.div>

            {/* Preview - 2 columns */}
            <motion.div variants={previewVariants} initial="hidden" animate="visible" className="lg:col-span-2">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 sticky top-24 overflow-hidden">
                <div className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Event Preview</h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400">See how your event will look</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Preview Image */}
                    <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden">
                      {formData.image ? (
                        <img
                          src={formData.image}
                          alt="Event preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x400?text=Event+Image'
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                          <ImageIcon className="w-12 h-12 mb-2" />
                          <span className="text-sm">No image uploaded</span>
                        </div>
                      )}
                    </div>

                    {/* Preview Content */}
                    <div className="space-y-3">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {formData.title || "Your Event Title"}
                      </h3>

                      <p className="text-gray-600 dark:text-gray-400 line-clamp-3">
                        {formData.description || "Your event description will appear here..."}
                      </p>

                      <div className="space-y-2 text-sm">
                        {formData.date && (
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <Calendar className="w-4 h-4 text-purple-500" />
                            <span>
                              {new Date(formData.date).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                              {formData.time && ` at ${formData.time}`}
                            </span>
                          </div>
                        )}

                        {formData.location && (
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <MapPin className="w-4 h-4 text-purple-500" />
                            <span>{formData.location}</span>
                          </div>
                        )}

                        {formData.category && (
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full text-xs">
                              {formData.category}
                            </span>
                          </div>
                        )}

                        {formData.ticketTypes.regular.price > 0 && (
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <DollarSign className="w-4 h-4 text-purple-500" />
                            <span>From ${formData.ticketTypes.regular.price}</span>
                          </div>
                        )}
                      </div>

                      {/* Ticket Type Badges */}
                      <div className="flex flex-wrap gap-2 pt-2">
                        {(['regular', 'vip', 'vvip'] as const).map((type) => (
                          formData.ticketTypes[type].total > 0 && (
                            <span key={type} className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs capitalize text-gray-700 dark:text-gray-300">
                              {type}: {formData.ticketTypes[type].total} tickets
                            </span>
                          )
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

    </div>
  )
}