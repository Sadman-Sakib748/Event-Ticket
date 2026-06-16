'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Heart, MapPin, Calendar, Users, Star } from 'lucide-react'
import { useState } from 'react'

interface EventCardProps {
  event: {
    id: string
    title: string
    description: string
    startDate: string
    location: string
    image: string
    price: number
    category: { name: string; slug: string }
    ticketsSold: number
    capacity: number
    rating: number
    status: string
  }
}

export default function EventCard({ event }: EventCardProps) {
  const [isLiked, setIsLiked] = useState(false)

  const formattedDate = new Date(event.startDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  const capacityUsed = Math.round((event.ticketsSold / event.capacity) * 100)

  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="bg-card rounded-lg overflow-hidden border border-border hover:shadow-lg transition-shadow duration-300 h-full flex flex-col"
    >
      <div className="relative h-48 overflow-hidden bg-muted">
        <Image
          src={event.image}
          alt={event.title}
          fill
          className="object-cover hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.src = 'https://via.placeholder.com/400x300?text=Event+Image'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

        <div className="absolute top-3 left-3">
          <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-semibold">
            {event.category.name}
          </span>
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsLiked(!isLiked)}
          className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm p-2 rounded-full hover:bg-white/30 transition-colors"
        >
          <Heart className="w-5 h-5 text-white" fill={isLiked ? 'white' : 'none'} />
        </motion.button>

        <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm px-3 py-1 rounded-lg flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          <span className="text-white text-sm font-semibold">{event.rating.toFixed(1)}</span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <Link href={`/event/${event.id}`}>
          <h3 className="text-lg font-bold text-foreground hover:text-primary transition-colors line-clamp-2 mb-2">
            {event.title}
          </h3>
        </Link>

        <div className="space-y-2 mb-4 text-sm text-muted-foreground flex-1">
          <div className="flex items-start gap-2">
            <Calendar className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Users className="w-3 h-3" />
              {event.ticketsSold} of {event.capacity} sold
            </span>
            <span className="text-xs font-semibold text-foreground">{capacityUsed}%</span>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-accent transition-all"
              style={{ width: `${Math.min(capacityUsed, 100)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">Starting at</p>
            <p className="text-2xl font-bold text-primary">${event.price.toFixed(2)}</p>
          </div>
          <Link
            href={`/event/${event.id}`}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
          >
            View
          </Link>
        </div>
      </div>
    </motion.div>
  )
}