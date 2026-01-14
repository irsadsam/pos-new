/**
 * Laporan Laba Rugi Service
 * Service untuk laporan laba rugi per periode
 */

import { supabase } from '@/supabase/client'

export interface LabaRugiData {
  periode: string
  omzet: number
  total_fee_dokter: number
  total_jasa_perawat: number
  total_hpp_obat: number
  laba_kotor: number
  jumlah_transaksi: number
}

/**
 * Get laporan laba rugi per bulan
 */
export async function getLabaRugiBulanan(
  cabangId: string,
  tahun: number,
  bulan?: number
) {
  let query = supabase
    .from('transaksi')
    .select('*')
    .eq('cabang_id', cabangId)
    .eq('status_transaksi', 'selesai')

  // Filter tahun
  query = query.gte('tanggal_transaksi', `${tahun}-01-01`)
  query = query.lt('tanggal_transaksi', `${tahun + 1}-01-01`)

  // Filter bulan jika ada
  if (bulan) {
    const startDate = `${tahun}-${String(bulan).padStart(2, '0')}-01`
    const endDate = bulan === 12
      ? `${tahun + 1}-01-01`
      : `${tahun}-${String(bulan + 1).padStart(2, '0')}-01`
    query = query.gte('tanggal_transaksi', startDate)
    query = query.lt('tanggal_transaksi', endDate)
  }

  const { data: transaksiList, error } = await query

  if (error) {
    throw new Error(`Gagal mengambil data transaksi: ${error.message}`)
  }

  // Hitung total
  const omzet = transaksiList.reduce(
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

  // Hitung HPP obat dari detail transaksi obat
  let totalHppObat = 0
  if (transaksiList.length > 0) {
    const transaksiIds = transaksiList.map((t) => t.id)
    const { data: obatData } = await supabase
      .from('transaksi_obat')
      .select('harga_beli_satuan, jumlah')
      .in('transaksi_id', transaksiIds)

    if (obatData) {
      totalHppObat = obatData.reduce(
        (sum, item) => sum + Number(item.harga_beli_satuan) * item.jumlah,
        0
      )
    }
  }

  const labaKotor = omzet - totalFeeDokter - totalJasaPerawat - totalHppObat

  return {
    periode: bulan
      ? `${getNamaBulan(bulan)} ${tahun}`
      : `Tahun ${tahun}`,
    omzet,
    total_fee_dokter: totalFeeDokter,
    total_jasa_perawat: totalJasaPerawat,
    total_hpp_obat: totalHppObat,
    laba_kotor: labaKotor,
    jumlah_transaksi: transaksiList.length,
  } as LabaRugiData
}

/**
 * Get laporan laba rugi per bulan dalam 1 tahun
 */
export async function getLabaRugiPerBulan(cabangId: string, tahun: number) {
  const results: LabaRugiData[] = []

  for (let bulan = 1; bulan <= 12; bulan++) {
    const data = await getLabaRugiBulanan(cabangId, tahun, bulan)
    results.push(data)
  }

  return results
}

/**
 * Get nama bulan
 */
function getNamaBulan(bulan: number): string {
  const namaBulan = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ]
  return namaBulan[bulan - 1] || ''
}

/**
 * Get statistik dashboard
 */
export async function getStatistikDashboard(cabangId: string) {
  try {
    const today = new Date()
    const tahun = today.getFullYear()
    const bulan = today.getMonth() + 1

    // Get statistik bulan ini
    const labaRugiBulanIni = await getLabaRugiBulanan(cabangId, tahun, bulan)

    // Get statistik hari ini
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const endOfDay = new Date(startOfDay)
    endOfDay.setDate(endOfDay.getDate() + 1)

    const { data: transaksiHariIni, error } = await supabase
      .from('transaksi')
      .select('total_transaksi')
      .eq('cabang_id', cabangId)
      .eq('status_transaksi', 'selesai')
      .gte('tanggal_transaksi', startOfDay.toISOString())
      .lt('tanggal_transaksi', endOfDay.toISOString())

    const omzetHariIni = transaksiHariIni
      ? transaksiHariIni.reduce((sum, t) => sum + Number(t.total_transaksi), 0)
      : 0

    return {
      omzetHariIni,
      omzetBulanIni: labaRugiBulanIni.omzet || 0,
      labaBulanIni: labaRugiBulanIni.laba_kotor || 0,
      jumlahTransaksiBulanIni: labaRugiBulanIni.jumlah_transaksi || 0,
    }
  } catch (error) {
    console.error('Error getStatistikDashboard:', error)
    // Return default values jika error
    return {
      omzetHariIni: 0,
      omzetBulanIni: 0,
      labaBulanIni: 0,
      jumlahTransaksiBulanIni: 0,
    }
  }
}
