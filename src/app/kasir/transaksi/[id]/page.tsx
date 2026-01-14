/**
 * Struk Transaksi
 * Halaman untuk melihat dan print struk transaksi
 */

'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'
import { getTransaksiById } from '@/transaksi/transaksiService'
import { formatRupiah } from '@/utils/formatRupiah'

function StrukPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const transaksiId = params.id as string

  const [transaksi, setTransaksi] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadTransaksi()
  }, [transaksiId])

  const loadTransaksi = async () => {
    try {
      setLoading(true)
      const data = await getTransaksiById(transaksiId)
      setTransaksi(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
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

  if (error || !transaksi) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-red-600">
          {error || 'Transaksi tidak ditemukan'}
        </div>
      </div>
    )
  }

  const cabang = transaksi.cabang
  const pasien = transaksi.pasien

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Action Buttons (hidden saat print) */}
        <div className="mb-6 flex justify-between items-center print:hidden">
          <button
            onClick={() => router.push('/kasir/transaksi')}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            ← Kembali
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            🖨️ Print Struk
          </button>
        </div>

        {/* Struk */}
        <div className="bg-white shadow rounded-lg p-8 print:shadow-none">
          {/* Header */}
          <div className="text-center mb-6 border-b pb-4">
            {cabang?.logo_url && (
              <img
                src={cabang.logo_url}
                alt={cabang.nama_cabang}
                className="h-16 mx-auto mb-4"
              />
            )}
            <h1 className="text-2xl font-bold text-gray-900">
              {cabang?.nama_cabang || 'Klinik'}
            </h1>
            {cabang?.alamat && (
              <p className="text-sm text-gray-600 mt-1">{cabang.alamat}</p>
            )}
            {cabang?.telepon && (
              <p className="text-sm text-gray-600">Telp: {cabang.telepon}</p>
            )}
          </div>

          {/* Info Transaksi */}
          <div className="mb-6 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">No. Transaksi:</span>
              <span className="font-medium">{transaksi.nomor_transaksi}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tanggal:</span>
              <span className="font-medium">
                {new Date(transaksi.tanggal_transaksi).toLocaleString('id-ID')}
              </span>
            </div>
            {pasien && (
              <div className="flex justify-between">
                <span className="text-gray-600">Pasien:</span>
                <span className="font-medium">{pasien.nama_pasien}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">Kasir:</span>
              <span className="font-medium">{transaksi.kasir?.nama_lengkap}</span>
            </div>
          </div>

          {/* Detail Layanan */}
          {transaksi.layanan_items && transaksi.layanan_items.length > 0 && (
            <div className="mb-6">
              <h2 className="font-medium text-gray-900 mb-3">Layanan</h2>
              <div className="space-y-2">
                {transaksi.layanan_items.map((item: any, index: number) => (
                  <div key={index} className="border-b pb-2">
                    <div className="flex justify-between">
                      <span className="font-medium">{item.layanan?.nama_layanan}</span>
                      <span className="font-medium">
                        {formatRupiah(Number(item.harga_layanan))}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      <p>Dokter: {item.dokter?.nama_dokter} (Fee: {formatRupiah(Number(item.fee_dokter_nominal))})</p>
                      <p>Perawat: {item.perawat?.nama_perawat} (Jasa: {formatRupiah(Number(item.jasa_perawat_nominal))})</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Detail Obat */}
          {transaksi.obat_items && transaksi.obat_items.length > 0 && (
            <div className="mb-6">
              <h2 className="font-medium text-gray-900 mb-3">Obat</h2>
              <div className="space-y-2">
                {transaksi.obat_items.map((item: any, index: number) => (
                  <div key={index} className="flex justify-between border-b pb-2">
                    <div>
                      <span className="font-medium">{item.obat?.nama_obat}</span>
                      <span className="text-sm text-gray-600 ml-2">
                        {item.jumlah} {item.obat?.satuan}
                      </span>
                    </div>
                    <span className="font-medium">
                      {formatRupiah(Number(item.subtotal))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Total */}
          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal Layanan:</span>
              <span className="font-medium">
                {formatRupiah(Number(transaksi.subtotal_layanan))}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal Obat:</span>
              <span className="font-medium">
                {formatRupiah(Number(transaksi.subtotal_obat))}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
              <span>Total:</span>
              <span>{formatRupiah(Number(transaksi.total_transaksi))}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center text-sm text-gray-500 border-t pt-4">
            <p>Terima kasih atas kunjungan Anda</p>
            <p className="mt-2">
              Transaksi ini tidak dapat diubah atau dihapus (IMMUTABLE)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default withAuth(StrukPage, {
  allowedRoles: [PERAN.KASIR, PERAN.OWNER],
})
