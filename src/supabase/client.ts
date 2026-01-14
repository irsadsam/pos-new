/**
 * Supabase Client Configuration
 * Setup koneksi ke Supabase
 */

import { createClient } from '@supabase/supabase-js'

// Ganti dengan URL dan anon key dari Supabase project Anda
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Validasi hanya di development
if (typeof window !== 'undefined' && (!supabaseUrl || !supabaseAnonKey)) {
  console.warn('⚠️ Missing Supabase environment variables!')
  console.warn('Please create .env.local file with:')
  console.warn('NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co')
  console.warn('NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key')
}

// Create client dengan fallback values untuk mencegah error saat import
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
)
