/**
 * Obat Service
 * Service untuk mengelola data obat
 */

import { supabase } from '@/supabase/client'
import type { Obat } from '@/supabase/types'

// Re-export type untuk kemudahan import
export type { Obat }

export interface CreateObatData {
  kode_obat?: string
  nama_obat: string
  satuan: string
  harga_jual: number
  harga_beli: number
  kategori?: string
  status_aktif?: boolean
}

export interface UpdateObatData extends Partial<CreateObatData> {}

/**
 * Get semua obat cabang
 */
export async function getObatByCabang(cabangId: string) {
  const { data, error } = await supabase
    .from('obat')
    .select('*')
    .eq('cabang_id', cabangId)
    .order('nama_obat', { ascending: true })

  if (error) {
    throw new Error(`Gagal mengambil data obat: ${error.message}`)
  }

  return data as Obat[]
}

/**
 * Get obat aktif cabang (untuk kasir)
 */
export async function getObatAktifByCabang(cabangId: string) {
  const { data, error } = await supabase
    .from('obat')
    .select('*')
    .eq('cabang_id', cabangId)
    .eq('status_aktif', true)
    .order('nama_obat', { ascending: true })

  if (error) {
    throw new Error(`Gagal mengambil data obat: ${error.message}`)
  }

  return data as Obat[]
}

/**
 * Get obat by ID
 */
export async function getObatById(id: string) {
  const { data, error } = await supabase
    .from('obat')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(`Gagal mengambil data obat: ${error.message}`)
  }

  return data as Obat
}

/**
 * Create obat baru
 */
export async function createObat(cabangId: string, obatData: CreateObatData) {
  const { data, error } = await supabase
    .from('obat')
    .insert({
      ...obatData,
      cabang_id: cabangId,
      status_aktif: obatData.status_aktif ?? true,
      harga_jual: obatData.harga_jual || 0,
      harga_beli: obatData.harga_beli || 0,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal membuat obat: ${error.message}`)
  }

  return data as Obat
}

/**
 * Update obat
 */
export async function updateObat(id: string, obatData: UpdateObatData) {
  const { data, error } = await supabase
    .from('obat')
    .update(obatData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate obat: ${error.message}`)
  }

  return data as Obat
}

/**
 * Toggle status aktif obat
 */
export async function toggleStatusObat(id: string, statusAktif: boolean) {
  const { data, error } = await supabase
    .from('obat')
    .update({ status_aktif: statusAktif })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate status obat: ${error.message}`)
  }

  return data as Obat
}

/**
 * Delete obat (soft delete via status)
 */
export async function deleteObat(id: string) {
  return toggleStatusObat(id, false)
}
