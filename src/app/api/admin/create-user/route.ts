/**
 * API Route untuk create user (hanya Super Admin)
 * Menggunakan service_role key untuk create user di Supabase Auth
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Supabase Admin Client (menggunakan service_role key)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
)

export async function POST(request: NextRequest) {
  try {
    // Cek service_role key
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error('❌ SUPABASE_SERVICE_ROLE_KEY tidak ditemukan!')
      return NextResponse.json(
        { error: 'SUPABASE_SERVICE_ROLE_KEY tidak dikonfigurasi. Tambahkan ke .env.local' },
        { status: 500 }
      )
    }

    const body = await request.json()
    const { email, password, nama_lengkap, peran, cabang_id } = body

    console.log('🔄 Creating user:', { email, peran, cabang_id })

    // Validasi
    if (!email || !password || !nama_lengkap || !peran || !cabang_id) {
      return NextResponse.json(
        { error: 'Data tidak lengkap' },
        { status: 400 }
      )
    }

    // 1. Create user di Supabase Auth
    console.log('🔄 Creating user in Supabase Auth...')
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto confirm
    })

    if (authError) {
      console.error('❌ Auth error:', authError)
      return NextResponse.json(
        { error: `Gagal membuat user di Auth: ${authError.message}` },
        { status: 400 }
      )
    }

    if (!authData.user) {
      console.error('❌ Auth data tidak ada')
      return NextResponse.json(
        { error: 'Gagal membuat user di Auth' },
        { status: 400 }
      )
    }

    console.log('✅ User created in Auth:', authData.user.id)

    // 2. Get peran_id
    console.log('🔄 Getting peran_id for:', peran)
    const { data: peranData, error: peranError } = await supabaseAdmin
      .from('peran')
      .select('id')
      .eq('nama_peran', peran)
      .single()

    if (peranError || !peranData) {
      console.error('❌ Peran error:', peranError)
      // Rollback: delete user dari Auth jika gagal
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json(
        { error: `Peran ${peran} tidak ditemukan: ${peranError?.message || 'Peran tidak ada'}` },
        { status: 400 }
      )
    }

    console.log('✅ Peran found:', peranData.id)

    // 3. Insert ke tabel pengguna
    console.log('🔄 Inserting to pengguna table...')
    const { data: penggunaData, error: penggunaError } = await supabaseAdmin
      .from('pengguna')
      .insert({
        id: authData.user.id, // ID dari Auth
        email,
        nama_lengkap,
        peran_id: peranData.id,
        cabang_id,
        status_aktif: true,
      })
      .select()
      .single()

    if (penggunaError) {
      console.error('❌ Pengguna error:', penggunaError)
      // Rollback: delete user dari Auth jika gagal
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json(
        { error: `Gagal membuat user di database: ${penggunaError.message}` },
        { status: 400 }
      )
    }

    console.log('✅ User created successfully:', penggunaData.id)

    return NextResponse.json({
      success: true,
      user: {
        authUser: authData.user,
        pengguna: penggunaData,
      },
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
