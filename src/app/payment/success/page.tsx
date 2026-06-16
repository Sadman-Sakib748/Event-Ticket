'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { CheckCircle, Ticket } from 'lucide-react'
import Link from 'next/link'

import toast from 'react-hot-toast'

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams()
  const transactionId = searchParams.get('transactionId')

  useEffect(() => {
    if (transactionId) {
      toast.success('Payment successful! Check your tickets.')
    }
  }, [transactionId])

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 dark:from-gray-900 dark:to-gray-800">
  
      
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle className="w-12 h-12 text-white" />
        </motion.div>
        
        <h1 className="text-3xl font-bold text-foreground mb-4">Payment Successful! 🎉</h1>
        <p className="text-muted-foreground mb-6">
          Your tickets have been confirmed. You will receive an email with your tickets.
        </p>
        
        {transactionId && (
          <p className="text-sm text-muted-foreground mb-6">
            Transaction ID: <span className="font-mono bg-muted px-2 py-1 rounded">{transactionId}</span>
          </p>
        )}
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/my-tickets"
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
          >
            View My Tickets
          </Link>
          <Link
            href="/"
            className="px-6 py-3 border border-border text-foreground rounded-lg font-semibold hover:bg-muted transition-colors"
          >
            Browse More Events
          </Link>
        </div>
      </div>

    </div>
  )
}