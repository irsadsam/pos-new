/**
 * Admin Gudang Dashboard
 * Dashboard untuk Admin Gudang
 */

'use client'

import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getStokByCabang, getStokHampirHabis } from '@/stok/stokService'

function GudangDashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState({
    totalObat: 0,
    stokHampirHabis: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.cabang_id) {
      loadStats()
    }
  }, [user])

  const loadStats = async () => {
    if (!user?.cabang_id) return

    try {
      setLoading(true)
      const [stokList, stokHabis] = await Promise.all([
        getStokByCabang(user.cabang_id),
        getStokHampirHabis(user.cabang_id),
      ])

      setStats({
        totalObat: stokList.length,
        stokHampirHabis: stokHabis.length,
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Modern Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                  Admin Gudang Dashboard
                </h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  {user?.cabang?.nama_cabang || 'Cabang'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-900">
                  {user?.nama_lengkap}
                </p>
                <p className="text-xs text-gray-500">Admin Gudang</p>
              </div>
              <Link
                href="/logout"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors duration-200"
              >
                Keluar
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-5">Menu Utama</h2>
        
        {/* Navigation Menu - Modern Card Design */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <Link
            href="/gudang/stok"
            className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-primary-200 transition-all duration-300 hover:-translate-y-1"
          >
            <div className="text-3xl mb-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-50 group-hover:bg-primary-100 transition-colors">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
              Kelola Stok
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Input stok masuk dan kelola stok obat
            </p>
          </Link>

          <Link
            href="/gudang/po"
            className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-primary-200 transition-all duration-300 hover:-translate-y-1"
          >
            <div className="text-3xl mb-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-50 group-hover:bg-primary-100 transition-colors">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
              Purchase Order
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Buat dan kelola Purchase Order
            </p>
          </Link>
        </div>
      </main>
    </div>
  )
}

export default withAuth(GudangDashboardPage, {
  allowedRoles: [PERAN.GUDANG],
})
