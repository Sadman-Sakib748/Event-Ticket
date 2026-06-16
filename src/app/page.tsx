'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Search, MapPin, Calendar, Sparkles } from 'lucide-react'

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
    <div className="min-h-screen bg-background">


      <HeroSection />
      <StatsSection />

      <section className="py-8 border-b border-border bg-card/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-semibold text-foreground mb-4">Filter by Category</h2>
          <CategoryFilter
            categories={categories.map(c => ({ id: c.slug, name: c.name, icon: c.icon || '🎉' }))}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-12">
            {selectedCategory
              ? `${categories.find((c) => c.slug === selectedCategory)?.name || 'Selected'} Events`
              : 'All Events'}
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-card rounded-lg h-80 animate-pulse border border-border" />
              ))}
            </div>
          ) : displayedEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground">
                {searchTerm ? 'No events match your search.' : 'No events available.'}
              </p>
            </div>
          )}
        </div>
      </section>
      <CallToAction />

    </div>
  )
}