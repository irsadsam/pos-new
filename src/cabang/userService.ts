/**
 * User Service untuk Super Admin
 * Service untuk membuat user di Supabase Auth dan tabel pengguna
 */

export interface CreateUserData {
  email: string
  password: string
  nama_lengkap: string
  peran: 'owner' | 'kasir' | 'gudang'
  cabang_id: string
}

/**
 * Create user di Supabase Auth dan tabel pengguna
 * Menggunakan API route untuk security
 */
export async function createUserWithRole(userData: CreateUserData) {
  const response = await fetch('/api/admin/create-user', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Gagal membuat user')
  }

  return data.user
}
