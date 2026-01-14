/**
 * Perawat Service
 * Service untuk mengelola data perawat
 */

import { supabase } from '@/supabase/client'
import type { Perawat } from '@/supabase/types'

// Re-export type untuk kemudahan import
export type { Perawat }

export interface CreatePerawatData {
  nama_perawat: string
  no_sip?: string
  jasa_nominal: number
  status_aktif?: boolean
}

export interface UpdatePerawatData extends Partial<CreatePerawatData> {}

/**
 * Get semua perawat cabang
 */
export async function getPerawatByCabang(cabangId: string) {
  const { data, error } = await supabase
    .from('perawat')
    .select('*')
    .eq('cabang_id', cabangId)
    .order('nama_perawat', { ascending: true })

  if (error) {
    throw new Error(`Gagal mengambil data perawat: ${error.message}`)
  }

  return data as Perawat[]
}

/**
 * Get perawat by ID
 */
export async function getPerawatById(id: string) {
  const { data, error } = await supabase
    .from('perawat')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(`Gagal mengambil data perawat: ${error.message}`)
  }

  return data as Perawat
}

/**
 * Create perawat baru
 */
export async function createPerawat(cabangId: string, perawatData: CreatePerawatData) {
  const { data, error } = await supabase
    .from('perawat')
    .insert({
      ...perawatData,
      cabang_id: cabangId,
      status_aktif: perawatData.status_aktif ?? true,
      jasa_nominal: perawatData.jasa_nominal || 0,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal membuat perawat: ${error.message}`)
  }

  return data as Perawat
}

/**
 * Update perawat
 */
export async function updatePerawat(id: string, perawatData: UpdatePerawatData) {
  const { data, error } = await supabase
    .from('perawat')
    .update(perawatData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate perawat: ${error.message}`)
  }

  return data as Perawat
}

/**
 * Toggle status aktif perawat
 */
export async function toggleStatusPerawat(id: string, statusAktif: boolean) {
  const { data, error } = await supabase
    .from('perawat')
    .update({ status_aktif: statusAktif })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate status perawat: ${error.message}`)
  }

  return data as Perawat
}

/**
 * Delete perawat (soft delete via status)
 */
export async function deletePerawat(id: string) {
  return toggleStatusPerawat(id, false)
}
