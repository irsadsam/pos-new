/**
 * Purchase Order Service
 * Service untuk mengelola Purchase Order
 */

import { supabase } from '@/supabase/client'

export interface CreatePOData {
  supplier?: string
  tanggal_po: string
  status_po?: string
  dibuat_oleh: string
  items: CreatePODetailData[]
}

export interface CreatePODetailData {
  obat_id: string
  jumlah: number
  harga_satuan: number
}

export interface UpdatePOData {
  supplier?: string
  tanggal_po?: string
  status_po?: string
  total_harga?: number
}

/**
 * Generate nomor PO
 */
async function generateNomorPO(cabangId: string): Promise<string> {
  const today = new Date()
  const tanggal = today.toISOString().split('T')[0].replace(/-/g, '')
  
  // Ambil nomor PO terakhir hari ini
  const { data } = await supabase
    .from('purchase_order')
    .select('nomor_po')
    .eq('cabang_id', cabangId)
    .like('nomor_po', `PO-${tanggal}-%`)
    .order('nomor_po', { ascending: false })
    .limit(1)

  let nomor = 1
  if (data && data.length > 0) {
    const lastPO = data[0].nomor_po
    const lastNumber = parseInt(lastPO.split('-').pop() || '0')
    nomor = lastNumber + 1
  }

  return `PO-${tanggal}-${String(nomor).padStart(3, '0')}`
}

/**
 * Get semua PO cabang
 */
export async function getPOByCabang(cabangId: string) {
  const { data, error } = await supabase
    .from('purchase_order')
    .select(`
      *,
      dibuat_oleh_user:pengguna!purchase_order_dibuat_oleh_fkey (
        nama_lengkap
      )
    `)
    .eq('cabang_id', cabangId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Gagal mengambil data PO: ${error.message}`)
  }

  return data as any[]
}

/**
 * Get PO by ID dengan detail
 */
export async function getPOById(id: string) {
  const { data: poData, error: poError } = await supabase
    .from('purchase_order')
    .select('*')
    .eq('id', id)
    .single()

  if (poError) {
    throw new Error(`Gagal mengambil data PO: ${poError.message}`)
  }

  const { data: detailData, error: detailError } = await supabase
    .from('purchase_order_detail')
    .select(`
      *,
      obat:obat_id (
        id,
        nama_obat,
        satuan
      )
    `)
    .eq('po_id', id)

  if (detailError) {
    throw new Error(`Gagal mengambil detail PO: ${detailError.message}`)
  }

  return {
    ...poData,
    items: detailData || [],
  }
}

/**
 * Create PO baru
 */
export async function createPO(cabangId: string, poData: CreatePOData) {
  // Generate nomor PO
  const nomorPO = await generateNomorPO(cabangId)

  // Hitung total harga
  const totalHarga = poData.items.reduce(
    (sum, item) => sum + item.jumlah * item.harga_satuan,
    0
  )

  // Insert PO
  const { data: po, error: poError } = await supabase
    .from('purchase_order')
    .insert({
      cabang_id: cabangId,
      nomor_po: nomorPO,
      supplier: poData.supplier || '',
      tanggal_po: poData.tanggal_po,
      status_po: poData.status_po || 'draft',
      total_harga: totalHarga,
      dibuat_oleh: poData.dibuat_oleh,
    })
    .select()
    .single()

  if (poError) {
    throw new Error(`Gagal membuat PO: ${poError.message}`)
  }

  // Insert detail PO
  const detailItems = poData.items.map((item) => ({
    po_id: po.id,
    obat_id: item.obat_id,
    jumlah: item.jumlah,
    harga_satuan: item.harga_satuan,
    subtotal: item.jumlah * item.harga_satuan,
  }))

  const { error: detailError } = await supabase
    .from('purchase_order_detail')
    .insert(detailItems)

  if (detailError) {
    // Rollback: hapus PO jika detail gagal
    await supabase.from('purchase_order').delete().eq('id', po.id)
    throw new Error(`Gagal membuat detail PO: ${detailError.message}`)
  }

  return po
}

/**
 * Update PO
 */
export async function updatePO(id: string, poData: UpdatePOData) {
  const { data, error } = await supabase
    .from('purchase_order')
    .update(poData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate PO: ${error.message}`)
  }

  return data
}

/**
 * Update status PO
 */
export async function updateStatusPO(id: string, status: string) {
  return updatePO(id, { status_po: status })
}

/**
 * Terima PO dan update stok
 */
export async function terimaPO(id: string, cabangId: string) {
  // Get PO dengan detail
  const po = await getPOById(id)

  if (po.status_po !== 'dikirim') {
    throw new Error('PO harus berstatus "dikirim" untuk diterima')
  }

  // Update stok untuk setiap item
  for (const item of po.items) {
    await supabase.rpc('input_stok_masuk', {
      p_cabang_id: cabangId,
      p_obat_id: item.obat_id,
      p_jumlah: item.jumlah,
    })
  }

  // Update status PO menjadi "diterima"
  await updateStatusPO(id, 'diterima')

  return po
}
