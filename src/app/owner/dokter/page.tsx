/**
 * Master Dokter
 * Halaman untuk kelola data dokter
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'
import {
  getDokterByCabang,
  createDokter,
  updateDokter,
  toggleStatusDokter,
  type CreateDokterData,
} from '@/dokter/dokterService'
import type { Dokter } from '@/supabase/types'
import { formatRupiah } from '@/utils/formatRupiah'

function DokterPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [dokterList, setDokterList] = useState<Dokter[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingDokter, setEditingDokter] = useState<Dokter | null>(null)
  const [formData, setFormData] = useState<CreateDokterData>({
    nama_dokter: '',
    spesialisasi: '',
    no_sip: '',
    fee_persentase: 0,
    status_aktif: true,
  })

  useEffect(() => {
    if (user?.cabang_id) {
      loadDokter()
    }
  }, [user])

  const loadDokter = async () => {
    if (!user?.cabang_id) return

    try {
      setLoading(true)
      const data = await getDokterByCabang(user.cabang_id)
      setDokterList(data)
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
      if (editingDokter) {
        await updateDokter(editingDokter.id, formData)
      } else {
        await createDokter(user.cabang_id, formData)
      }
      await loadDokter()
      setShowModal(false)
      resetForm()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleEdit = (dokter: Dokter) => {
    setEditingDokter(dokter)
    setFormData({
      nama_dokter: dokter.nama_dokter,
      spesialisasi: dokter.spesialisasi || '',
      no_sip: dokter.no_sip || '',
      fee_persentase: Number(dokter.fee_persentase),
      status_aktif: dokter.status_aktif,
    })
    setShowModal(true)
  }

  const handleToggleStatus = async (dokter: Dokter) => {
    if (!confirm(`Yakin ingin ${dokter.status_aktif ? 'menonaktifkan' : 'mengaktifkan'} dokter ini?`)) {
      return
    }

    try {
      await toggleStatusDokter(dokter.id, !dokter.status_aktif)
      await loadDokter()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const resetForm = () => {
    setEditingDokter(null)
    setFormData({
      nama_dokter: '',
      spesialisasi: '',
      no_sip: '',
      fee_persentase: 0,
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
              <h1 className="text-2xl font-bold text-gray-900">Master Dokter</h1>
              <p className="text-sm text-gray-600 mt-1">
                Kelola data dokter dan atur fee persentase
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
            + Tambah Dokter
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
          ) : dokterList.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              Belum ada data dokter
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nama Dokter
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Spesialisasi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      No. SIP
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fee (%)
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
                  {dokterList.map((dokter) => (
                    <tr key={dokter.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {dokter.nama_dokter}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {dokter.spesialisasi || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {dokter.no_sip || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {Number(dokter.fee_persentase).toFixed(2)}%
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            dokter.status_aktif
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {dokter.status_aktif ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleEdit(dokter)}
                          className="text-blue-600 hover:text-blue-900 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleToggleStatus(dokter)}
                          className={`${
                            dokter.status_aktif
                              ? 'text-red-600 hover:text-red-900'
                              : 'text-green-600 hover:text-green-900'
                          }`}
                        >
                          {dokter.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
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
                {editingDokter ? 'Edit Dokter' : 'Tambah Dokter Baru'}
              </h3>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Nama Dokter <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nama_dokter}
                    onChange={(e) =>
                      setFormData({ ...formData, nama_dokter: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Spesialisasi
                  </label>
                  <input
                    type="text"
                    value={formData.spesialisasi}
                    onChange={(e) =>
                      setFormData({ ...formData, spesialisasi: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    No. SIP
                  </label>
                  <input
                    type="text"
                    value={formData.no_sip}
                    onChange={(e) =>
                      setFormData({ ...formData, no_sip: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Fee Persentase (%) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    step="0.01"
                    value={formData.fee_persentase}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fee_persentase: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Contoh: 20 untuk 20%
                  </p>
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
                    {editingDokter ? 'Update' : 'Simpan'}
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

export default withAuth(DokterPage, {
  allowedRoles: [PERAN.OWNER],
})
