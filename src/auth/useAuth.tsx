/**
 * React Hook untuk Authentication
 * Menggunakan React Context untuk state management
 */

'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { getCurrentUser, logout as logoutService, type AuthUser } from './authService'
import { supabase } from '@/supabase/client'

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = async () => {
    try {
      const currentUser = await getCurrentUser()
      setUser(currentUser)
    } catch (error) {
      console.error('Error refreshing user:', error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    await logoutService()
    setUser(null)
  }

  useEffect(() => {
    let mounted = true
    let timeoutId: NodeJS.Timeout

    // Load user saat pertama kali
    const loadUser = async () => {
      try {
        // Set timeout untuk mencegah loading stuck
        timeoutId = setTimeout(() => {
          if (mounted) {
            console.warn('Auth loading timeout, setting loading to false')
            setLoading(false)
          }
        }, 10000) // 10 detik timeout

        const currentUser = await getCurrentUser()
        if (mounted) {
          clearTimeout(timeoutId)
          setUser(currentUser)
          setLoading(false)
        }
      } catch (error) {
        console.error('Error loading user:', error)
        if (mounted) {
          clearTimeout(timeoutId)
          setUser(null)
          setLoading(false)
        }
      }
    }

    loadUser()

    // Listen untuk perubahan auth state
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        await refreshUser()
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setLoading(false)
      }
    })

    return () => {
      mounted = false
      if (timeoutId) clearTimeout(timeoutId)
      subscription.unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
