/**
 * Kasir Dashboard
 * Dashboard untuk Kasir dengan desain modern dan profesional
 */

'use client'

import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

function KasirDashboardPage() {
  const { user } = useAuth()
  const router = useRouter()

  const MenuCardIcon = ({ children }: { children: React.ReactNode }) => (
    <div className="text-4xl mb-4">{children}</div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Modern Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              {user?.cabang?.logo_url && (
                <div className="h-14 w-14 rounded-lg overflow-hidden bg-white border-2 border-gray-100 shadow-sm flex items-center justify-center">
                  <img
                    src={user.cabang.logo_url}
                    alt={user.cabang.nama_cabang}
                    className="h-full w-full object-contain p-1"
                  />
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                  Kasir Dashboard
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
                <p className="text-xs text-gray-500">Kasir</p>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Link
            href="/kasir/transaksi"
            className="group bg-white rounded-xl shadow-soft border border-gray-100 p-8 hover:shadow-soft-lg hover:border-primary-200 transition-all duration-300 hover:-translate-y-1 text-center"
          >
            <MenuCardIcon>
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-50 group-hover:bg-primary-100 transition-colors">
                <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </MenuCardIcon>
            <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
              Transaksi Baru
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Buat transaksi penjualan baru
            </p>
          </Link>

          <Link
            href="/kasir/riwayat"
            className="group bg-white rounded-xl shadow-soft border border-gray-100 p-8 hover:shadow-soft-lg hover:border-secondary-200 transition-all duration-300 hover:-translate-y-1 text-center"
          >
            <MenuCardIcon>
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary-50 group-hover:bg-secondary-100 transition-colors">
                <svg className="w-8 h-8 text-secondary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </MenuCardIcon>
            <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-secondary-600 transition-colors">
              Riwayat Transaksi
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Lihat riwayat transaksi hari ini
            </p>
          </Link>
        </div>
      </main>
    </div>
  )
}

export default withAuth(KasirDashboardPage, {
  allowedRoles: [PERAN.KASIR],
})
