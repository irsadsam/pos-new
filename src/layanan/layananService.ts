/**
 * Layanan Service
 * Service untuk mengelola data layanan/tindakan medis
 */

import { supabase } from '@/supabase/client'
import type { Layanan } from '@/supabase/types'

// Re-export type untuk kemudahan import
export type { Layanan }

export interface CreateLayananData {
  kode_layanan?: string
  nama_layanan: string
  harga: number
  kategori?: string
  status_aktif?: boolean
}

export interface UpdateLayananData extends Partial<CreateLayananData> {}

/**
 * Get semua layanan cabang
 */
export async function getLayananByCabang(cabangId: string) {
  const { data, error } = await supabase
    .from('layanan')
    .select('*')
    .eq('cabang_id', cabangId)
    .order('nama_layanan', { ascending: true })

  if (error) {
    throw new Error(`Gagal mengambil data layanan: ${error.message}`)
  }

  return data as Layanan[]
}

/**
 * Get layanan aktif cabang (untuk kasir)
 */
export async function getLayananAktifByCabang(cabangId: string) {
  const { data, error } = await supabase
    .from('layanan')
    .select('*')
    .eq('cabang_id', cabangId)
    .eq('status_aktif', true)
    .order('nama_layanan', { ascending: true })

  if (error) {
    throw new Error(`Gagal mengambil data layanan: ${error.message}`)
  }

  return data as Layanan[]
}

/**
 * Get layanan by ID
 */
export async function getLayananById(id: string) {
  const { data, error } = await supabase
    .from('layanan')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(`Gagal mengambil data layanan: ${error.message}`)
  }

  return data as Layanan
}

/**
 * Create layanan baru
 */
export async function createLayanan(cabangId: string, layananData: CreateLayananData) {
  const { data, error } = await supabase
    .from('layanan')
    .insert({
      ...layananData,
      cabang_id: cabangId,
      status_aktif: layananData.status_aktif ?? true,
      harga: layananData.harga || 0,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal membuat layanan: ${error.message}`)
  }

  return data as Layanan
}

/**
 * Update layanan
 */
export async function updateLayanan(id: string, layananData: UpdateLayananData) {
  const { data, error } = await supabase
    .from('layanan')
    .update(layananData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate layanan: ${error.message}`)
  }

  return data as Layanan
}

/**
 * Toggle status aktif layanan
 */
export async function toggleStatusLayanan(id: string, statusAktif: boolean) {
  const { data, error } = await supabase
    .from('layanan')
    .update({ status_aktif: statusAktif })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate status layanan: ${error.message}`)
  }

  return data as Layanan
}

/**
 * Delete layanan (soft delete via status)
 */
export async function deleteLayanan(id: string) {
  return toggleStatusLayanan(id, false)
}
