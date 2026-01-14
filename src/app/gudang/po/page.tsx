/**
 * Purchase Order
 * Halaman untuk membuat dan mengelola PO
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN, STATUS_PO } from '@/utils/constants'
import { getPOByCabang, createPO, updateStatusPO, terimaPO, type CreatePOData } from '@/po/poService'
import { getObatByCabang } from '@/obat/obatService'
import { formatRupiah } from '@/utils/formatRupiah'

function POPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [poList, setPoList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [obatList, setObatList] = useState<any[]>([])
  const [formData, setFormData] = useState<CreatePOData>({
    supplier: '',
    tanggal_po: new Date().toISOString().split('T')[0],
    status_po: STATUS_PO.DRAFT,
    dibuat_oleh: user?.id || '',
    items: [],
  })
  const [currentItem, setCurrentItem] = useState({
    obat_id: '',
    jumlah: 1,
    harga_satuan: 0,
  })

  useEffect(() => {
    if (user?.cabang_id) {
      loadPO()
      loadObat()
    }
  }, [user])

  const loadPO = async () => {
    if (!user?.cabang_id) return

    try {
      setLoading(true)
      const data = await getPOByCabang(user.cabang_id)
      setPoList(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const loadObat = async () => {
    if (!user?.cabang_id) return

    try {
      const data = await getObatByCabang(user.cabang_id)
      setObatList(data)
    } catch (err: any) {
      console.error('Error loading obat:', err)
    }
  }

  const handleAddItem = () => {
    if (!currentItem.obat_id || currentItem.jumlah <= 0 || currentItem.harga_satuan <= 0) {
      alert('Lengkapi data item terlebih dahulu')
      return
    }

    setFormData({
      ...formData,
      items: [...formData.items, { ...currentItem }],
    })
    setCurrentItem({
      obat_id: '',
      jumlah: 1,
      harga_satuan: 0,
    })
  }

  const handleRemoveItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.cabang_id || !user?.id) return

    if (formData.items.length === 0) {
      setError('Minimal harus ada 1 item')
      return
    }

    setError('')

    try {
      await createPO(user.cabang_id, {
        ...formData,
        dibuat_oleh: user.id,
      })
      await loadPO()
      setShowModal(false)
      resetForm()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleTerimaPO = async (poId: string) => {
    if (!user?.cabang_id) return
    if (!confirm('Yakin ingin menerima PO ini? Stok akan otomatis terupdate.')) return

    try {
      await terimaPO(poId, user.cabang_id)
      await loadPO()
      alert('PO berhasil diterima dan stok telah diupdate')
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleUpdateStatus = async (poId: string, status: string) => {
    try {
      await updateStatusPO(poId, status)
      await loadPO()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const resetForm = () => {
    setFormData({
      supplier: '',
      tanggal_po: new Date().toISOString().split('T')[0],
      status_po: STATUS_PO.DRAFT,
      dibuat_oleh: user?.id || '',
      items: [],
    })
    setCurrentItem({
      obat_id: '',
      jumlah: 1,
      harga_satuan: 0,
    })
  }

  const totalHarga = formData.items.reduce(
    (sum, item) => sum + item.jumlah * item.harga_satuan,
    0
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/gudang')}
              className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-colors duration-200"
              title="Kembali ke Dashboard"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Purchase Order</h1>
              <p className="text-sm text-gray-600 mt-1">
                Buat dan kelola Purchase Order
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
            + Buat PO Baru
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
          ) : poList.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              Belum ada PO
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nomor PO
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Supplier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Harga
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
                  {poList.map((po) => (
                    <tr key={po.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {po.nomor_po}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {po.supplier || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {new Date(po.tanggal_po).toLocaleDateString('id-ID')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatRupiah(Number(po.total_harga))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            po.status_po === STATUS_PO.DITERIMA
                              ? 'bg-green-100 text-green-800'
                              : po.status_po === STATUS_PO.DIKIRIM
                              ? 'bg-blue-100 text-blue-800'
                              : po.status_po === STATUS_PO.DITOLAK
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {po.status_po}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {po.status_po === STATUS_PO.DIKIRIM && (
                          <button
                            onClick={() => handleTerimaPO(po.id)}
                            className="text-green-600 hover:text-green-900 mr-4"
                          >
                            Terima
                          </button>
                        )}
                        {po.status_po === STATUS_PO.DRAFT && (
                          <button
                            onClick={() => handleUpdateStatus(po.id, STATUS_PO.DIKIRIM)}
                            className="text-blue-600 hover:text-blue-900 mr-4"
                          >
                            Kirim
                          </button>
                        )}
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
          <div className="relative top-10 mx-auto p-5 border w-full max-w-3xl shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Buat Purchase Order Baru
              </h3>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Supplier
                    </label>
                    <input
                      type="text"
                      value={formData.supplier}
                      onChange={(e) =>
                        setFormData({ ...formData, supplier: e.target.value })
                      }
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Tanggal PO
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.tanggal_po}
                      onChange={(e) =>
                        setFormData({ ...formData, tanggal_po: e.target.value })
                      }
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Add Item */}
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">
                    Tambah Item
                  </h4>
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Obat
                      </label>
                      <select
                        value={currentItem.obat_id}
                        onChange={(e) =>
                          setCurrentItem({ ...currentItem, obat_id: e.target.value })
                        }
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Pilih Obat</option>
                        {obatList.map((obat) => (
                          <option key={obat.id} value={obat.id}>
                            {obat.nama_obat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Jumlah
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={currentItem.jumlah}
                        onChange={(e) =>
                          setCurrentItem({
                            ...currentItem,
                            jumlah: parseInt(e.target.value) || 1,
                          })
                        }
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Harga Satuan
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={currentItem.harga_satuan}
                        onChange={(e) =>
                          setCurrentItem({
                            ...currentItem,
                            harga_satuan: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={handleAddItem}
                        className="w-full px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
                      >
                        Tambah
                      </button>
                    </div>
                  </div>
                </div>

                {/* Items List */}
                {formData.items.length > 0 && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">
                      Daftar Item ({formData.items.length})
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                              Obat
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                              Jumlah
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                              Harga Satuan
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                              Subtotal
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {formData.items.map((item, index) => {
                            const obat = obatList.find((o) => o.id === item.obat_id)
                            return (
                              <tr key={index}>
                                <td className="px-4 py-2 text-sm">
                                  {obat?.nama_obat || '-'}
                                </td>
                                <td className="px-4 py-2 text-sm">{item.jumlah}</td>
                                <td className="px-4 py-2 text-sm">
                                  {formatRupiah(item.harga_satuan)}
                                </td>
                                <td className="px-4 py-2 text-sm font-medium">
                                  {formatRupiah(item.jumlah * item.harga_satuan)}
                                </td>
                                <td className="px-4 py-2 text-sm">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveItem(index)}
                                    className="text-red-600 hover:text-red-900"
                                  >
                                    Hapus
                                  </button>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                        <tfoot>
                          <tr>
                            <td colSpan={3} className="px-4 py-2 text-right font-medium">
                              Total:
                            </td>
                            <td className="px-4 py-2 text-sm font-bold">
                              {formatRupiah(totalHarga)}
                            </td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-4 pt-4 border-t">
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
                    Simpan PO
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

export default withAuth(POPage, {
  allowedRoles: [PERAN.GUDANG],
})
