'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Menu, X, Ticket, User, LogOut, LayoutDashboard, Home, Calendar, PlusCircle, Sparkles, Users, Settings, BarChart3, ChevronDown } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { motion, AnimatePresence } from 'framer-motion'

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [showAdminDropdown, setShowAdminDropdown] = useState(false)
  
  // Use individual selectors for better reactivity
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isLoading = useAuthStore((state) => state.isLoading)
  const logout = useAuthStore((state) => state.logout)
  const initialize = useAuthStore((state) => state.initialize)
  
  const pathname = usePathname()
  const router = useRouter()

  // Initialize auth on mount
  useEffect(() => {
    initialize()
  }, [initialize])

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const isAdmin = isAuthenticated && user?.role === 'admin'
  const isOrganizer = isAuthenticated && user?.role === 'organizer'

  // Admin sub-menu items
  const adminItems = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Users', href: '/admin/users', icon: Users },
    { name: 'Events', href: '/create-event', icon: Calendar },
    { name: 'Reports', href: '/admin/reports', icon: BarChart3 },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ]

  // Main nav items - responsive based on device
  const getNavItems = () => {
    const items = [
      { name: 'Home', href: '/', icon: Home },
      { name: 'Events', href: '/event', icon: Calendar },
    ]
    
    if (isOrganizer) {
      items.push({ name: 'Create Event', href: '/create-event', icon: PlusCircle })
    }
    
    if (isAuthenticated) {
      items.push({ name: 'My Tickets', href: '/my-tickets', icon: Ticket })
    }
    
    return items
  }

  const navItems = getNavItems()

  // Show loading state
  if (isLoading) {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200/30 dark:border-gray-700/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-yellow-500 flex items-center justify-center animate-pulse">
                <Ticket className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <span className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-amber-600 via-orange-600 to-yellow-600 bg-clip-text text-transparent">
                EventWave
              </span>
            </div>
            <div className="w-20 sm:w-24 h-8 sm:h-9 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse"></div>
          </div>
        </div>
      </nav>
    )
  }

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg shadow-lg border-b border-gray-200/50 dark:border-gray-700/50' 
        : 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200/30 dark:border-gray-700/30'
    }`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo - Responsive */}
          <Link 
            href="/" 
            className="flex items-center gap-1.5 sm:gap-2 md:gap-2.5 group flex-shrink-0"
          >
            <motion.div
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.6, type: "spring" }}
              className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-lg sm:rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:shadow-amber-500/50 transition-all duration-300"
            >
              <Ticket className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white" />
            </motion.div>
            <div className="flex items-center">
              <span className="text-base sm:text-lg md:text-xl font-extrabold tracking-tight bg-gradient-to-r from-amber-600 via-orange-600 to-yellow-600 bg-clip-text text-transparent group-hover:from-amber-700 group-hover:via-orange-700 group-hover:to-yellow-700 transition-all duration-300">
                EventWave
              </span>
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-yellow-500 animate-pulse ml-0.5 sm:ml-1 hidden sm:block" />
            </div>
            {isAdmin && (
              <span className="ml-1 sm:ml-2 px-1.5 sm:px-2.5 py-0.5 text-[8px] sm:text-[10px] font-bold bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-full shadow-md shadow-red-500/30 hidden sm:block">
                ADMIN
              </span>
            )}
          </Link>

          {/* Desktop Navigation - Center (LG and above - 1024px+) */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
              return (
                <motion.div
                  key={item.name}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link
                    href={item.href}
                    className={`flex items-center gap-1.5 xl:gap-2 px-3 xl:px-4 py-1.5 xl:py-2 rounded-lg xl:rounded-xl transition-all duration-200 text-xs xl:text-sm font-medium ${
                      isActive
                        ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-amber-600 dark:hover:text-amber-400'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                    <span className="hidden xl:inline">{item.name}</span>
                    <span className="xl:hidden">{item.name === 'Home' ? '🏠' : item.name === 'Events' ? '📅' : item.name === 'Create Event' ? '➕' : '🎫'}</span>
                  </Link>
                </motion.div>
              )
            })}

            {/* Admin Dropdown */}
            {isAdmin && (
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowAdminDropdown(!showAdminDropdown)}
                  className={`flex items-center gap-1.5 xl:gap-2 px-3 xl:px-4 py-1.5 xl:py-2 rounded-lg xl:rounded-xl transition-all duration-200 text-xs xl:text-sm font-medium ${
                    pathname?.startsWith('/admin')
                      ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-red-600 dark:hover:text-red-400'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                  <span className="hidden xl:inline">Admin</span>
                  <span className="xl:hidden">⚙️</span>
                  <ChevronDown className={`w-3 h-3 xl:w-3.5 xl:h-3.5 transition-transform duration-200 ${showAdminDropdown ? 'rotate-180' : ''}`} />
                </motion.button>

                <AnimatePresence>
                  {showAdminDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-48 xl:w-52 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-1.5 overflow-hidden"
                    >
                      {adminItems.map((item) => {
                        const Icon = item.icon
                        const isActive = pathname === item.href
                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => setShowAdminDropdown(false)}
                            className={`flex items-center gap-3 px-3 xl:px-4 py-2 xl:py-2.5 text-xs xl:text-sm transition-colors ${
                              isActive
                                ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                            <span>{item.name}</span>
                          </Link>
                        )
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Desktop Right Section - Responsive */}
          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-1 sm:gap-2">
                <Link
                  href="/profile"
                  className="flex items-center gap-1.5 sm:gap-2.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 group"
                >
                  <div className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-white font-semibold text-[10px] sm:text-xs md:text-sm shadow-md transition-all duration-300 ${
                    isAdmin
                      ? 'bg-gradient-to-br from-red-500 to-orange-500 shadow-red-500/25'
                      : 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/25'
                  }`}>
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 hidden md:block">
                    {user?.name?.split(' ')[0]}
                  </span>
                  {isAdmin && (
                    <span className="hidden md:block text-[8px] sm:text-[10px] font-bold bg-red-500 text-white px-1 sm:px-1.5 py-0.5 rounded">
                      A
                    </span>
                  )}
                </Link>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
                >
                  <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </motion.button>
              </div>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2">
                <Link
                  href="/login"
                  className="px-3 sm:px-4 md:px-5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
                >
                  <span className="hidden sm:inline">Log In</span>
                  <span className="sm:hidden">Login</span>
                </Link>
                <Link
                  href="/register"
                  className="px-3 sm:px-4 md:px-5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 transition-all duration-200 shadow-md hover:shadow-lg shadow-amber-500/25"
                >
                  <span className="hidden sm:inline">Sign Up</span>
                  <span className="sm:hidden">Sign Up</span>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button - Visible on MD and below (768px) */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="lg:hidden p-1.5 sm:p-2 rounded-lg sm:rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              onClick={() => setIsOpen(!isOpen)}
            >
              <motion.div
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                {isOpen ? (
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 dark:text-gray-300" />
                ) : (
                  <Menu className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 dark:text-gray-300" />
                )}
              </motion.div>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Menu - Visible on LG and below (1023px) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="lg:hidden bg-white/98 dark:bg-gray-900/98 backdrop-blur-lg border-t border-gray-200/50 dark:border-gray-700/50 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-2 sm:py-3 md:py-4 space-y-1">
              {/* Main Nav Items */}
              {navItems.map((item, index) => {
                const Icon = item.icon
                const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
                return (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl transition-all duration-200 text-sm sm:text-base ${
                        isActive
                          ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                      onClick={() => setIsOpen(false)}
                    >
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>{item.name}</span>
                    </Link>
                  </motion.div>
                )
              })}

              {/* Admin Items in Mobile */}
              {isAdmin && (
                <div className="pt-1 sm:pt-2 border-t border-gray-200/50 dark:border-gray-700/50 mt-1 sm:mt-2">
                  <div className="px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Admin Panel
                  </div>
                  {adminItems.map((item, index) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href
                    return (
                      <motion.div
                        key={item.name}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: (navItems.length + index) * 0.05 }}
                      >
                        <Link
                          href={item.href}
                          className={`flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl transition-all duration-200 text-sm sm:text-base ${
                            isActive
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-medium'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                          }`}
                          onClick={() => setIsOpen(false)}
                        >
                          <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                          <span>{item.name}</span>
                          <span className="ml-auto text-[8px] sm:text-[9px] font-bold bg-red-500 text-white px-1.5 sm:px-2 py-0.5 rounded-full">
                            ADMIN
                          </span>
                        </Link>
                      </motion.div>
                    )
                  })}
                </div>
              )}

              {/* Auth Actions in Mobile */}
              {isAuthenticated ? (
                <div className="pt-1 sm:pt-2 border-t border-gray-200/50 dark:border-gray-700/50 mt-1 sm:mt-2 space-y-1 sm:space-y-1.5">
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl text-sm sm:text-base text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
                    onClick={() => setIsOpen(false)}
                  >
                    <User className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>Profile</span>
                    {isAdmin && (
                      <span className="ml-auto text-[8px] sm:text-[9px] font-bold bg-red-500 text-white px-1.5 sm:px-2 py-0.5 rounded-full">
                        ADMIN
                      </span>
                    )}
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout()
                      setIsOpen(false)
                    }}
                    className="w-full flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl text-sm sm:text-base text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
                  >
                    <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="pt-2 sm:pt-3 border-t border-gray-200/50 dark:border-gray-700/50 mt-1 sm:mt-2 space-y-1.5 sm:space-y-2">
                  <Link
                    href="/login"
                    className="block px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl text-center text-sm sm:text-base text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 font-medium"
                    onClick={() => setIsOpen(false)}
                  >
                    Log In
                  </Link>
                  <Link
                    href="/register"
                    className="block px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl text-center text-sm sm:text-base bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:from-amber-600 hover:to-orange-600 transition-all duration-200 shadow-md"
                    onClick={() => setIsOpen(false)}
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}