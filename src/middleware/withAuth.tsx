/**
 * Higher Order Component untuk Protected Routes
 * Redirect ke login jika belum authenticated
 */

'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/auth/useAuth'
import { canAccessRoute } from '@/auth/roleService'
import { getDashboardUrl } from '@/utils/getDashboardUrl'
import React from 'react'

interface WithAuthOptions {
  allowedRoles?: string[]
  redirectTo?: string
}

export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  options: WithAuthOptions = {}
) {
  const { allowedRoles, redirectTo = '/login' } = options

  return function AuthenticatedComponent(props: P) {
    const { user, loading } = useAuth()
    const router = useRouter()
    const [redirecting, setRedirecting] = useState(false)

    useEffect(() => {
      // Jangan redirect jika masih loading
      if (loading) {
        return
      }

      // Jika user tidak ada, redirect ke login
      if (!user) {
        if (!redirecting) {
          setRedirecting(true)
          router.replace(redirectTo)
        }
        return
      }

      // Cek role access
      if (allowedRoles && !canAccessRoute(user, allowedRoles)) {
        if (!redirecting) {
          setRedirecting(true)
          // Redirect ke dashboard sesuai role
          const dashboardUrl = getDashboardUrl(user.peran)
          router.replace(dashboardUrl)
        }
        return
      }

      // User valid dan punya akses
      setRedirecting(false)
    }, [user, loading, router, redirecting, allowedRoles, redirectTo])

    // Loading state
    if (loading || redirecting) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat...</p>
          </div>
        </div>
      )
    }

    // User tidak ada atau tidak punya akses (akan redirect)
    if (!user || (allowedRoles && !canAccessRoute(user, allowedRoles))) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Mengarahkan...</p>
          </div>
        </div>
      )
    }

    // Render component
    return <Component {...props} />
  }
}
