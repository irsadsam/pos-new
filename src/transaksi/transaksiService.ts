/**
 * Transaksi Service
 * Service untuk membuat transaksi (IMMUTABLE)
 */

import { supabase } from '@/supabase/client'
import type { Transaksi, TransaksiLayanan, TransaksiObat } from '@/supabase/types'

export interface CreateTransaksiData {
  pasien_id?: string | null
  layanan_items: CreateTransaksiLayananData[]
  obat_items: CreateTransaksiObatData[]
  catatan?: string
}

export interface CreateTransaksiLayananData {
  layanan_id: string
  dokter_id: string
  perawat_id: string
}

export interface CreateTransaksiObatData {
  obat_id: string
  jumlah: number
}

/**
 * Get semua transaksi cabang
 */
export async function getTransaksiByCabang(cabangId: string, limit = 50) {
  const { data, error } = await supabase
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
    .order('tanggal_transaksi', { ascending: false })
    .limit(limit)

  if (error) {
    throw new Error(`Gagal mengambil data transaksi: ${error.message}`)
  }

  return data as any[]
}

/**
 * Get transaksi by ID dengan detail lengkap
 */
export async function getTransaksiById(id: string) {
  // Get header transaksi
  const { data: transaksi, error: transaksiError } = await supabase
    .from('transaksi')
    .select(`
      *,
      pasien:pasien_id (
        id,
        nama_pasien,
        nomor_rekam_medis,
        tanggal_lahir,
        jenis_kelamin,
        alamat,
        telepon
      ),
      kasir:pengguna!transaksi_kasir_id_fkey (
        id,
        nama_lengkap
      ),
      cabang:cabang_id (
        id,
        nama_cabang,
        logo_url,
        alamat,
        telepon
      )
    `)
    .eq('id', id)
    .single()

  if (transaksiError) {
    throw new Error(`Gagal mengambil data transaksi: ${transaksiError.message}`)
  }

  // Get detail layanan
  const { data: layananData, error: layananError } = await supabase
    .from('transaksi_layanan')
    .select(`
      *,
      layanan:layanan_id (
        id,
        nama_layanan,
        kategori
      ),
      dokter:dokter_id (
        id,
        nama_dokter
      ),
      perawat:perawat_id (
        id,
        nama_perawat
      )
    `)
    .eq('transaksi_id', id)

  if (layananError) {
    throw new Error(`Gagal mengambil detail layanan: ${layananError.message}`)
  }

  // Get detail obat
  const { data: obatData, error: obatError } = await supabase
    .from('transaksi_obat')
    .select(`
      *,
      obat:obat_id (
        id,
        nama_obat,
        satuan
      )
    `)
    .eq('transaksi_id', id)

  if (obatError) {
    throw new Error(`Gagal mengambil detail obat: ${obatError.message}`)
  }

  return {
    ...transaksi,
    layanan_items: layananData || [],
    obat_items: obatData || [],
  }
}

/**
 * Create transaksi baru (IMMUTABLE)
 */
export async function createTransaksi(
  cabangId: string,
  kasirId: string,
  transaksiData: CreateTransaksiData
) {
  // Validasi: Minimal harus ada 1 layanan
  if (transaksiData.layanan_items.length === 0) {
    throw new Error('Minimal harus ada 1 layanan dalam transaksi')
  }

  // Ambil data layanan, dokter, dan perawat untuk validasi dan perhitungan
  const layananIds = transaksiData.layanan_items.map((item) => item.layanan_id)
  const dokterIds = transaksiData.layanan_items.map((item) => item.dokter_id)
  const perawatIds = transaksiData.layanan_items.map((item) => item.perawat_id)
  const obatIds = transaksiData.obat_items.map((item) => item.obat_id)

  // Get data layanan
  const { data: layananList, error: layananError } = await supabase
    .from('layanan')
    .select('*')
    .in('id', layananIds)
    .eq('cabang_id', cabangId)
    .eq('status_aktif', true)

  if (layananError || !layananList || layananList.length !== layananIds.length) {
    throw new Error('Data layanan tidak valid')
  }

  // Get data dokter
  const { data: dokterList, error: dokterError } = await supabase
    .from('dokter')
    .select('*')
    .in('id', dokterIds)
    .eq('cabang_id', cabangId)
    .eq('status_aktif', true)

  if (dokterError || !dokterList || dokterList.length !== dokterIds.length) {
    throw new Error('Data dokter tidak valid')
  }

  // Get data perawat
  const { data: perawatList, error: perawatError } = await supabase
    .from('perawat')
    .select('*')
    .in('id', perawatIds)
    .eq('cabang_id', cabangId)
    .eq('status_aktif', true)

  if (perawatError || !perawatList || perawatList.length !== perawatIds.length) {
    throw new Error('Data perawat tidak valid')
  }

  // Get data obat (jika ada)
  let obatList: any[] = []
  if (obatIds.length > 0) {
    const { data: obatData, error: obatErr } = await supabase
      .from('obat')
      .select('*')
      .in('id', obatIds)
      .eq('cabang_id', cabangId)
      .eq('status_aktif', true)

    if (obatErr || !obatData) {
      throw new Error('Data obat tidak valid')
    }
    obatList = obatData
  }

  // Cek stok untuk setiap obat
  for (const item of transaksiData.obat_items) {
    const obat = obatList.find((o) => o.id === item.obat_id)
    if (!obat) continue

    const { data: stokData } = await supabase
      .from('stok_obat')
      .select('stok_akhir')
      .eq('cabang_id', cabangId)
      .eq('obat_id', item.obat_id)
      .single()

    const stokAkhir = stokData?.stok_akhir || 0
    if (stokAkhir < item.jumlah) {
      throw new Error(`Stok ${obat.nama_obat} tidak cukup. Stok tersedia: ${stokAkhir}`)
    }
  }

  // Hitung subtotal layanan
  let subtotalLayanan = 0
  let totalFeeDokter = 0
  let totalJasaPerawat = 0

  const transaksiLayananItems: any[] = []

  for (const item of transaksiData.layanan_items) {
    const layanan = layananList.find((l) => l.id === item.layanan_id)!
    const dokter = dokterList.find((d) => d.id === item.dokter_id)!
    const perawat = perawatList.find((p) => p.id === item.perawat_id)!

    const hargaLayanan = Number(layanan.harga)
    const feePersentase = Number(dokter.fee_persentase)
    const feeDokterNominal = (hargaLayanan * feePersentase) / 100
    const jasaPerawatNominal = Number(perawat.jasa_nominal)

    subtotalLayanan += hargaLayanan
    totalFeeDokter += feeDokterNominal
    totalJasaPerawat += jasaPerawatNominal

    transaksiLayananItems.push({
      layanan_id: item.layanan_id,
      dokter_id: item.dokter_id,
      perawat_id: item.perawat_id,
      harga_layanan: hargaLayanan,
      fee_dokter_persentase: feePersentase,
      fee_dokter_nominal: feeDokterNominal,
      jasa_perawat_nominal: jasaPerawatNominal,
      subtotal: hargaLayanan,
    })
  }

  // Hitung subtotal obat
  let subtotalObat = 0
  const transaksiObatItems: any[] = []

  for (const item of transaksiData.obat_items) {
    const obat = obatList.find((o) => o.id === item.obat_id)!
    const hargaSatuan = Number(obat.harga_jual)
    const hargaBeliSatuan = Number(obat.harga_beli)
    const subtotal = hargaSatuan * item.jumlah
    const laba = (hargaSatuan - hargaBeliSatuan) * item.jumlah

    subtotalObat += subtotal

    transaksiObatItems.push({
      obat_id: item.obat_id,
      jumlah: item.jumlah,
      harga_satuan: hargaSatuan,
      harga_beli_satuan: hargaBeliSatuan,
      subtotal,
      laba,
    })
  }

  // Hitung total
  const totalTransaksi = subtotalLayanan + subtotalObat
  const labaKotor = totalTransaksi - totalFeeDokter - totalJasaPerawat

  // Generate nomor transaksi menggunakan function database
  // Format: {KODE_CABANG}-{YYYYMMDD}-{NOMOR}
  // Function akan dipanggil via trigger, tapi kita bisa generate dulu untuk validasi
  const { data: nomorData, error: nomorError } = await supabase.rpc(
    'generate_nomor_transaksi',
    { p_cabang_id: cabangId }
  )

  let nomorTransaksi: string
  if (nomorError || !nomorData) {
    // Fallback: generate manual jika function error
    const today = new Date().toISOString().split('T')[0].replace(/-/g, '')
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    nomorTransaksi = `TXN-${today}-${randomNum}`
  } else {
    nomorTransaksi = nomorData as string
  }

  // Insert transaksi header
  const { data: transaksi, error: transaksiError } = await supabase
    .from('transaksi')
    .insert({
      cabang_id: cabangId,
      nomor_transaksi: nomorTransaksi,
      pasien_id: transaksiData.pasien_id || null,
      kasir_id: kasirId,
      subtotal_layanan: subtotalLayanan,
      subtotal_obat: subtotalObat,
      total_transaksi: totalTransaksi,
      total_fee_dokter: totalFeeDokter,
      total_jasa_perawat: totalJasaPerawat,
      laba_kotor: labaKotor,
      status_transaksi: 'selesai',
      catatan: transaksiData.catatan || null,
    })
    .select()
    .single()

  if (transaksiError) {
    throw new Error(`Gagal membuat transaksi: ${transaksiError.message}`)
  }

  // Insert detail layanan
  if (transaksiLayananItems.length > 0) {
    const layananInsert = transaksiLayananItems.map((item) => ({
      ...item,
      transaksi_id: transaksi.id,
    }))

    const { error: layananInsertError } = await supabase
      .from('transaksi_layanan')
      .insert(layananInsert)

    if (layananInsertError) {
      // Rollback: hapus transaksi
      await supabase.from('transaksi').delete().eq('id', transaksi.id)
      throw new Error(`Gagal membuat detail layanan: ${layananInsertError.message}`)
    }
  }

  // Insert detail obat
  if (transaksiObatItems.length > 0) {
    const obatInsert = transaksiObatItems.map((item) => ({
      ...item,
      transaksi_id: transaksi.id,
    }))

    const { error: obatInsertError } = await supabase
      .from('transaksi_obat')
      .insert(obatInsert)

    if (obatInsertError) {
      // Rollback: hapus transaksi
      await supabase.from('transaksi').delete().eq('id', transaksi.id)
      throw new Error(`Gagal membuat detail obat: ${obatInsertError.message}`)
    }
  }

  // Return transaksi dengan detail
  return getTransaksiById(transaksi.id)
}
