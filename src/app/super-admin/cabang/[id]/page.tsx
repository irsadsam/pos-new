/**
 * Edit Cabang & Upload Logo
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { getCabangById, updateCabang, uploadLogoCabang, deleteLogoCabang, toggleStatusCabang } from '@/cabang/cabangService'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'
import type { Cabang } from '@/supabase/types'

function EditCabangPage() {
  const router = useRouter()
  const params = useParams()
  const cabangId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [cabang, setCabang] = useState<Cabang | null>(null)
  const [formData, setFormData] = useState({
    nama_cabang: '',
    alamat: '',
    telepon: '',
    email: '',
  })

  useEffect(() => {
    loadCabang()
  }, [cabangId])

  const loadCabang = async () => {
    try {
      setLoading(true)
      const data = await getCabangById(cabangId)
      setCabang(data)
      setFormData({
        nama_cabang: data.nama_cabang,
        alamat: data.alamat || '',
        telepon: data.telepon || '',
        email: data.email || '',
      })
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      await updateCabang(cabangId, formData)
      await loadCabang()
      alert('Data cabang berhasil diupdate')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran file maksimal 5MB')
      return
    }

    try {
      setError('')
      setUploading(true)
      const logoUrl = await uploadLogoCabang(cabangId, file)
      await loadCabang()
      alert('Logo berhasil diupload')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setUploading(false)
      e.target.value = '' // Reset input
    }
  }

  const handleDeleteLogo = async () => {
    if (!confirm('Yakin ingin menghapus logo?')) return

    try {
      setError('')
      await deleteLogoCabang(cabangId)
      await loadCabang()
      alert('Logo berhasil dihapus')
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleToggleStatus = async () => {
    if (!cabang) return

    const newStatus = !cabang.status_aktif
    const confirmMessage = newStatus
      ? 'Yakin ingin mengaktifkan cabang ini?'
      : 'Yakin ingin menonaktifkan cabang ini?'

    if (!confirm(confirmMessage)) return

    try {
      setError('')
      await toggleStatusCabang(cabangId, newStatus)
      await loadCabang()
      alert(`Cabang berhasil ${newStatus ? 'diaktifkan' : 'dinonaktifkan'}`)
    } catch (err: any) {
      setError(err.message)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat...</p>
        </div>
      </div>
    )
  }

  if (!cabang) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-red-600">Cabang tidak ditemukan</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={() => router.push('/super-admin')}
            className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-colors duration-200"
            title="Kembali ke Dashboard"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Edit Cabang: {cabang.nama_cabang}</h1>
        </div>

        <div className="bg-white shadow rounded-lg p-6 mb-6">

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Logo Section */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Logo Cabang</h2>
            <div className="flex items-center space-x-6">
              {cabang.logo_url ? (
                <div className="flex-shrink-0">
                  <img
                    src={cabang.logo_url}
                    alt={cabang.nama_cabang}
                    className="h-32 w-32 object-contain border border-gray-200 rounded"
                  />
                </div>
              ) : (
                <div className="h-32 w-32 bg-gray-100 border border-gray-200 rounded flex items-center justify-center">
                  <span className="text-gray-400 text-sm">No Logo</span>
                </div>
              )}
              <div className="flex-1">
                <label className="block">
                  <span className="sr-only">Pilih logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
                  />
                </label>
                <p className="mt-2 text-xs text-gray-500">
                  Format: JPG, PNG, GIF. Maksimal 5MB
                </p>
                {cabang.logo_url && (
                  <button
                    onClick={handleDeleteLogo}
                    className="mt-2 text-sm text-red-600 hover:text-red-700"
                  >
                    Hapus Logo
                  </button>
                )}
                {uploading && (
                  <p className="mt-2 text-sm text-blue-600">Mengupload...</p>
                )}
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Nama Cabang <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.nama_cabang}
                onChange={(e) =>
                  setFormData({ ...formData, nama_cabang: e.target.value })
                }
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Alamat
              </label>
              <textarea
                value={formData.alamat}
                onChange={(e) =>
                  setFormData({ ...formData, alamat: e.target.value })
                }
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Telepon
                </label>
                <input
                  type="text"
                  value={formData.telepon}
                  onChange={(e) =>
                    setFormData({ ...formData, telepon: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={cabang.status_aktif}
                    onChange={handleToggleStatus}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Status Aktif
                  </span>
                </label>
              </div>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default withAuth(EditCabangPage, {
  allowedRoles: [PERAN.SUPER_ADMIN],
})
