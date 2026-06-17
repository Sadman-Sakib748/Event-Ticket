'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  Calendar, MapPin, DollarSign, Image as ImageIcon, Ticket,
  ArrowLeft, Loader2, AlertCircle, Clock, Users, FileText,
  Sparkles, ChevronRight, CheckCircle
} from 'lucide-react'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import { eventAPI, categoryAPI } from '@/lib/api-client'
import toast from 'react-hot-toast'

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

interface Category {
  _id: string
  name: string
  slug?: string
  icon?: string
  color?: string
}

// 🔥 ডিফল্ট ক্যাটাগরি - ব্যাকএন্ড থেকে ডেটা না এলে এগুলো দেখাবে
const DEFAULT_CATEGORIES: Category[] = [
  { _id: '1', name: 'Technology', slug: 'technology' },
  { _id: '2', name: 'Music', slug: 'music' },
  { _id: '3', name: 'Business', slug: 'business' },
  { _id: '4', name: 'Art', slug: 'art' },
  { _id: '5', name: 'Food', slug: 'food' },
  { _id: '6', name: 'Education', slug: 'education' },
  { _id: '7', name: 'Sports', slug: 'sports' },
  { _id: '8', name: 'Health', slug: 'health' },
  { _id: '9', name: 'Entertainment', slug: 'entertainment' },
  { _id: '10', name: 'Other', slug: 'other' },
]

export default function CreateEventPage() {
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES) // 🔥 ডিফল্ট সেট করুন
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [eventCreated, setEventCreated] = useState(false)
  const [createdEventSlug, setCreatedEventSlug] = useState('')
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

  // Load categories from API
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoadingCategories(true)
        console.log('🔄 Loading categories...')

        const response = await categoryAPI.getAll()
        console.log('📥 Category API Response:', response)

        let categoriesData: Category[] = []

        // 🔥 বিভিন্ন রেসপন্স স্ট্রাকচার হ্যান্ডেল করুন
        if (response) {
          if (Array.isArray(response)) {
            categoriesData = response
          } else if (response.data && Array.isArray(response.data)) {
            categoriesData = response.data
          } else if (response.categories && Array.isArray(response.categories)) {
            categoriesData = response.categories
          } else if (response.docs && Array.isArray(response.docs)) {
            categoriesData = response.docs
          } else if (response.items && Array.isArray(response.items)) {
            categoriesData = response.items
          } else if (response.results && Array.isArray(response.results)) {
            categoriesData = response.results
          } else if (typeof response === 'object') {
            // 🔥 যদি অবজেক্ট হয়, সব ভ্যালু চেক করুন
            for (const key in response) {
              if (Array.isArray(response[key]) && response[key].length > 0) {
                const firstItem = response[key][0]
                if (firstItem && (firstItem.name || firstItem._id)) {
                  categoriesData = response[key]
                  break
                }
              }
            }
          }
        }

        // 🔥 ভ্যালিড ক্যাটাগরি চেক করুন
        if (categoriesData.length > 0 && categoriesData[0]?.name) {
          console.log('✅ Categories loaded:', categoriesData)
          setCategories(categoriesData)
        } else {
          console.warn('⚠️ No valid categories found, using defaults')
          setCategories(DEFAULT_CATEGORIES)
        }

      } catch (error) {
        console.error('❌ Failed to load categories:', error)
        toast.error('Failed to load categories, using default ones')
        setCategories(DEFAULT_CATEGORIES)
      } finally {
        setLoadingCategories(false)
      }
    }

    if (isAuthenticated) {
      loadCategories()
    }
  }, [isAuthenticated])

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
    if (!formData.time) newErrors.time = 'Time is required'

    if (!formData.location.trim()) newErrors.location = 'Location is required'

    if (formData.ticketTypes.regular.price < 0) newErrors.regularPrice = 'Price cannot be negative'
    if (formData.ticketTypes.regular.total < 1) newErrors.regularTotal = 'Must have at least 1 ticket'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      date: '',
      time: '18:00',
      endTime: '',
      location: '',
      venue: '',
      image: '',
      category: '',
      tags: [],
      isFeatured: false,
      ticketTypes: {
        regular: { price: 0, total: 100, available: true, maxPerUser: 10 },
        vip: { price: 0, total: 50, available: true, maxPerUser: 5 },
        vvip: { price: 0, total: 20, available: true, maxPerUser: 3 },
      },
    })
    setErrors({})
    setEventCreated(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error('Please fix all validation errors')
      return
    }

    // Check if date is in the future
    const selectedDate = new Date(formData.date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (selectedDate < today) {
      toast.error('Event date must be in the future')
      setErrors(prev => ({ ...prev, date: 'Date must be in the future' }))
      return
    }

    setLoading(true)
    try {
      // Create ISO datetime string for backend
      const dateObj = new Date(formData.date)
      const [hours, minutes] = formData.time.split(':').map(Number)
      dateObj.setHours(hours, minutes, 0, 0)
      const isoDate = dateObj.toISOString()

      // Find category ID from name or slug
      let categoryId = undefined
      if (formData.category) {
        const selectedCategory = categories.find(
          cat => cat.name === formData.category ||
            cat._id === formData.category ||
            cat.slug === formData.category
        )
        if (selectedCategory) {
          categoryId = selectedCategory.slug || selectedCategory._id
        }
      }

      const eventData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        date: isoDate,
        time: formData.time,
        endTime: formData.endTime || undefined,
        location: formData.location.trim(),
        venue: formData.venue.trim() || undefined,
        image: formData.image.trim() || undefined,
        category: categoryId,
        tags: formData.tags || [],
        isFeatured: formData.isFeatured || false,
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

      console.log('📤 Sending event data:', JSON.stringify(eventData, null, 2))

      const result = await eventAPI.create(eventData)
      console.log('✅ Event created successfully:', result)

      toast.success('Event created successfully! 🎉')

      setEventCreated(true)
      setCreatedEventSlug(result.slug || result._id)

      resetForm()

    } catch (error: any) {
      console.error('❌ Full error object:', error)

      if (error.response) {
        console.log('📥 Error Status:', error.response.status)
        console.log('📥 Error Data:', error.response.data)

        const errorData = error.response.data

        if (errorData.errors && Array.isArray(errorData.errors)) {
          errorData.errors.forEach((err: any) => {
            const field = err.path?.join('.') || err.field || 'general'
            const message = err.message || err.msg || 'Invalid value'
            toast.error(`${field}: ${message}`)
            setErrors(prev => ({ ...prev, [field]: message }))
          })
        } else if (errorData.message) {
          toast.error(errorData.message)
        } else {
          toast.error('Failed to create event. Please try again.')
        }

      } else if (error.request) {
        toast.error('No response from server. Please check your network connection.')
      } else {
        toast.error(error.message || 'Failed to create event. Please try again.')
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

  // 🔥 ক্যাটাগরি নির্বাচনের জন্য হেল্পার
  const getCategoryValue = (cat: Category) => {
    return cat.slug || cat._id || cat.name
  }

  const getCategoryLabel = (cat: Category) => {
    return cat.icon ? `${cat.icon} ${cat.name}` : cat.name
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

          {/* Success Message */}
          {eventCreated && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-green-700 dark:text-green-400 font-semibold text-lg">
                    Event Created Successfully! 🎉
                  </h3>
                  <p className="text-sm text-green-600 dark:text-green-500 mt-1">
                    Your event has been created. You can view it in your dashboard.
                  </p>
                  <div className="flex flex-wrap gap-3 mt-3">
                    <button
                      onClick={resetForm}
                      className="text-sm px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                    >
                      Create Another Event
                    </button>
                    <button
                      onClick={() => router.push('/dashboard/my-events')}
                      className="text-sm px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                    >
                      View My Events
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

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
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                          Start Time <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="time"
                          value={formData.time}
                          onChange={(e) => handleInputChange('time', e.target.value)}
                          className={`w-full px-4 py-3 rounded-xl border-2 ${errors.time ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 dark:border-gray-600 focus:ring-purple-500'
                            } bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 transition-all`}
                        />
                        {errors.time && (
                          <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> {errors.time}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                          <Clock className="w-4 h-4 inline mr-1.5" />
                          End Time
                        </label>
                        <input
                          type="time"
                          value={formData.endTime}
                          onChange={(e) => handleInputChange('endTime', e.target.value)}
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

                    {/* Category - Loaded from API with Default Fallback */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => handleInputChange('category', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                        disabled={loadingCategories}
                      >
                        <option value="">Select a category</option>
                        {loadingCategories ? (
                          <option value="" disabled>Loading categories...</option>
                        ) : (
                          categories && categories.length > 0 ? (
                            categories.map((cat) => (
                              <option key={cat._id || cat.name} value={getCategoryValue(cat)}>
                                {getCategoryLabel(cat)}
                              </option>
                            ))
                          ) : (
                            <option value="" disabled>No categories available</option>
                          )
                        )}
                      </select>
                      {loadingCategories && (
                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Loading categories...
                        </p>
                      )}
                      {!loadingCategories && categories.length === 0 && (
                        <p className="text-xs text-amber-500 mt-1">
                          ⚠️ No categories found. Please add categories in admin panel.
                        </p>
                      )}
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
                        placeholder="https://images.unsplash.com/photo-1540575467063-178a50c2df87"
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