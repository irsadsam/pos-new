/**
 * Laporan Transaksi
 * Halaman untuk melihat laporan transaksi dengan filter
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'
import {
  getLaporanTransaksi,
  getSummaryLaporanTransaksi,
  type LaporanTransaksiFilter,
} from '@/laporan/transaksiService'
import { formatRupiah } from '@/utils/formatRupiah'
import Link from 'next/link'

function LaporanTransaksiPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [transaksiList, setTransaksiList] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [filter, setFilter] = useState<LaporanTransaksiFilter>({
    tanggalAwal: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0],
    tanggalAkhir: new Date().toISOString().split('T')[0],
    statusTransaksi: 'selesai',
  })

  useEffect(() => {
    if (user?.cabang_id) {
      loadLaporan()
    }
  }, [user])

  const loadLaporan = async () => {
    if (!user?.cabang_id) return

    try {
      setLoading(true)
      const [data, summaryData] = await Promise.all([
        getLaporanTransaksi(user.cabang_id, filter),
        getSummaryLaporanTransaksi(user.cabang_id, filter),
      ])
      setTransaksiList(data)
      setSummary(summaryData)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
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
            <h1 className="text-2xl font-bold text-gray-900">Laporan Transaksi</h1>
            <p className="text-sm text-gray-600 mt-1">
              Laporan transaksi dengan filter periode
            </p>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tanggal Awal
              </label>
              <input
                type="date"
                value={filter.tanggalAwal || ''}
                onChange={(e) =>
                  setFilter({ ...filter, tanggalAwal: e.target.value })
                }
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tanggal Akhir
              </label>
              <input
                type="date"
                value={filter.tanggalAkhir || ''}
                onChange={(e) =>
                  setFilter({ ...filter, tanggalAkhir: e.target.value })
                }
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filter.statusTransaksi || ''}
                onChange={(e) =>
                  setFilter({ ...filter, statusTransaksi: e.target.value || undefined })
                }
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Semua</option>
                <option value="selesai">Selesai</option>
                <option value="dibatalkan">Dibatalkan</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={loadLaporan}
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

        {/* Summary */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500">Jumlah Transaksi</h3>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {summary.jumlahTransaksi}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500">Total Omzet</h3>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {formatRupiah(summary.totalOmzet)}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500">Total Fee Dokter</h3>
              <p className="mt-2 text-3xl font-bold text-red-600">
                {formatRupiah(summary.totalFeeDokter)}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500">Total Laba Kotor</h3>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {formatRupiah(summary.totalLabaKotor)}
              </p>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {loading ? (
            <div className="px-6 py-8 text-center text-gray-500">
              Memuat data...
            </div>
          ) : transaksiList.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              Tidak ada data untuk periode ini
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      No. Transaksi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pasien
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Omzet
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fee Dokter
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Jasa Perawat
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Laba Kotor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {transaksiList.map((transaksi) => (
                    <tr key={transaksi.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {transaksi.nomor_transaksi}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {new Date(transaksi.tanggal_transaksi).toLocaleDateString('id-ID')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {transaksi.pasien?.nama_pasien || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatRupiah(Number(transaksi.total_transaksi))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-red-600">
                          {formatRupiah(Number(transaksi.total_fee_dokter))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-red-600">
                          {formatRupiah(Number(transaksi.total_jasa_perawat))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm font-medium ${
                          Number(transaksi.laba_kotor) >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {formatRupiah(Number(transaksi.laba_kotor))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <Link
                          href={`/kasir/transaksi/${transaksi.id}`}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Lihat
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default withAuth(LaporanTransaksiPage, {
  allowedRoles: [PERAN.OWNER],
})
