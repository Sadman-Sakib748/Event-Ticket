'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  Shield, Users, Ticket, DollarSign, Calendar, TrendingUp, 
  Award, Zap, ArrowUpRight, ArrowDownRight, Clock, 
  Star, Target, Activity, Settings, Bell, Plus 
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'


export default function AdminPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const [activeTab, setActiveTab] = useState('overview')
  const [stats] = useState({
    totalUsers: 1250,
    totalEvents: 45,
    totalTickets: 3420,
    totalRevenue: 45890,
    userGrowth: '+12%',
    eventGrowth: '+8%',
    ticketGrowth: '+23%',
    revenueGrowth: '+15%',
  })

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/login')
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated || user?.role !== 'admin') {
    return null
  }

  const statCards = [
    { 
      title: 'Total Users', 
      value: stats.totalUsers, 
      icon: Users, 
      color: 'from-blue-500 to-indigo-500',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
      change: stats.userGrowth,
      trend: 'up'
    },
    { 
      title: 'Total Events', 
      value: stats.totalEvents, 
      icon: Calendar, 
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
      change: stats.eventGrowth,
      trend: 'up'
    },
    { 
      title: 'Tickets Sold', 
      value: stats.totalTickets, 
      icon: Ticket, 
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600',
      change: stats.ticketGrowth,
      trend: 'up'
    },
    { 
      title: 'Total Revenue', 
      value: `$${stats.totalRevenue.toLocaleString()}`, 
      icon: DollarSign, 
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-50',
      iconColor: 'text-amber-600',
      change: stats.revenueGrowth,
      trend: 'up'
    },
  ]

  const recentActivities = [
    { id: 1, action: 'New user registered', email: 'john@example.com', time: '2 minutes ago', type: 'user' },
    { id: 2, action: 'New event created', email: 'Tech Conference 2024', time: '15 minutes ago', type: 'event' },
    { id: 3, action: 'Ticket purchased', email: '5 tickets for Music Festival', time: '1 hour ago', type: 'ticket' },
    { id: 4, action: 'User upgraded to VIP', email: 'sarah@example.com', time: '3 hours ago', type: 'user' },
    { id: 5, action: 'New event published', email: 'Startup Meetup', time: '5 hours ago', type: 'event' },
  ]

  const topEvents = [
    { name: 'Tech Conference 2024', revenue: '$12,450', attendees: 250, status: 'Active' },
    { name: 'Music Festival', revenue: '$8,200', attendees: 450, status: 'Active' },
    { name: 'Art Exhibition', revenue: '$5,600', attendees: 180, status: 'Completed' },
    { name: 'Startup Meetup', revenue: '$3,800', attendees: 120, status: 'Draft' },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  }

  return (
    <>
      <div className="min-h-screen  bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 pt-16">
        {/* Header */}
        <div className="relative border-b border-white/20 bg-white/90 backdrop-blur-md sticky top-16 z-40 overflow-hidden">
          <div
            className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-yellow-500/10"
            style={{
              clipPath: "polygon(0 0, 100% 0, 100% 70%, 0% 100%)",
            }}
          />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-amber-600 via-orange-600 to-yellow-600 bg-clip-text text-transparent">
                  Admin Dashboard
                </h1>
                <p className="text-sm sm:text-base text-gray-700 mt-1">Welcome back, {user?.name}! Here's your admin overview.</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs sm:text-sm font-semibold rounded-full shadow-lg flex items-center gap-2">
                  <Shield className="w-3 h-3 sm:w-4 sm:h-4" />
                  Admin
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Stats Cards */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8"
          >
            {statCards.map((stat, index) => (
              <motion.div
                key={stat.title}
                variants={itemVariants}
                whileHover={{ y: -8, scale: 1.02 }}
                className="relative overflow-hidden bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl hover:shadow-2xl hover:shadow-amber-500/20 transition-all duration-500"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-5`} />
                <div
                  className={`absolute top-0 right-0 w-16 sm:w-20 h-16 sm:h-20 bg-gradient-to-br ${stat.color} opacity-10`}
                  style={{
                    clipPath: "polygon(100% 0%, 0% 100%, 100% 100%)",
                  }}
                />
                <div className="p-4 sm:p-6 relative z-10">
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <motion.div
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.6 }}
                      className={`p-2 sm:p-3 rounded-xl ${stat.bgColor} shadow-lg`}
                    >
                      <stat.icon className={`w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 ${stat.iconColor}`} />
                    </motion.div>
                    <div className="flex items-center gap-1 text-xs sm:text-sm">
                      {stat.trend === "up" ? (
                        <ArrowUpRight className="w-3 h-3 sm:w-4 sm:h-4 text-green-500" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3 sm:w-4 sm:h-4 text-red-500" />
                      )}
                      <span className={stat.trend === "up" ? "text-green-500 font-semibold" : "text-red-500 font-semibold"}>
                        {stat.change}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-1">{stat.value}</p>
                    <p className="text-xs sm:text-sm text-gray-600 font-medium">{stat.title}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Tabs */}
          <div className="mb-6 sm:mb-8 overflow-x-auto">
            <div className="flex gap-1 sm:gap-2 p-1 bg-white/90 backdrop-blur-sm rounded-xl border border-amber-200 w-full sm:w-auto">
              {['overview', 'events', 'analytics', 'profile'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 sm:flex-none px-3 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-all duration-300 capitalize whitespace-nowrap ${
                    activeTab === tab
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
                      : 'text-gray-600 hover:bg-amber-50'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Overview Tab Content */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
              {/* Recent Activity */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="lg:col-span-2"
              >
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden border-0">
                  <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500" />
                  <div className="p-4 sm:p-6 pt-6 sm:pt-8">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 sm:mb-6">
                      <div>
                        <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                          Recent Activity
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">Latest admin activities across the platform</p>
                      </div>
                    </div>
                    <div className="space-y-3 sm:space-y-4">
                      {recentActivities.map((activity, index) => (
                        <motion.div
                          key={activity.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          whileHover={{ scale: 1.02, x: 5 }}
                          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 p-3 sm:p-4 rounded-xl bg-gradient-to-r from-amber-50/50 via-orange-50/50 to-yellow-50/50 hover:from-amber-100/70 hover:via-orange-100/70 hover:to-yellow-100/70 transition-all duration-300 border border-amber-100/50"
                        >
                          <div className="flex items-center gap-3 w-full sm:w-auto">
                            <div className={`p-1.5 sm:p-2 rounded-lg flex-shrink-0 ${
                              activity.type === 'user' ? 'bg-blue-100' :
                              activity.type === 'event' ? 'bg-green-100' : 'bg-purple-100'
                            }`}>
                              {activity.type === 'user' ? <Users className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" /> :
                               activity.type === 'event' ? <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" /> :
                               <Ticket className="w-3 h-3 sm:w-4 sm:h-4 text-purple-600" />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm sm:text-base font-semibold text-gray-800 truncate">{activity.action}</p>
                              <p className="text-xs sm:text-sm text-gray-600 truncate">{activity.email}</p>
                            </div>
                          </div>
                          <div className="text-right w-full sm:w-auto">
                            <p className="text-xs sm:text-sm text-gray-500">{activity.time}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Top Events */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden border-0">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-500 to-orange-500" />
                    <div className="p-4 sm:p-6 pt-6 sm:pt-8">
                      <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                        <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />
                        <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                          Top Events
                        </span>
                      </h3>
                      <div className="space-y-3">
                        {topEvents.map((event, index) => (
                          <motion.div
                            key={event.name}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ scale: 1.02 }}
                            className="p-3 rounded-lg bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 hover:from-amber-100 hover:via-orange-100 hover:to-yellow-100 transition-all duration-300 border border-amber-100"
                          >
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2">
                              <p className="font-medium text-gray-800 text-sm truncate w-full">{event.name}</p>
                              <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                                event.status === 'Active' ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' :
                                event.status === 'Completed' ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white' :
                                'bg-gradient-to-r from-gray-400 to-gray-500 text-white'
                              }`}>
                                {event.status}
                              </span>
                            </div>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 sm:gap-0 text-xs sm:text-sm">
                              <span className="text-gray-600">{event.attendees} attendees</span>
                              <span className="font-semibold text-green-600">{event.revenue}</span>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Quick Actions */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                >
                  <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-yellow-500 rounded-2xl shadow-2xl overflow-hidden text-white">
                    <div
                      className="absolute top-0 right-0 w-24 sm:w-32 h-24 sm:h-32 bg-white/10"
                      style={{
                        clipPath: "polygon(100% 0%, 0% 100%, 100% 100%)",
                      }}
                    />
                    <div className="relative z-10 p-4 sm:p-6">
                      <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                        <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
                        Quick Actions
                      </h3>
                      <div className="space-y-2 sm:space-y-3">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm sm:text-base transition-all duration-300"
                        >
                          <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                          Manage Users
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm sm:text-base transition-all duration-300"
                        >
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                          Manage Events
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm sm:text-base transition-all duration-300"
                        >
                          <DollarSign className="w-3 h-3 sm:w-4 sm:h-4" />
                          View Reports
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Admin Stats */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                >
                  <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden border-0">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-500 to-amber-500" />
                    <div className="p-4 sm:p-6 pt-6 sm:pt-8">
                      <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                        <Award className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-600" />
                        <span className="bg-gradient-to-r from-yellow-600 to-amber-600 bg-clip-text text-transparent">
                          Admin Stats
                        </span>
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                            <span className="text-gray-600">Platform Growth</span>
                            <span className="font-semibold text-amber-600">78%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" style={{ width: '78%' }} />
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                            <span className="text-gray-600">User Satisfaction</span>
                            <span className="font-semibold text-amber-600">92%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" style={{ width: '92%' }} />
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                            <span className="text-gray-600">Event Success Rate</span>
                            <span className="font-semibold text-amber-600">85%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" style={{ width: '85%' }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          )}

          {/* Other Tabs Content */}
          {activeTab === 'events' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border-0 overflow-hidden">
                <div className="p-6 sm:p-8">
                  <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-2">
                    All Events
                  </h2>
                  <p className="text-gray-600 mb-6">Manage all your events in one place</p>
                  <div className="text-center py-8 sm:py-12">
                    <Calendar className="w-12 h-12 sm:w-16 sm:h-16 text-amber-400 mx-auto mb-4" />
                    <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2">Events Management</h3>
                    <p className="text-sm sm:text-base text-gray-600 mb-6">Detailed event management interface coming soon</p>
                    <button className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 hover:from-amber-600 hover:via-orange-600 hover:to-yellow-600 text-white text-sm sm:text-base font-semibold rounded-lg shadow-lg transition-all duration-300 flex items-center gap-2 mx-auto">
                      <Plus className="w-4 h-4" />
                      Create Your First Event
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border-0 overflow-hidden">
                <div className="p-6 sm:p-8">
                  <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-2">
                    Analytics & Insights
                  </h2>
                  <p className="text-gray-600 mb-6">Track your event performance and growth</p>
                  <div className="text-center py-8 sm:py-12">
                    <TrendingUp className="w-12 h-12 sm:w-16 sm:h-16 text-amber-400 mx-auto mb-4" />
                    <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2">Advanced Analytics</h3>
                    <p className="text-sm sm:text-base text-gray-600 mb-6">Detailed analytics dashboard coming soon</p>
                    <button className="px-4 sm:px-6 py-2 sm:py-3 border-2 border-amber-200 hover:bg-amber-50 text-amber-600 text-sm sm:text-base font-semibold rounded-lg transition-all duration-300 flex items-center gap-2 mx-auto bg-white/70">
                      <Activity className="w-4 h-4" />
                      View Sample Report
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border-0 overflow-hidden">
                <div className="p-6 sm:p-8">
                  <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-2">
                    Profile Settings
                  </h2>
                  <p className="text-gray-600 mb-6">Manage your account and preferences</p>
                  <div className="text-center py-8 sm:py-12">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center text-white text-xl sm:text-2xl font-bold mx-auto mb-4 ring-4 ring-amber-200">
                      {user?.name?.charAt(0) || 'A'}
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2">{user?.name || 'Admin User'}</h3>
                    <p className="text-sm sm:text-base text-gray-600 mb-6">Event Organizer</p>
                    <button className="px-4 sm:px-6 py-2 sm:py-3 border-2 border-amber-200 hover:bg-amber-50 text-amber-600 text-sm sm:text-base font-semibold rounded-lg transition-all duration-300 flex items-center gap-2 mx-auto bg-white/70">
                      <Settings className="w-4 h-4" />
                      Edit Profile
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </>
  )
}