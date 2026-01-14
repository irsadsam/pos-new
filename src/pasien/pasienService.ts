/**
 * Pasien Service
 * Service untuk mengelola data pasien
 */

import { supabase } from '@/supabase/client'
import type { Pasien } from '@/supabase/types'

// Re-export type untuk kemudahan import
export type { Pasien }

export interface CreatePasienData {
  nomor_rekam_medis?: string
  nama_pasien: string
  tanggal_lahir?: string
  jenis_kelamin?: string
  alamat?: string
  telepon?: string
  email?: string
}

export interface UpdatePasienData extends Partial<CreatePasienData> {}

/**
 * Get semua pasien cabang
 */
export async function getPasienByCabang(cabangId: string) {
  const { data, error } = await supabase
    .from('pasien')
    .select('*')
    .eq('cabang_id', cabangId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Gagal mengambil data pasien: ${error.message}`)
  }

  return data as Pasien[]
}

/**
 * Search pasien by nama atau nomor rekam medis
 */
export async function searchPasien(cabangId: string, keyword: string) {
  const { data, error } = await supabase
    .from('pasien')
    .select('*')
    .eq('cabang_id', cabangId)
    .or(`nama_pasien.ilike.%${keyword}%,nomor_rekam_medis.ilike.%${keyword}%`)
    .limit(10)

  if (error) {
    throw new Error(`Gagal mencari pasien: ${error.message}`)
  }

  return data as Pasien[]
}

/**
 * Get pasien by ID
 */
export async function getPasienById(id: string) {
  const { data, error } = await supabase
    .from('pasien')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(`Gagal mengambil data pasien: ${error.message}`)
  }

  return data as Pasien
}

/**
 * Create pasien baru
 */
export async function createPasien(cabangId: string, pasienData: CreatePasienData) {
  const { data, error } = await supabase
    .from('pasien')
    .insert({
      ...pasienData,
      cabang_id: cabangId,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal membuat pasien: ${error.message}`)
  }

  return data as Pasien
}

/**
 * Update pasien
 */
export async function updatePasien(id: string, pasienData: UpdatePasienData) {
  const { data, error } = await supabase
    .from('pasien')
    .update(pasienData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate pasien: ${error.message}`)
  }

  return data as Pasien
}
