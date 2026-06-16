import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  name: string
  email: string
  role: 'user' | 'organizer' | 'admin'
  avatar?: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
  setLoading: (loading: boolean) => void
  login: (user: User, token: string) => void
  logout: () => void
  initialize: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,

      setUser: (user) => {
        console.log('🔵 setUser called:', user)
        set({
          user,
          isAuthenticated: !!user
        })
        if (user) {
          localStorage.setItem('user', JSON.stringify(user))
        } else {
          localStorage.removeItem('user')
        }
      },

      setToken: (token) => {
        console.log('🔵 setToken called:', token)
        set({ token })
        if (token) {
          localStorage.setItem('token', token)
        } else {
          localStorage.removeItem('token')
        }
      },

      setLoading: (loading) => {
        set({ isLoading: loading })
      },

      login: (user, token) => {
        console.log('🟢 login called:', { user, token })
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false
        })
      },

      logout: () => {
        console.log('🔴 logout called')
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false
        })
        window.location.href = '/'
      },

      initialize: () => {
        console.log('🟡 initialize called')
        const token = localStorage.getItem('token')
        const userStr = localStorage.getItem('user')

        console.log('Token:', token)
        console.log('User string:', userStr)

        if (token && userStr) {
          try {
            const user = JSON.parse(userStr)
            console.log('Parsed user:', user)
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false
            })
          } catch (error) {
            console.error('Error parsing user data:', error)
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false
            })
          }
        } else {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false
          })
        }
      },
    }),
    {
      name: 'auth-storage',
      getStorage: () => localStorage,
    }
  )
)