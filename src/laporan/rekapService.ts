/**
 * Rekap Service
 * Service untuk rekap fee dokter dan jasa perawat
 */

import { supabase } from '@/supabase/client'
import { formatRupiah } from '@/utils/formatRupiah'

export interface RekapFeeDokter {
  id: string
  dokter_id: string
  nama_dokter: string
  tahun: number
  bulan: number
  total_fee: number
  jumlah_transaksi: number
}

export interface RekapJasaPerawat {
  id: string
  perawat_id: string
  nama_perawat: string
  tahun: number
  bulan: number
  total_jasa: number
  jumlah_transaksi: number
}

/**
 * Get rekap fee dokter per bulan
 */
export async function getRekapFeeDokter(
  cabangId: string,
  tahun?: number,
  bulan?: number
) {
  let query = supabase
    .from('fee_dokter')
    .select(`
      *,
      dokter:dokter_id (
        nama_dokter
      )
    `)
    .eq('cabang_id', cabangId)
    .order('tahun', { ascending: false })
    .order('bulan', { ascending: false })

  if (tahun) {
    query = query.eq('tahun', tahun)
  }
  if (bulan) {
    query = query.eq('bulan', bulan)
  }

  const { data, error } = await query

  if (error) {
    throw new Error(`Gagal mengambil rekap fee dokter: ${error.message}`)
  }

  return (data || []).map((item) => ({
    ...item,
    nama_dokter: (item.dokter as any)?.nama_dokter || '',
  })) as RekapFeeDokter[]
}

/**
 * Get rekap jasa perawat per bulan
 */
export async function getRekapJasaPerawat(
  cabangId: string,
  tahun?: number,
  bulan?: number
) {
  let query = supabase
    .from('jasa_perawat')
    .select(`
      *,
      perawat:perawat_id (
        nama_perawat
      )
    `)
    .eq('cabang_id', cabangId)
    .order('tahun', { ascending: false })
    .order('bulan', { ascending: false })

  if (tahun) {
    query = query.eq('tahun', tahun)
  }
  if (bulan) {
    query = query.eq('bulan', bulan)
  }

  const { data, error } = await query

  if (error) {
    throw new Error(`Gagal mengambil rekap jasa perawat: ${error.message}`)
  }

  return (data || []).map((item) => ({
    ...item,
    nama_perawat: (item.perawat as any)?.nama_perawat || '',
  })) as RekapJasaPerawat[]
}

/**
 * Get nama bulan
 */
export function getNamaBulan(bulan: number): string {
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
