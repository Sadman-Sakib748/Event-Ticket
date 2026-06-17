'use client'

import { useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'

const queryClient = new QueryClient()

export function Providers({ children }: { children: React.ReactNode }) {
  const { initialize, isLoading, isAuthenticated, user } = useAuthStore()

  useEffect(() => {
    console.log('🟡 Providers: Initializing auth...')
    initialize()
  }, [initialize])

  // Debug log for auth state
  useEffect(() => {
    console.log('🟡 Auth State:', { isLoading, isAuthenticated, user })
  }, [isLoading, isAuthenticated, user])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
        <div className="flex flex-col items-center gap-3 sm:gap-4">
          {/* Spinner - Responsive */}
          <div className="relative">
            <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 border-4 sm:border-[5px] border-purple-200 dark:border-purple-900/50 border-t-purple-600 dark:border-t-purple-400 rounded-full animate-spin" />
            <div className="absolute inset-0 w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 border-4 sm:border-[5px] border-transparent border-t-purple-300 dark:border-t-purple-500 rounded-full animate-pulse opacity-50" />
          </div>
          
          {/* Loading Text - Responsive */}
          <div className="flex flex-col items-center gap-1 sm:gap-2">
            <p className="text-sm sm:text-base md:text-lg font-semibold text-gray-700 dark:text-gray-300 animate-pulse">
              Loading...
            </p>
            <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500">
              Please wait while we set things up
            </p>
          </div>

          {/* Loading Dots - Decorative */}
          <div className="flex gap-1.5 sm:gap-2 mt-1 sm:mt-2">
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-500 rounded-full animate-bounce"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      
      {/* Toaster - Fully Responsive */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            padding: '12px 16px',
            borderRadius: '12px',
            fontSize: '14px',
            maxWidth: '90vw',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#4ade80',
              secondary: '#fff',
            },
            style: {
              background: '#1a1a1a',
              border: '1px solid #4ade8033',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
            style: {
              background: '#1a1a1a',
              border: '1px solid #ef444433',
            },
          },
          loading: {
            style: {
              background: '#1a1a1a',
              border: '1px solid #6366f133',
            },
          },
        }}
        containerStyle={{
          top: 16,
          right: 16,
          bottom: 16,
          left: 16,
        }}
        gutter={8}
      />
    </QueryClientProvider>
  )
}