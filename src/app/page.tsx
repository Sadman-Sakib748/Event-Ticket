'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Search, MapPin, Calendar, Sparkles, Filter, X } from 'lucide-react'

import CategoryFilter from '../components/category-filter'
import EventCard from '../components/event-card'
import { categoryAPI, eventAPI } from '../lib/api-client'
import HeroSection from '@/components/Hero'
import StatsSection from './satetSection/page'
import CallToAction from '@/components/CalltoAction'

interface Event {
  _id: string
  title: string
  description: string
  date: string
  location: string
  image?: string
  ticketTypes: { regular: { price: number; total: number; sold: number } }
  ticketsSold: number
  status: string
  category?: { name: string; slug: string }
}

interface Category {
  _id: string
  name: string
  slug: string
  icon?: string
}

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        const [eventsResult, categoriesData] = await Promise.all([
          eventAPI.getAll(1, 12),
          categoryAPI.getAll(),
        ])
        setEvents(eventsResult.events || [])
        setCategories(categoriesData || [])
      } catch (error) {
        console.error('Error loading data:', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const filteredEvents = selectedCategory
    ? events.filter((e) => e.category?.slug === selectedCategory)
    : events

  const displayedEvents = searchTerm
    ? filteredEvents.filter((e) =>
      e.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
    : filteredEvents

  const getEventPrice = (event: Event) => event.ticketTypes?.regular?.price || 0
  const getEventImage = (event: Event) => event.image || '/images/event-placeholder.jpg'
  const getTicketsSold = (event: Event) => event.ticketsSold || 0
  const getTotalTickets = (event: Event) => event.ticketTypes?.regular?.total || 100

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <HeroSection />
      <StatsSection />

      {/* Category Filter Section - Responsive */}
      <section className="py-3 sm:py-4 md:py-6 lg:py-8 border-b border-border bg-card/50 sticky top-14 sm:top-16 z-40 backdrop-blur-sm bg-background/80">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-3 mb-2 sm:mb-3 md:mb-4">
            <h2 className="text-xs sm:text-sm md:text-base font-semibold text-foreground truncate">
              <span className="hidden sm:inline">Filter by Category</span>
              <span className="sm:hidden">Categories</span>
            </h2>

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="sm:hidden flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            >
              <Filter className="w-3.5 h-3.5" />
              {selectedCategory ? 'Filtered' : 'Filter'}
              {selectedCategory && (
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              )}
            </button>
          </div>

          {/* Category Filter - Desktop */}
          <div className="hidden sm:block overflow-x-auto pb-1 sm:pb-2 scrollbar-hide">
            <CategoryFilter
              categories={categories.map(c => ({ id: c.slug, name: c.name, icon: c.icon || '🎉' }))}
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </div>

          {/* Category Filter - Mobile Dropdown */}
          {showMobileFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="sm:hidden mt-2 pb-1"
            >
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => {
                    setSelectedCategory('')
                    setShowMobileFilters(false)
                  }}
                  className={`px-3 py-1.5 text-xs rounded-full transition-all ${!selectedCategory
                      ? 'bg-primary text-white shadow-md shadow-primary/25'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.slug}
                    onClick={() => {
                      setSelectedCategory(cat.slug)
                      setShowMobileFilters(false)
                    }}
                    className={`px-3 py-1.5 text-xs rounded-full transition-all ${selectedCategory === cat.slug
                        ? 'bg-primary text-white shadow-md shadow-primary/25'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                  >
                    {cat.icon || '🎉'} {cat.name}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Events Section */}
      <section className="py-6 sm:py-8 md:py-12 lg:py-16 xl:py-24">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          {/* Section Header */}
          <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-6 md:mb-8 lg:mb-10">
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
              {selectedCategory
                ? `${categories.find((c) => c.slug === selectedCategory)?.name || 'Selected'} Events`
                : 'All Events'}
            </h2>

            {/* Search Bar - Fully Responsive */}
            <div className="w-full xs:w-auto relative">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full xs:w-40 sm:w-48 md:w-56 lg:w-64 xl:w-72 px-3 sm:px-4 py-1.5 sm:py-2 md:py-2.5 text-xs sm:text-sm md:text-base rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-300 pr-8 sm:pr-10"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-8 sm:right-10 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                )}
                <Search className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-muted-foreground" />
              </div>
            </div>
          </div>

          {/* Results Count - Mobile Friendly */}
          {!loading && displayedEvents.length > 0 && (
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4 md:mb-6">
              Showing <span className="font-semibold text-foreground">{displayedEvents.length}</span> event{displayedEvents.length !== 1 ? 's' : ''}
              {selectedCategory && (
                <span className="hidden sm:inline">
                  {' '}in <span className="font-semibold text-foreground">
                    {categories.find((c) => c.slug === selectedCategory)?.name}
                  </span>
                </span>
              )}
              {searchTerm && (
                <span>
                  {' '}for "<span className="font-semibold text-foreground">{searchTerm}</span>"
                </span>
              )}
            </p>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="bg-card rounded-lg h-56 xs:h-60 sm:h-64 md:h-72 lg:h-80 animate-pulse border border-border"
                >
                  <div className="h-32 sm:h-36 md:h-40 lg:h-44 bg-gray-200 dark:bg-gray-800 rounded-t-lg"></div>
                  <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                    <div className="h-3 sm:h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
                    <div className="h-2 sm:h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/2"></div>
                    <div className="h-2 sm:h-3 bg-gray-200 dark:bg-gray-800 rounded w-2/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : displayedEvents.length > 0 ? (
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
              {displayedEvents.map((event) => (
                <EventCard
                  key={event._id}
                  event={{
                    id: event._id,
                    title: event.title,
                    description: event.description,
                    startDate: event.date,
                    location: event.location,
                    image: getEventImage(event),
                    price: getEventPrice(event),
                    category: { name: event.category?.name || 'Event', slug: event.category?.slug || '' },
                    ticketsSold: getTicketsSold(event),
                    capacity: getTotalTickets(event),
                    rating: 4.5,
                    status: event.status,
                  }}
                />
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-10 sm:py-12 md:py-16 lg:py-20"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full bg-muted mb-3 sm:mb-4">
                <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-muted-foreground" />
              </div>
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground font-medium">
                {searchTerm ? 'No events match your search.' : 'No events available.'}
              </p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="mt-3 sm:mt-4 text-sm sm:text-base text-primary hover:text-primary/80 transition-colors font-medium inline-flex items-center gap-1.5"
                >
                  <X className="w-4 h-4" />
                  Clear search
                </button>
              )}
            </motion.div>
          )}

          {/* Load More Button - Responsive */}
          {!loading && displayedEvents.length > 0 && displayedEvents.length >= 12 && (
            <div className="text-center mt-6 sm:mt-8 md:mt-10 lg:mt-12">
              <button className="px-6 sm:px-8 md:px-10 py-2.5 sm:py-3 md:py-4 text-sm sm:text-base font-semibold rounded-lg bg-primary text-white hover:bg-primary/90 transition-all shadow-md hover:shadow-lg shadow-primary/25">
                Load More Events
              </button>
            </div>
          )}
        </div>
      </section>

      <CallToAction />
    </div>
  )
}