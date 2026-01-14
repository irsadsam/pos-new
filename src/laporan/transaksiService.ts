/**
 * Laporan Transaksi Service
 * Service untuk laporan transaksi per periode
 */

import { supabase } from '@/supabase/client'
import { getTransaksiByCabang } from '@/transaksi/transaksiService'

export interface LaporanTransaksiFilter {
  tanggalAwal?: string
  tanggalAkhir?: string
  statusTransaksi?: string
}

/**
 * Get laporan transaksi dengan filter
 */
export async function getLaporanTransaksi(
  cabangId: string,
  filter: LaporanTransaksiFilter = {}
) {
  let query = supabase
    .from('transaksi')
    .select(`
      *,
      pasien:pasien_id (
        id,
        nama_pasien,
        nomor_rekam_medis
      ),
      kasir:pengguna!transaksi_kasir_id_fkey (
        id,
        nama_lengkap
      )
    `)
    .eq('cabang_id', cabangId)

  // Filter tanggal
  if (filter.tanggalAwal) {
    query = query.gte('tanggal_transaksi', filter.tanggalAwal)
  }
  if (filter.tanggalAkhir) {
    const endDate = new Date(filter.tanggalAkhir)
    endDate.setDate(endDate.getDate() + 1)
    query = query.lt('tanggal_transaksi', endDate.toISOString())
  }

  // Filter status
  if (filter.statusTransaksi) {
    query = query.eq('status_transaksi', filter.statusTransaksi)
  } else {
    // Default hanya transaksi selesai
    query = query.eq('status_transaksi', 'selesai')
  }

  query = query.order('tanggal_transaksi', { ascending: false })

  const { data, error } = await query

  if (error) {
    throw new Error(`Gagal mengambil laporan transaksi: ${error.message}`)
  }

  return data as any[]
}

/**
 * Get summary laporan transaksi
 */
export async function getSummaryLaporanTransaksi(
  cabangId: string,
  filter: LaporanTransaksiFilter = {}
) {
  const transaksiList = await getLaporanTransaksi(cabangId, filter)

  const totalOmzet = transaksiList.reduce(
    (sum, t) => sum + Number(t.total_transaksi),
    0
  )
  const totalFeeDokter = transaksiList.reduce(
    (sum, t) => sum + Number(t.total_fee_dokter),
    0
  )
  const totalJasaPerawat = transaksiList.reduce(
    (sum, t) => sum + Number(t.total_jasa_perawat),
    0
  )
  const totalLabaKotor = transaksiList.reduce(
    (sum, t) => sum + Number(t.laba_kotor),
    0
  )

  return {
    jumlahTransaksi: transaksiList.length,
    totalOmzet,
    totalFeeDokter,
    totalJasaPerawat,
    totalLabaKotor,
  }
}
