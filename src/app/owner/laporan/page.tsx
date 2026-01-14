/**
 * Laporan Laba Rugi
 * Halaman untuk melihat laporan laba rugi
 */

'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'
import { getLabaRugiBulanan, getLabaRugiPerBulan, getStatistikDashboard } from '@/laporan/labaRugiService'
import { formatRupiah } from '@/utils/formatRupiah'

function LaporanPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tahun, setTahun] = useState(new Date().getFullYear())
  const [bulan, setBulan] = useState<number | undefined>(new Date().getMonth() + 1)
  const [labaRugi, setLabaRugi] = useState<any>(null)
  const [labaRugiPerBulan, setLabaRugiPerBulan] = useState<any[]>([])
  const [viewMode, setViewMode] = useState<'bulan' | 'tahun'>('bulan')

  useEffect(() => {
    if (user?.cabang_id) {
      loadLaporan()
    }
  }, [user, tahun, bulan, viewMode])

  const loadLaporan = async () => {
    if (!user?.cabang_id) return

    try {
      setLoading(true)
      if (viewMode === 'bulan' && bulan) {
        const data = await getLabaRugiBulanan(user.cabang_id, tahun, bulan)
        setLabaRugi(data)
      } else {
        const data = await getLabaRugiPerBulan(user.cabang_id, tahun)
        setLabaRugiPerBulan(data)
        // Hitung total tahunan
        const total = data.reduce(
          (acc, item) => ({
            omzet: acc.omzet + item.omzet,
            total_fee_dokter: acc.total_fee_dokter + item.total_fee_dokter,
            total_jasa_perawat: acc.total_jasa_perawat + item.total_jasa_perawat,
            total_hpp_obat: acc.total_hpp_obat + item.total_hpp_obat,
            laba_kotor: acc.laba_kotor + item.laba_kotor,
            jumlah_transaksi: acc.jumlah_transaksi + item.jumlah_transaksi,
          }),
          {
            omzet: 0,
            total_fee_dokter: 0,
            total_jasa_perawat: 0,
            total_hpp_obat: 0,
            laba_kotor: 0,
            jumlah_transaksi: 0,
          }
        )
        setLabaRugi({
          ...total,
          periode: `Tahun ${tahun}`,
        })
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const getNamaBulan = (bulan: number) => {
    const namaBulan = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ]
    return namaBulan[bulan - 1] || ''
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
            <h1 className="text-2xl font-bold text-gray-900">Laporan Laba Rugi</h1>
            <p className="text-sm text-gray-600 mt-1">
              Laporan keuangan per periode
            </p>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tampilan
              </label>
              <select
                value={viewMode}
                onChange={(e) => {
                  setViewMode(e.target.value as 'bulan' | 'tahun')
                  if (e.target.value === 'tahun') {
                    setBulan(undefined)
                  } else {
                    setBulan(new Date().getMonth() + 1)
                  }
                }}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="bulan">Per Bulan</option>
                <option value="tahun">Per Tahun</option>
              </select>
            </div>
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
            {viewMode === 'bulan' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bulan
                </label>
                <select
                  value={bulan || ''}
                  onChange={(e) =>
                    setBulan(e.target.value ? parseInt(e.target.value) : undefined)
                  }
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((b) => (
                    <option key={b} value={b}>
                      {getNamaBulan(b)}
                    </option>
                  ))}
                </select>
              </div>
            )}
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

        {/* Laporan */}
        {loading ? (
          <div className="bg-white shadow rounded-lg p-8 text-center text-gray-500">
            Memuat data...
          </div>
        ) : labaRugi ? (
          <div className="space-y-6">
            {/* Summary Card */}
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                {labaRugi.periode}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-gray-500">Omzet</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {formatRupiah(labaRugi.omzet)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Laba Kotor</p>
                  <p className={`text-2xl font-bold mt-1 ${
                    labaRugi.laba_kotor >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatRupiah(labaRugi.laba_kotor)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Jumlah Transaksi</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {labaRugi.jumlah_transaksi}
                  </p>
                </div>
              </div>
            </div>

            {/* Detail */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Rincian
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Omzet</span>
                  <span className="font-medium">{formatRupiah(labaRugi.omzet)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Fee Dokter</span>
                  <span className="font-medium text-red-600">
                    - {formatRupiah(labaRugi.total_fee_dokter)}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Jasa Perawat</span>
                  <span className="font-medium text-red-600">
                    - {formatRupiah(labaRugi.total_jasa_perawat)}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">HPP Obat</span>
                  <span className="font-medium text-red-600">
                    - {formatRupiah(labaRugi.total_hpp_obat)}
                  </span>
                </div>
                <div className="flex justify-between py-3 border-t-2 border-gray-300">
                  <span className="text-lg font-medium text-gray-900">Laba Kotor</span>
                  <span className={`text-lg font-bold ${
                    labaRugi.laba_kotor >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatRupiah(labaRugi.laba_kotor)}
                  </span>
                </div>
              </div>
            </div>

            {/* Grafik Per Bulan (jika view tahun) */}
            {viewMode === 'tahun' && labaRugiPerBulan.length > 0 && (
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Grafik Per Bulan
                </h3>
                <div className="space-y-4">
                  {labaRugiPerBulan.map((item, index) => {
                    const maxOmzet = Math.max(...labaRugiPerBulan.map((i) => i.omzet))
                    const barWidth = maxOmzet > 0 ? (item.omzet / maxOmzet) * 100 : 0
                    return (
                      <div key={index}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{item.periode}</span>
                          <span className="font-medium">{formatRupiah(item.omzet)}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-4">
                          <div
                            className="bg-blue-600 h-4 rounded-full"
                            style={{ width: `${barWidth}%` }}
                          ></div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg p-8 text-center text-gray-500">
            Tidak ada data untuk periode ini
          </div>
        )}
      </div>
    </div>
  )
}

export default withAuth(LaporanPage, {
  allowedRoles: [PERAN.OWNER],
})
