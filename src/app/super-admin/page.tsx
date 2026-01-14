/**
 * Super Admin Dashboard
 * Halaman utama untuk Super Admin dengan desain modern dan profesional
 */

'use client'

import React, { useState, useEffect } from 'react'
import { useAuth } from '@/auth/useAuth'
import { isSuperAdmin } from '@/auth/roleService'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'
import { getAllCabang, deleteCabang, type Cabang } from '@/cabang/cabangService'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

function SuperAdminPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [cabangList, setCabangList] = useState<Cabang[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [cabangToDelete, setCabangToDelete] = useState<Cabang | null>(null)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    loadCabang()
  }, [])

  const loadCabang = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getAllCabang()
      setCabangList(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteClick = (cabang: Cabang) => {
    setCabangToDelete(cabang)
    setDeleteError('')
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (!cabangToDelete) return

    try {
      setDeletingId(cabangToDelete.id)
      setDeleteError('')
      await deleteCabang(cabangToDelete.id)
      // Reload list setelah delete
      await loadCabang()
      setShowDeleteModal(false)
      setCabangToDelete(null)
      setDeleteError('')
    } catch (err: any) {
      setDeleteError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  const handleDeleteCancel = () => {
    setShowDeleteModal(false)
    setCabangToDelete(null)
    setDeleteError('')
  }

  const StatCardIcon = ({ children, bgColor }: { children: React.ReactNode; bgColor: string }) => (
    <div className={`${bgColor} rounded-xl p-3 w-12 h-12 flex items-center justify-center`}>
      {children}
    </div>
  )

  if (!user || !isSuperAdmin(user)) {
    return null
  }

  // Calculate stats
  const totalCabang = cabangList.length
  const cabangAktif = cabangList.filter((c) => c.status_aktif).length
  const cabangNonaktif = totalCabang - cabangAktif

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Modern Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                Super Admin Dashboard
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Kelola semua cabang klinik
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-900">
                  {user.nama_lengkap}
                </p>
                <p className="text-xs text-gray-500">Super Admin</p>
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          {/* Total Cabang */}
          <div className="bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <StatCardIcon bgColor="bg-primary-50">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </StatCardIcon>
            </div>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
              Total Cabang
            </h3>
            <p className="text-3xl font-bold text-gray-900">
              {totalCabang}
            </p>
          </div>

          {/* Cabang Aktif */}
          <div className="bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <StatCardIcon bgColor="bg-emerald-50">
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </StatCardIcon>
            </div>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
              Cabang Aktif
            </h3>
            <p className="text-3xl font-bold text-emerald-600">
              {cabangAktif}
            </p>
          </div>

          {/* Cabang Nonaktif */}
          <div className="bg-white rounded-xl shadow-soft border border-gray-100 p-6 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <StatCardIcon bgColor="bg-red-50">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </StatCardIcon>
            </div>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
              Cabang Nonaktif
            </h3>
            <p className="text-3xl font-bold text-red-600">
              {cabangNonaktif}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mb-6">
          <Link
            href="/super-admin/cabang/tambah"
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Tambah Cabang Baru
          </Link>
        </div>

        {/* Cabang List - Modern Table Design */}
        <div className="bg-white shadow-soft rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900">Daftar Cabang</h2>
          </div>

          {loading ? (
            <div className="px-6 py-12 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-primary-600"></div>
              <p className="mt-4 text-gray-500 font-medium">Memuat data...</p>
            </div>
          ) : error ? (
            <div className="px-6 py-8 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mb-3">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <p className="text-red-600 font-medium">{error}</p>
            </div>
          ) : cabangList.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-3">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <p className="text-gray-500 font-medium">Belum ada cabang</p>
              <Link
                href="/super-admin/cabang/tambah"
                className="mt-4 inline-block text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Tambah cabang pertama →
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Logo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Nama Cabang
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Alamat
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Telepon
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {cabangList.map((cabang) => (
                    <tr key={cabang.id} className="hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {cabang.logo_url ? (
                          <div className="h-12 w-12 rounded-lg overflow-hidden bg-white border border-gray-200 shadow-sm flex items-center justify-center">
                            <img
                              src={cabang.logo_url}
                              alt={cabang.nama_cabang}
                              className="h-full w-full object-contain p-1"
                            />
                          </div>
                        ) : (
                          <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200">
                            <span className="text-gray-400 text-xs font-medium">No Logo</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">
                          {cabang.nama_cabang}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 max-w-xs truncate">
                          {cabang.alamat || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">
                          {cabang.telepon || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                            cabang.status_aktif
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {cabang.status_aktif ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-4">
                          <Link
                            href={`/super-admin/cabang/${cabang.id}`}
                            className="text-primary-600 hover:text-primary-700 font-semibold transition-colors duration-200"
                          >
                            Edit
                          </Link>
                          {!cabang.status_aktif && (
                            <button
                              onClick={() => handleDeleteClick(cabang)}
                              disabled={deletingId === cabang.id}
                              className="text-red-600 hover:text-red-700 font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                            >
                              {deletingId === cabang.id ? (
                                <>
                                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                  Menghapus...
                                </>
                              ) : (
                                <>
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                  Hapus
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && cabangToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-soft-lg max-w-md w-full p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">Konfirmasi Hapus Cabang</h3>
                <p className="text-sm text-gray-500 mt-1">Tindakan ini tidak dapat dibatalkan</p>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-sm text-gray-700 mb-2">
                Apakah Anda yakin ingin menghapus cabang:
              </p>
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <p className="font-semibold text-gray-900">{cabangToDelete.nama_cabang}</p>
                {cabangToDelete.alamat && (
                  <p className="text-sm text-gray-600 mt-1">{cabangToDelete.alamat}</p>
                )}
              </div>
              <p className="text-xs text-red-600 mt-3 font-medium">
                ⚠️ Semua data terkait cabang ini akan terpengaruh
              </p>
              
              {deleteError && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-800 font-medium">{deleteError}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleDeleteCancel}
                disabled={deletingId !== null}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Batal
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deletingId !== null}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {deletingId === cabangToDelete.id ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Menghapus...
                  </>
                ) : (
                  'Hapus Cabang'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default withAuth(SuperAdminPage, {
  allowedRoles: [PERAN.SUPER_ADMIN],
})
