'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Search, ArrowLeft, Filter, X } from 'lucide-react'
import { eventAPI, categoryAPI } from '@/lib/api-client'
import EventCard from '@/components/event-card'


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

export default function SearchPage() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get('q') || ''

  const [query, setQuery] = useState(initialQuery)
  const [results, setResults] = useState<Event[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [loading, setLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })
  const [sortBy, setSortBy] = useState('date')

  useEffect(() => {
    const search = async () => {
      setLoading(true)
      try {
        const [eventResults, categoryData] = await Promise.all([
          eventAPI.getAll(1, 50, {
            search: query,
            category: selectedCategory,
            minPrice: priceRange.min ? Number(priceRange.min) : undefined,
            maxPrice: priceRange.max ? Number(priceRange.max) : undefined,
            sortBy: sortBy,
          }),
          categoryAPI.getAll(),
        ])
        setResults(eventResults.events || [])
        setCategories(categoryData || [])
      } catch (error) {
        console.error('Search error:', error)
      } finally {
        setLoading(false)
      }
    }

    search()
  }, [query, selectedCategory, priceRange.min, priceRange.max, sortBy])

  const clearFilters = () => {
    setSelectedCategory('')
    setPriceRange({ min: '', max: '' })
    setSortBy('date')
  }

  const getEventPrice = (event: Event) => event.ticketTypes?.regular?.price || 0
  const getEventImage = (event: Event) => event.image || '/images/event-placeholder.jpg'
  const getTicketsSold = (event: Event) => event.ticketsSold || 0
  const getTotalTickets = (event: Event) => event.ticketTypes?.regular?.total || 100

  return (
    <div className="min-h-screen bg-background flex flex-col">


      <div className="flex-1">
        <section className="bg-gradient-to-br from-primary/10 to-secondary/5 py-12 border-b border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4 mb-6">
              <Link href="/" className="p-2 hover:bg-muted rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-foreground" />
              </Link>
              <h1 className="text-3xl font-bold text-foreground">Search Events</h1>
            </div>

            <div className="relative max-w-2xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by event name, location, or keywords..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {!loading && (
              <p className="text-sm text-muted-foreground mt-4">
                {results.length} {results.length === 1 ? 'result' : 'results'} found
              </p>
            )}
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <aside className={`lg:col-span-1 ${showFilters ? 'block' : 'hidden'} lg:block`}>
              <div className="bg-card rounded-lg border border-border p-6 sticky top-24">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-foreground flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    Filters
                  </h3>
                  <button
                    onClick={clearFilters}
                    className="text-sm text-primary hover:text-primary/80"
                  >
                    Clear all
                  </button>
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-foreground mb-3">Category</h4>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSelectedCategory('')}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        !selectedCategory
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted text-foreground'
                      }`}
                    >
                      All Categories
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat._id}
                        onClick={() => setSelectedCategory(cat.slug)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                          selectedCategory === cat.slug
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:bg-muted text-foreground'
                        }`}
                      >
                        <span>{cat.icon || '🎉'}</span>
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-foreground mb-3">Price Range</h4>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                      className="w-1/2 px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                      className="w-1/2 px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-foreground mb-3">Sort By</h4>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm"
                  >
                    <option value="date">Date (Earliest)</option>
                    <option value="-date">Date (Latest)</option>
                    <option value="price-low">Price (Low to High)</option>
                    <option value="price-high">Price (High to Low)</option>
                    <option value="-ticketsSold">Most Popular</option>
                  </select>
                </div>

                <button
                  onClick={() => setShowFilters(false)}
                  className="lg:hidden w-full py-2 bg-muted text-foreground rounded-lg text-sm font-semibold"
                >
                  Done
                </button>
              </div>
            </aside>

            <div className="lg:col-span-3">
              <button
                onClick={() => setShowFilters(true)}
                className="lg:hidden mb-6 w-full flex items-center justify-center gap-2 py-2 border border-border rounded-lg text-foreground font-semibold hover:bg-muted transition-colors"
              >
                <Filter className="w-4 h-4" />
                Show Filters
              </button>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-card rounded-lg h-80 animate-pulse border border-border" />
                  ))}
                </div>
              ) : results.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.map((event) => (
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
                <div className="text-center py-12">
                  <h3 className="text-lg font-semibold text-foreground mb-2">No events found</h3>
                  <p className="text-muted-foreground mb-6">
                    Try adjusting your search or filters to find more events
                  </p>
                  <Link
                    href="/"
                    className="inline-block px-6 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
                  >
                    Browse All Events
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>


    </div>
  )
}