/**
 * Dokter Service
 * Service untuk mengelola data dokter
 */

import { supabase } from '@/supabase/client'
import type { Dokter } from '@/supabase/types'

// Re-export type untuk kemudahan import
export type { Dokter }

export interface CreateDokterData {
  nama_dokter: string
  spesialisasi?: string
  no_sip?: string
  fee_persentase: number
  status_aktif?: boolean
}

export interface UpdateDokterData extends Partial<CreateDokterData> {}

/**
 * Get semua dokter cabang
 */
export async function getDokterByCabang(cabangId: string) {
  const { data, error } = await supabase
    .from('dokter')
    .select('*')
    .eq('cabang_id', cabangId)
    .order('nama_dokter', { ascending: true })

  if (error) {
    throw new Error(`Gagal mengambil data dokter: ${error.message}`)
  }

  return data as Dokter[]
}

/**
 * Get dokter by ID
 */
export async function getDokterById(id: string) {
  const { data, error } = await supabase
    .from('dokter')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(`Gagal mengambil data dokter: ${error.message}`)
  }

  return data as Dokter
}

/**
 * Create dokter baru
 */
export async function createDokter(cabangId: string, dokterData: CreateDokterData) {
  const { data, error } = await supabase
    .from('dokter')
    .insert({
      ...dokterData,
      cabang_id: cabangId,
      status_aktif: dokterData.status_aktif ?? true,
      fee_persentase: dokterData.fee_persentase || 0,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal membuat dokter: ${error.message}`)
  }

  return data as Dokter
}

/**
 * Update dokter
 */
export async function updateDokter(id: string, dokterData: UpdateDokterData) {
  const { data, error } = await supabase
    .from('dokter')
    .update(dokterData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate dokter: ${error.message}`)
  }

  return data as Dokter
}

/**
 * Toggle status aktif dokter
 */
export async function toggleStatusDokter(id: string, statusAktif: boolean) {
  const { data, error } = await supabase
    .from('dokter')
    .update({ status_aktif: statusAktif })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate status dokter: ${error.message}`)
  }

  return data as Dokter
}

/**
 * Delete dokter (soft delete via status)
 */
export async function deleteDokter(id: string) {
  return toggleStatusDokter(id, false)
}
