'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'
import { getStokByCabang, inputStokMasuk, setStokMinimum } from '@/stok/stokService'

function StokPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [stokList, setStokList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedStok, setSelectedStok] = useState<any>(null)
  const [formData, setFormData] = useState({
    stok_masuk: 0,
    stok_minimum: 0,
  })

  useEffect(() => {
    const loadStok = async () => {
      if (!user?.cabang_id) return

      try {
        setLoading(true)
        const data = await getStokByCabang(user.cabang_id)
        setStokList(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadStok()
  }, [user?.cabang_id])

  const handleInputStok = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.cabang_id || !selectedStok) return

    setError('')

    try {
      if (formData.stok_masuk > 0) {
        await inputStokMasuk(user.cabang_id, selectedStok.obat_id, formData.stok_masuk)
      }
      if (formData.stok_minimum >= 0) {
        await setStokMinimum(user.cabang_id, selectedStok.obat_id, formData.stok_minimum)
      }
      // Reload stok setelah update
      if (user?.cabang_id) {
        const data = await getStokByCabang(user.cabang_id)
        setStokList(data)
      }
      setShowModal(false)
      resetForm()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleEdit = (stok: any) => {
    setSelectedStok(stok)
    setFormData({
      stok_masuk: 0,
      stok_minimum: stok.stok_minimum || 0,
    })
    setShowModal(true)
  }

  const resetForm = () => {
    setSelectedStok(null)
    setFormData({
      stok_masuk: 0,
      stok_minimum: 0,
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center gap-4">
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
            <h1 className="text-2xl font-bold text-gray-900">Kelola Stok Obat</h1>
            <p className="text-sm text-gray-600 mt-1">Lihat dan kelola stok obat</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="bg-white shadow rounded-lg overflow-hidden">
          {loading ? (
            <div className="px-6 py-8 text-center text-gray-500">Memuat data...</div>
          ) : stokList.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">Belum ada data stok</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nama Obat
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Satuan
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stok Awal
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stok Masuk
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stok Keluar
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stok Akhir
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stok Minimum
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stokList.map((stok) => {
                    const obat = stok.obat
                    const isLowStock = stok.stok_akhir <= stok.stok_minimum && stok.stok_minimum > 0
                    return (
                      <tr key={stok.id} className={isLowStock ? 'bg-red-50' : ''}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {obat?.nama_obat || '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{obat?.satuan || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{stok.stok_awal}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-green-600">{stok.stok_masuk}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-red-600">{stok.stok_keluar}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div
                            className={`text-sm font-medium ${
                              isLowStock ? 'text-red-600' : 'text-gray-900'
                            }`}
                          >
                            {stok.stok_akhir}
                            {isLowStock && (
                              <span className="ml-2 text-xs text-red-600">⚠️ Hampir Habis</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{stok.stok_minimum}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleEdit(stok)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Kelola
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && selectedStok && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Kelola Stok: {selectedStok.obat?.nama_obat}
              </h3>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                  {error}
                </div>
              )}

              <div className="mb-4 p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-600">
                  Stok Akhir: <span className="font-bold">{selectedStok.stok_akhir}</span>{' '}
                  {selectedStok.obat?.satuan}
                </p>
              </div>

              <form onSubmit={handleInputStok} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Input Stok Masuk
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stok_masuk}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        stok_masuk: parseInt(e.target.value) || 0,
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0"
                  />
                  <p className="mt-1 text-xs text-gray-500">Kosongkan jika tidak ada stok masuk</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Stok Minimum</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.stok_minimum}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        stok_minimum: parseInt(e.target.value) || 0,
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Alert akan muncul jika stok &lt;= stok minimum
                  </p>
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
                    Simpan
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

export default withAuth(StokPage, {
  allowedRoles: [PERAN.OWNER, PERAN.GUDANG],
})
