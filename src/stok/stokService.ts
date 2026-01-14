/**
 * Stok Service
 * Service untuk mengelola stok obat
 */

import { supabase } from '@/supabase/client'
import type { StokObat } from '@/supabase/types'

export interface UpdateStokData {
  stok_masuk?: number
  stok_keluar?: number
  stok_minimum?: number
}

/**
 * Get semua stok obat cabang
 */
export async function getStokByCabang(cabangId: string) {
  const { data, error } = await supabase
    .from('stok_obat')
    .select(`
      *,
      obat:obat_id (
        id,
        nama_obat,
        satuan,
        harga_jual,
        harga_beli
      )
    `)
    .eq('cabang_id', cabangId)
    .order('stok_akhir', { ascending: true })

  if (error) {
    throw new Error(`Gagal mengambil data stok: ${error.message}`)
  }

  return data as any[]
}

/**
 * Get stok obat by ID
 */
export async function getStokById(id: string) {
  const { data, error } = await supabase
    .from('stok_obat')
    .select(`
      *,
      obat:obat_id (
        id,
        nama_obat,
        satuan
      )
    `)
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(`Gagal mengambil data stok: ${error.message}`)
  }

  return data
}

/**
 * Get stok obat by obat_id
 */
export async function getStokByObatId(cabangId: string, obatId: string) {
  const { data, error } = await supabase
    .from('stok_obat')
    .select('*')
    .eq('cabang_id', cabangId)
    .eq('obat_id', obatId)
    .single()

  if (error) {
    // Jika belum ada, return null
    if (error.code === 'PGRST116') {
      return null
    }
    throw new Error(`Gagal mengambil data stok: ${error.message}`)
  }

  return data as StokObat
}

/**
 * Create atau update stok obat
 */
export async function upsertStok(
  cabangId: string,
  obatId: string,
  stokData: UpdateStokData
) {
  // Cek apakah stok sudah ada
  const existingStok = await getStokByObatId(cabangId, obatId)

  if (existingStok) {
    // Update stok yang sudah ada
    const updateData: any = {}
    if (stokData.stok_masuk !== undefined) {
      updateData.stok_masuk = existingStok.stok_masuk + stokData.stok_masuk
    }
    if (stokData.stok_keluar !== undefined) {
      updateData.stok_keluar = existingStok.stok_keluar + stokData.stok_keluar
    }
    if (stokData.stok_minimum !== undefined) {
      updateData.stok_minimum = stokData.stok_minimum
    }

    const { data, error } = await supabase
      .from('stok_obat')
      .update(updateData)
      .eq('id', existingStok.id)
      .select()
      .single()

    if (error) {
      throw new Error(`Gagal mengupdate stok: ${error.message}`)
    }

    return data
  } else {
    // Create stok baru
    const { data, error } = await supabase
      .from('stok_obat')
      .insert({
        cabang_id: cabangId,
        obat_id: obatId,
        stok_awal: 0,
        stok_masuk: stokData.stok_masuk || 0,
        stok_keluar: stokData.stok_keluar || 0,
        stok_minimum: stokData.stok_minimum || 0,
      })
      .select()
      .single()

    if (error) {
      throw new Error(`Gagal membuat stok: ${error.message}`)
    }

    return data
  }
}

/**
 * Input stok masuk
 */
export async function inputStokMasuk(
  cabangId: string,
  obatId: string,
  jumlah: number
) {
  return upsertStok(cabangId, obatId, { stok_masuk: jumlah })
}

/**
 * Set stok minimum
 */
export async function setStokMinimum(
  cabangId: string,
  obatId: string,
  stokMinimum: number
) {
  return upsertStok(cabangId, obatId, { stok_minimum: stokMinimum })
}

/**
 * Get stok hampir habis (stok <= stok_minimum)
 */
export async function getStokHampirHabis(cabangId: string) {
  try {
    // Get semua stok dulu, lalu filter di JavaScript
    // Karena Supabase tidak support filter dengan kolom lain secara langsung
    const { data, error } = await supabase
      .from('stok_obat')
      .select(`
        *,
        obat:obat_id (
          id,
          nama_obat,
          satuan
        )
      `)
      .eq('cabang_id', cabangId)
      .gt('stok_minimum', 0)
      .order('stok_akhir', { ascending: true })

    if (error) {
      console.error('Error getStokHampirHabis:', error)
      return []
    }

    // Filter di JavaScript: stok_akhir <= stok_minimum
    const filtered = (data || []).filter(
      (stok: any) => stok.stok_akhir <= stok.stok_minimum && stok.stok_minimum > 0
    )

    return filtered as any[]
  } catch (error) {
    console.error('Error getStokHampirHabis:', error)
    return []
  }
}
