/**
 * Master Layanan
 * Halaman untuk kelola data layanan/tindakan medis
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN, KATEGORI_LAYANAN } from '@/utils/constants'
import {
  getLayananByCabang,
  createLayanan,
  updateLayanan,
  toggleStatusLayanan,
  type CreateLayananData,
} from '@/layanan/layananService'
import type { Layanan } from '@/supabase/types'
import { formatRupiah } from '@/utils/formatRupiah'

function LayananPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [layananList, setLayananList] = useState<Layanan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingLayanan, setEditingLayanan] = useState<Layanan | null>(null)
  const [formData, setFormData] = useState<CreateLayananData>({
    kode_layanan: '',
    nama_layanan: '',
    harga: 0,
    kategori: '',
    status_aktif: true,
  })

  useEffect(() => {
    if (user?.cabang_id) {
      loadLayanan()
    }
  }, [user])

  const loadLayanan = async () => {
    if (!user?.cabang_id) return

    try {
      setLoading(true)
      const data = await getLayananByCabang(user.cabang_id)
      setLayananList(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.cabang_id) return

    setError('')

    try {
      if (editingLayanan) {
        await updateLayanan(editingLayanan.id, formData)
      } else {
        await createLayanan(user.cabang_id, formData)
      }
      await loadLayanan()
      setShowModal(false)
      resetForm()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleEdit = (layanan: Layanan) => {
    setEditingLayanan(layanan)
    setFormData({
      kode_layanan: layanan.kode_layanan || '',
      nama_layanan: layanan.nama_layanan,
      harga: Number(layanan.harga),
      kategori: layanan.kategori || '',
      status_aktif: layanan.status_aktif,
    })
    setShowModal(true)
  }

  const handleToggleStatus = async (layanan: Layanan) => {
    if (!confirm(`Yakin ingin ${layanan.status_aktif ? 'menonaktifkan' : 'mengaktifkan'} layanan ini?`)) {
      return
    }

    try {
      await toggleStatusLayanan(layanan.id, !layanan.status_aktif)
      await loadLayanan()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const resetForm = () => {
    setEditingLayanan(null)
    setFormData({
      kode_layanan: '',
      nama_layanan: '',
      harga: 0,
      kategori: '',
      status_aktif: true,
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-colors duration-200"
              title="Kembali ke Dashboard"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Master Layanan</h1>
              <p className="text-sm text-gray-600 mt-1">
                Kelola layanan/tindakan medis
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              resetForm()
              setShowModal(true)
            }}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            + Tambah Layanan
          </button>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {loading ? (
            <div className="px-6 py-8 text-center text-gray-500">
              Memuat data...
            </div>
          ) : layananList.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              Belum ada data layanan
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kode
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nama Layanan
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kategori
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Harga
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {layananList.map((layanan) => (
                    <tr key={layanan.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {layanan.kode_layanan || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {layanan.nama_layanan}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {layanan.kategori || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatRupiah(Number(layanan.harga))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            layanan.status_aktif
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {layanan.status_aktif ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleEdit(layanan)}
                          className="text-blue-600 hover:text-blue-900 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleToggleStatus(layanan)}
                          className={`${
                            layanan.status_aktif
                              ? 'text-red-600 hover:text-red-900'
                              : 'text-green-600 hover:text-green-900'
                          }`}
                        >
                          {layanan.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingLayanan ? 'Edit Layanan' : 'Tambah Layanan Baru'}
              </h3>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Kode Layanan
                  </label>
                  <input
                    type="text"
                    value={formData.kode_layanan}
                    onChange={(e) =>
                      setFormData({ ...formData, kode_layanan: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Nama Layanan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nama_layanan}
                    onChange={(e) =>
                      setFormData({ ...formData, nama_layanan: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Kategori
                  </label>
                  <select
                    value={formData.kategori}
                    onChange={(e) =>
                      setFormData({ ...formData, kategori: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Pilih Kategori</option>
                    {KATEGORI_LAYANAN.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Harga (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1000"
                    value={formData.harga}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        harga: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.status_aktif}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          status_aktif: e.target.checked,
                        })
                      }
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">
                      Status Aktif
                    </span>
                  </label>
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      resetForm()
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                  >
                    {editingLayanan ? 'Update' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default withAuth(LayananPage, {
  allowedRoles: [PERAN.OWNER],
})
