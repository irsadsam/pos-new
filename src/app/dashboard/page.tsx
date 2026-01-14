/**
 * Owner Dashboard
 * Dashboard untuk Owner dengan statistik dan navigasi
 * Modern, Professional, dan User-Friendly Design
 */

'use client'

import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'
import { isOwner } from '@/auth/roleService'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getDokterByCabang } from '@/dokter/dokterService'
import { getPerawatByCabang } from '@/perawat/perawatService'
import { getStatistikDashboard } from '@/laporan/labaRugiService'
import { getStokHampirHabis } from '@/stok/stokService'
import { formatRupiah } from '@/utils/formatRupiah'

function DashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState({
    totalDokter: 0,
    totalPerawat: 0,
    dokterAktif: 0,
    perawatAktif: 0,
    omzetHariIni: 0,
    omzetBulanIni: 0,
    labaBulanIni: 0,
    jumlahTransaksiBulanIni: 0,
    stokHampirHabis: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) {
      return
    }

    if (!user) {
      setLoading(false)
      return
    }

    if (user.cabang_id && isOwner(user)) {
      loadStats()
    } else {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading])

  const loadStats = async () => {
    if (!user?.cabang_id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const [dokterList, perawatList, statistik, stokHabis] = await Promise.all([
        getDokterByCabang(user.cabang_id),
        getPerawatByCabang(user.cabang_id),
        getStatistikDashboard(user.cabang_id).catch(() => ({
          omzetHariIni: 0,
          omzetBulanIni: 0,
          labaBulanIni: 0,
          jumlahTransaksiBulanIni: 0,
        })),
        getStokHampirHabis(user.cabang_id).catch(() => []),
      ])

      setStats({
        totalDokter: dokterList.length,
        totalPerawat: perawatList.length,
        dokterAktif: dokterList.filter((d) => d.status_aktif).length,
        perawatAktif: perawatList.filter((p) => p.status_aktif).length,
        omzetHariIni: statistik.omzetHariIni || 0,
        omzetBulanIni: statistik.omzetBulanIni || 0,
        labaBulanIni: statistik.labaBulanIni || 0,
        jumlahTransaksiBulanIni: statistik.jumlahTransaksiBulanIni || 0,
        stokHampirHabis: stokHabis.length || 0,
      })
    } catch (error) {
      console.error('Error loading stats:', error)
      setStats({
        totalDokter: 0,
        totalPerawat: 0,
        dokterAktif: 0,
        perawatAktif: 0,
        omzetHariIni: 0,
        omzetBulanIni: 0,
        labaBulanIni: 0,
        jumlahTransaksiBulanIni: 0,
        stokHampirHabis: 0,
      })
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || (user && loading && isOwner(user))) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Memuat dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const isOwnerUser = isOwner(user)

  // Icon components (using SVG for better control)
  const StatCardIcon = ({ children, bgColor }: { children: React.ReactNode; bgColor: string }) => (
    <div className={`${bgColor} rounded-xl p-3 w-12 h-12 flex items-center justify-center`}>
      {children}
    </div>
  )

  const MenuCardIcon = ({ children }: { children: React.ReactNode }) => (
    <div className="text-3xl mb-3">{children}</div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Modern Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              {user.cabang?.logo_url && (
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
                  Dashboard
                </h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  {user.cabang?.nama_cabang || 'Cabang'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-900">
                  {user.nama_lengkap}
                </p>
                <p className="text-xs text-gray-500 capitalize">{user.peran}</p>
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
        {/* Stats Cards - Modern Design */}
        {isOwnerUser && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {/* Total Dokter */}
            <div className="bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <StatCardIcon bgColor="bg-blue-50">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </StatCardIcon>
              </div>
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                Total Dokter
              </h3>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                {loading ? (
                  <span className="inline-block w-8 h-8 border-2 border-gray-200 border-t-primary-600 rounded-full animate-spin"></span>
                ) : (
                  stats.totalDokter
                )}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {loading ? '...' : `${stats.dokterAktif} aktif`}
              </p>
            </div>

            {/* Total Perawat */}
            <div className="bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <StatCardIcon bgColor="bg-purple-50">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </StatCardIcon>
              </div>
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                Total Perawat
              </h3>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                {loading ? (
                  <span className="inline-block w-8 h-8 border-2 border-gray-200 border-t-primary-600 rounded-full animate-spin"></span>
                ) : (
                  stats.totalPerawat
                )}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {loading ? '...' : `${stats.perawatAktif} aktif`}
              </p>
            </div>

            {/* Omzet Bulan Ini */}
            <div className="bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <StatCardIcon bgColor="bg-green-50">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </StatCardIcon>
              </div>
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                Omzet Bulan Ini
              </h3>
              <p className="text-2xl font-bold text-gray-900 mb-1">
                {loading ? (
                  <span className="inline-block w-8 h-8 border-2 border-gray-200 border-t-primary-600 rounded-full animate-spin"></span>
                ) : (
                  formatRupiah(stats.omzetBulanIni)
                )}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Hari ini: {loading ? '...' : formatRupiah(stats.omzetHariIni)}
              </p>
            </div>

            {/* Laba Bulan Ini */}
            <div className="bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <StatCardIcon bgColor={stats.labaBulanIni >= 0 ? 'bg-emerald-50' : 'bg-red-50'}>
                  <svg className={`w-6 h-6 ${stats.labaBulanIni >= 0 ? 'text-emerald-600' : 'text-red-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </StatCardIcon>
              </div>
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                Laba Bulan Ini
              </h3>
              <p className={`text-2xl font-bold mb-1 ${
                stats.labaBulanIni >= 0 ? 'text-emerald-600' : 'text-red-600'
              }`}>
                {loading ? (
                  <span className="inline-block w-8 h-8 border-2 border-gray-200 border-t-primary-600 rounded-full animate-spin"></span>
                ) : (
                  formatRupiah(stats.labaBulanIni)
                )}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {loading ? '...' : `${stats.jumlahTransaksiBulanIni} transaksi`}
              </p>
            </div>
          </div>
        )}

        {/* Alert Stok Hampir Habis - Modern Design */}
        {isOwnerUser && stats.stokHampirHabis > 0 && (
          <div className="mb-6 bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-amber-400 rounded-lg p-5 shadow-soft">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="bg-amber-100 rounded-full p-2">
                  <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-amber-900 mb-1">
                  Peringatan Stok
                </h3>
                <p className="text-sm text-amber-800 mb-3">
                  Ada <span className="font-bold">{stats.stokHampirHabis}</span> obat yang stoknya hampir habis dan memerlukan perhatian segera.
                </p>
                <Link
                  href="/owner/stok"
                  className="inline-flex items-center text-sm font-medium text-amber-700 hover:text-amber-900 transition-colors duration-200"
                >
                  Lihat detail
                  <svg className="ml-1.5 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Menu - Modern Card Design */}
        {isOwnerUser && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Menu Utama</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <Link
                href="/owner/dokter"
                className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-primary-200 transition-all duration-300 hover:-translate-y-1"
              >
                <MenuCardIcon>
                  <svg className="w-8 h-8 text-blue-600 group-hover:text-blue-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </MenuCardIcon>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                  Master Dokter
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Kelola data dokter dan atur fee persentase
                </p>
              </Link>

              <Link
                href="/owner/perawat"
                className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-purple-200 transition-all duration-300 hover:-translate-y-1"
              >
                <MenuCardIcon>
                  <svg className="w-8 h-8 text-purple-600 group-hover:text-purple-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </MenuCardIcon>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">
                  Master Perawat
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Kelola data perawat dan atur jasa nominal
                </p>
              </Link>

              <Link
                href="/owner/rekap"
                className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-accent-200 transition-all duration-300 hover:-translate-y-1"
              >
                <MenuCardIcon>
                  <svg className="w-8 h-8 text-accent-600 group-hover:text-accent-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </MenuCardIcon>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-accent-600 transition-colors">
                  Rekap Fee & Jasa
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Lihat rekap fee dokter dan jasa perawat
                </p>
              </Link>

              <Link
                href="/owner/layanan"
                className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-blue-200 transition-all duration-300 hover:-translate-y-1"
              >
                <MenuCardIcon>
                  <svg className="w-8 h-8 text-blue-600 group-hover:text-blue-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </MenuCardIcon>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  Master Layanan
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Kelola layanan/tindakan medis
                </p>
              </Link>

              <Link
                href="/owner/obat"
                className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-green-200 transition-all duration-300 hover:-translate-y-1"
              >
                <MenuCardIcon>
                  <svg className="w-8 h-8 text-green-600 group-hover:text-green-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </MenuCardIcon>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-green-600 transition-colors">
                  Master Obat
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Kelola master data obat
                </p>
              </Link>

              <Link
                href="/owner/laporan"
                className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-indigo-200 transition-all duration-300 hover:-translate-y-1"
              >
                <MenuCardIcon>
                  <svg className="w-8 h-8 text-indigo-600 group-hover:text-indigo-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </MenuCardIcon>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
                  Laporan Laba Rugi
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Laporan keuangan per periode
                </p>
              </Link>

              <Link
                href="/owner/laporan-transaksi"
                className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-teal-200 transition-all duration-300 hover:-translate-y-1"
              >
                <MenuCardIcon>
                  <svg className="w-8 h-8 text-teal-600 group-hover:text-teal-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </MenuCardIcon>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-teal-600 transition-colors">
                  Laporan Transaksi
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Laporan transaksi dengan filter
                </p>
              </Link>

              <Link
                href="/owner/stok"
                className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-amber-200 transition-all duration-300 hover:-translate-y-1"
              >
                <MenuCardIcon>
                  <svg className="w-8 h-8 text-amber-600 group-hover:text-amber-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </MenuCardIcon>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-amber-600 transition-colors">
                  Kelola Stok
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Lihat dan kelola stok obat
                </p>
              </Link>
            </div>
          </div>
        )}

        {/* Admin Gudang Menu */}
        {user.peran === PERAN.GUDANG && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Menu Utama</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Link
                href="/gudang/stok"
                className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-primary-200 transition-all duration-300 hover:-translate-y-1"
              >
                <MenuCardIcon>
                  <svg className="w-8 h-8 text-primary-600 group-hover:text-primary-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </MenuCardIcon>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                  Kelola Stok
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Input stok masuk dan kelola stok minimum
                </p>
              </Link>

              <Link
                href="/gudang/po"
                className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-primary-200 transition-all duration-300 hover:-translate-y-1"
              >
                <MenuCardIcon>
                  <svg className="w-8 h-8 text-primary-600 group-hover:text-primary-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </MenuCardIcon>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                  Purchase Order
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Buat dan kelola Purchase Order
                </p>
              </Link>
            </div>
          </div>
        )}

        {/* Kasir Menu */}
        {user.peran === PERAN.KASIR && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Menu Utama</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Link
                href="/kasir/transaksi"
                className="group bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg hover:border-primary-200 transition-all duration-300 hover:-translate-y-1"
              >
                <MenuCardIcon>
                  <svg className="w-8 h-8 text-primary-600 group-hover:text-primary-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </MenuCardIcon>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                  Transaksi Baru
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Buat transaksi penjualan baru
                </p>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default withAuth(DashboardPage, {
  allowedRoles: [PERAN.OWNER],
})
