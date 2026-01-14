/**
 * Cabang Service
 * Service untuk mengelola data cabang
 */

import { supabase } from '@/supabase/client'
import type { Cabang } from '@/supabase/types'

// Re-export type untuk kemudahan import
export type { Cabang }

export interface CreateCabangData {
  nama_cabang: string
  alamat?: string
  telepon?: string
  email?: string
  status_aktif?: boolean
}

export interface UpdateCabangData extends Partial<CreateCabangData> {
  logo_url?: string | null
}

/**
 * Get semua cabang (hanya Super Admin)
 */
export async function getAllCabang() {
  const { data, error } = await supabase
    .from('cabang')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Gagal mengambil data cabang: ${error.message}`)
  }

  return data as Cabang[]
}

/**
 * Get cabang by ID
 */
export async function getCabangById(id: string) {
  const { data, error } = await supabase
    .from('cabang')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(`Gagal mengambil data cabang: ${error.message}`)
  }

  return data as Cabang
}

/**
 * Create cabang baru (hanya Super Admin)
 */
export async function createCabang(cabangData: CreateCabangData) {
  const { data, error } = await supabase
    .from('cabang')
    .insert({
      ...cabangData,
      status_aktif: cabangData.status_aktif ?? true,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal membuat cabang: ${error.message}`)
  }

  return data as Cabang
}

/**
 * Create cabang dengan user Owner, Kasir, dan Admin Gudang sekaligus
 */
export interface CreateCabangWithUsersData extends CreateCabangData {
  owner: {
    email: string
    password: string
    nama_lengkap: string
  }
  kasir: {
    email: string
    password: string
    nama_lengkap: string
  }
  gudang: {
    email: string
    password: string
    nama_lengkap: string
  }
}

export async function createCabangWithUsers(data: CreateCabangWithUsersData) {
  // 1. Create cabang dulu
  const cabang = await createCabang({
    nama_cabang: data.nama_cabang,
    alamat: data.alamat,
    telepon: data.telepon,
    email: data.email,
    status_aktif: data.status_aktif ?? true,
  })

  console.log('✅ Cabang berhasil dibuat:', cabang.id)

  // 2. Import createUserWithRole
  const { createUserWithRole } = await import('./userService')

  // 3. Create user Owner, Kasir, dan Admin Gudang (sequential untuk better error handling)
  const errors: string[] = []
  let owner: any = null
  let kasir: any = null
  let gudang: any = null

  // Create Owner
  try {
    console.log('🔄 Membuat user Owner...')
    owner = await createUserWithRole({
      email: data.owner.email,
      password: data.owner.password,
      nama_lengkap: data.owner.nama_lengkap,
      peran: 'owner',
      cabang_id: cabang.id,
    })
    console.log('✅ Owner berhasil dibuat:', data.owner.email)
  } catch (err: any) {
    console.error('❌ Error creating owner:', err)
    errors.push(`Owner: ${err.message}`)
  }

  // Create Kasir
  try {
    console.log('🔄 Membuat user Kasir...')
    kasir = await createUserWithRole({
      email: data.kasir.email,
      password: data.kasir.password,
      nama_lengkap: data.kasir.nama_lengkap,
      peran: 'kasir',
      cabang_id: cabang.id,
    })
    console.log('✅ Kasir berhasil dibuat:', data.kasir.email)
  } catch (err: any) {
    console.error('❌ Error creating kasir:', err)
    errors.push(`Kasir: ${err.message}`)
  }

  // Create Admin Gudang
  try {
    console.log('🔄 Membuat user Admin Gudang...')
    gudang = await createUserWithRole({
      email: data.gudang.email,
      password: data.gudang.password,
      nama_lengkap: data.gudang.nama_lengkap,
      peran: 'gudang',
      cabang_id: cabang.id,
    })
    console.log('✅ Admin Gudang berhasil dibuat:', data.gudang.email)
  } catch (err: any) {
    console.error('❌ Error creating gudang:', err)
    errors.push(`Admin Gudang: ${err.message}`)
  }

  // Jika ada error, throw dengan detail
  if (errors.length > 0) {
    throw new Error(
      `Cabang berhasil dibuat, tapi ada error saat membuat user:\n${errors.join('\n')}`
    )
  }

  // Verifikasi semua user berhasil dibuat
  if (!owner || !kasir || !gudang) {
    throw new Error('Beberapa user gagal dibuat. Silakan cek log untuk detail.')
  }

  console.log('✅ Semua user berhasil dibuat!')

  return {
    cabang,
    users: {
      owner,
      kasir,
      gudang,
    },
  }
}

/**
 * Update cabang (hanya Super Admin)
 */
export async function updateCabang(id: string, cabangData: UpdateCabangData) {
  const { data, error } = await supabase
    .from('cabang')
    .update(cabangData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate cabang: ${error.message}`)
  }

  return data as Cabang
}

/**
 * Toggle status aktif cabang (hanya Super Admin)
 */
export async function toggleStatusCabang(id: string, statusAktif: boolean) {
  const { data, error } = await supabase
    .from('cabang')
    .update({ status_aktif: statusAktif })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal mengupdate status cabang: ${error.message}`)
  }

  return data as Cabang
}

/**
 * Upload logo cabang ke Supabase Storage
 */
export async function uploadLogoCabang(cabangId: string, file: File): Promise<string> {
  const fileExt = file.name.split('.').pop()?.toLowerCase() || 'png'
  const fileName = `logo.${fileExt}`
  const filePath = `${cabangId}/${fileName}`

  // Hapus logo lama jika ada
  try {
    const { data: oldFiles } = await supabase.storage
      .from('logo-cabang')
      .list(cabangId)
    
    if (oldFiles && oldFiles.length > 0) {
      const filesToDelete = oldFiles.map(f => `${cabangId}/${f.name}`)
      await supabase.storage
        .from('logo-cabang')
        .remove(filesToDelete)
    }
  } catch (err) {
    // Ignore error jika folder tidak ada
    console.log('No old files to delete')
  }

  // Upload file baru
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('logo-cabang')
    .upload(filePath, file, {
      upsert: true, // Replace jika sudah ada
      contentType: file.type,
    })

  if (uploadError) {
    console.error('Upload error:', uploadError)
    throw new Error(`Gagal upload logo: ${uploadError.message}`)
  }

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('logo-cabang')
    .getPublicUrl(filePath)

  if (!urlData?.publicUrl) {
    throw new Error('Gagal mendapatkan URL logo')
  }

  // Update logo_url di database
  await updateCabang(cabangId, { logo_url: urlData.publicUrl })

  return urlData.publicUrl
}

/**
 * Delete logo cabang
 */
export async function deleteLogoCabang(cabangId: string) {
  // Delete dari storage
  const { data: listData } = await supabase.storage
    .from('logo-cabang')
    .list(cabangId)

  if (listData && listData.length > 0) {
    const filesToDelete = listData.map((file) => `${cabangId}/${file.name}`)
    const { error: deleteError } = await supabase.storage
      .from('logo-cabang')
      .remove(filesToDelete)

    if (deleteError) {
      throw new Error(`Gagal menghapus logo: ${deleteError.message}`)
    }
  }

  // Update logo_url menjadi null
  await updateCabang(cabangId, { logo_url: null })
}

/**
 * Delete cabang (hanya untuk cabang yang tidak aktif)
 * Hanya Super Admin yang bisa menghapus cabang
 */
export async function deleteCabang(id: string) {
  // Cek dulu apakah cabang aktif
  const cabang = await getCabangById(id)
  
  if (cabang.status_aktif) {
    throw new Error('Tidak dapat menghapus cabang yang masih aktif. Nonaktifkan terlebih dahulu.')
  }

  // Hapus logo dari storage jika ada
  try {
    await deleteLogoCabang(id)
  } catch (err) {
    // Ignore error jika logo tidak ada
    console.log('No logo to delete or error deleting logo:', err)
  }

  // Hapus cabang dari database
  const { error } = await supabase
    .from('cabang')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(`Gagal menghapus cabang: ${error.message}`)
  }

  return true
}
