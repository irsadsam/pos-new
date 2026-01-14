/**
 * Rekap Fee Dokter & Jasa Perawat
 * Halaman untuk melihat rekap bulanan
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'
import {
  getRekapFeeDokter,
  getRekapJasaPerawat,
  getNamaBulan,
  type RekapFeeDokter,
  type RekapJasaPerawat,
} from '@/laporan/rekapService'
import { formatRupiah } from '@/utils/formatRupiah'

function RekapPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tahun, setTahun] = useState(new Date().getFullYear())
  const [bulan, setBulan] = useState<number | undefined>(new Date().getMonth() + 1)
  const [feeDokter, setFeeDokter] = useState<RekapFeeDokter[]>([])
  const [jasaPerawat, setJasaPerawat] = useState<RekapJasaPerawat[]>([])
  const [activeTab, setActiveTab] = useState<'dokter' | 'perawat'>('dokter')

  useEffect(() => {
    if (user?.cabang_id) {
      loadRekap()
    }
  }, [user, tahun, bulan])

  const loadRekap = async () => {
    if (!user?.cabang_id) return

    try {
      setLoading(true)
      const [feeData, jasaData] = await Promise.all([
        getRekapFeeDokter(user.cabang_id, tahun, bulan),
        getRekapJasaPerawat(user.cabang_id, tahun, bulan),
      ])
      setFeeDokter(feeData)
      setJasaPerawat(jasaData)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const totalFeeDokter = feeDokter.reduce((sum, item) => sum + Number(item.total_fee), 0)
  const totalJasaPerawat = jasaPerawat.reduce((sum, item) => sum + Number(item.total_jasa), 0)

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
            <h1 className="text-2xl font-bold text-gray-900">Rekap Fee & Jasa</h1>
            <p className="text-sm text-gray-600 mt-1">
              Rekap fee dokter dan jasa perawat per bulan
            </p>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tahun
              </label>
              <select
                value={tahun}
                onChange={(e) => setTahun(parseInt(e.target.value))}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(
                  (y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bulan (Opsional)
              </label>
              <select
                value={bulan || ''}
                onChange={(e) =>
                  setBulan(e.target.value ? parseInt(e.target.value) : undefined)
                }
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Semua Bulan</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((b) => (
                  <option key={b} value={b}>
                    {getNamaBulan(b)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={loadRekap}
                className="w-full px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                Filter
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white shadow rounded-lg">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex">
              <button
                onClick={() => setActiveTab('dokter')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'dokter'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Fee Dokter
              </button>
              <button
                onClick={() => setActiveTab('perawat')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'perawat'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Jasa Perawat
              </button>
            </nav>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="text-center text-gray-500 py-8">
                Memuat data...
              </div>
            ) : activeTab === 'dokter' ? (
              <div>
                <div className="mb-4 flex justify-between items-center">
                  <h2 className="text-lg font-medium text-gray-900">
                    Rekap Fee Dokter
                  </h2>
                  <div className="text-sm text-gray-600">
                    Total: <span className="font-bold text-gray-900">{formatRupiah(totalFeeDokter)}</span>
                  </div>
                </div>

                {feeDokter.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    Tidak ada data untuk periode ini
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Dokter
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Periode
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Jumlah Transaksi
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Total Fee
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {feeDokter.map((item) => (
                          <tr key={item.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {item.nama_dokter}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">
                                {getNamaBulan(item.bulan)} {item.tahun}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">
                                {item.jumlah_transaksi}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {formatRupiah(Number(item.total_fee))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="mb-4 flex justify-between items-center">
                  <h2 className="text-lg font-medium text-gray-900">
                    Rekap Jasa Perawat
                  </h2>
                  <div className="text-sm text-gray-600">
                    Total: <span className="font-bold text-gray-900">{formatRupiah(totalJasaPerawat)}</span>
                  </div>
                </div>

                {jasaPerawat.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    Tidak ada data untuk periode ini
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Perawat
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Periode
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Jumlah Transaksi
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Total Jasa
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {jasaPerawat.map((item) => (
                          <tr key={item.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {item.nama_perawat}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">
                                {getNamaBulan(item.bulan)} {item.tahun}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">
                                {item.jumlah_transaksi}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {formatRupiah(Number(item.total_jasa))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default withAuth(RekapPage, {
  allowedRoles: [PERAN.OWNER],
})
