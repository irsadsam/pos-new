/**
 * Authentication Service
 * Handle login, logout, dan session management
 */

import { supabase } from '@/supabase/client'
import type { Pengguna } from '@/supabase/types'

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthUser extends Pengguna {
  peran: string
  cabang: {
    id: string
    nama_cabang: string
    logo_url: string | null
  } | null
}

/**
 * Login user
 */
export async function login(credentials: LoginCredentials) {
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  })

  if (authError) {
    throw new Error(authError.message)
  }

  if (!authData.user) {
    throw new Error('Login gagal')
  }

  // Ambil data user dari tabel pengguna
  const { data: userData, error: userError } = await supabase
    .from('pengguna')
    .select(`
      *,
      peran:peran_id (
        nama_peran
      ),
      cabang:cabang_id (
        id,
        nama_cabang,
        logo_url
      )
    `)
    .eq('id', authData.user.id)
    .single()

  if (userError || !userData) {
    throw new Error('Data pengguna tidak ditemukan')
  }

  if (!userData.status_aktif) {
    await supabase.auth.signOut()
    throw new Error('Akun Anda tidak aktif')
  }

  // Transform data untuk return
  const authUser: AuthUser = {
    ...userData,
    peran: (userData.peran as any)?.nama_peran || '',
    cabang: userData.cabang as any,
  }

  return {
    user: authData.user,
    pengguna: authUser,
  }
}

/**
 * Logout user
 */
export async function logout() {
  const { error } = await supabase.auth.signOut()
  if (error) {
    throw new Error(error.message)
  }
}

/**
 * Get current user session
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      console.log('No authenticated user:', authError?.message)
      return null
    }

    const { data: userData, error } = await supabase
      .from('pengguna')
      .select(`
        *,
        peran:peran_id (
          nama_peran
        ),
        cabang:cabang_id (
          id,
          nama_cabang,
          logo_url
        )
      `)
      .eq('id', user.id)
      .single()

    if (error || !userData) {
      console.error('Error fetching user data:', error?.message)
      console.log('User ID:', user.id)
      return null
    }

    if (!userData.status_aktif) {
      console.log('User is not active')
      return null
    }

    // Transform data untuk return
    const authUser: AuthUser = {
      ...userData,
      peran: (userData.peran as any)?.nama_peran || '',
      cabang: userData.cabang as any,
    }

    return authUser
  } catch (error) {
    console.error('Error in getCurrentUser:', error)
    return null
  }
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const { data: { session } } = await supabase.auth.getSession()
  return !!session
}

/**
 * Get current session
 */
export async function getSession() {
  const { data: { session } } = await supabase.auth.getSession()
  return session
}
