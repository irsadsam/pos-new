# Instruksi Setup Supabase

Panduan lengkap untuk setup database di Supabase.

## Langkah 1: Buat Project Supabase

1. Buka [Supabase Dashboard](https://app.supabase.com)
2. Klik "New Project"
3. Isi:
   - **Name**: `pos-klinik-multi-cabang` (atau nama lain)
   - **Database Password**: Buat password yang kuat
   - **Region**: Pilih region terdekat (misalnya: Southeast Asia)
4. Klik "Create new project"
5. Tunggu hingga project siap (sekitar 2-3 menit)

## Langkah 2: Jalankan SQL Schema

1. Buka **SQL Editor** di Supabase Dashboard
2. Jalankan file berikut **secara berurutan**:

### 2.1. Schema Database
- Buka file `supabase/schema.sql`
- Copy semua isinya
- Paste ke SQL Editor
- Klik "Run" atau tekan `Ctrl+Enter`
- Pastikan tidak ada error

### 2.2. RLS Policies
- Buka file `supabase/rls_policies.sql`
- Copy semua isinya
- Paste ke SQL Editor
- Klik "Run"
- Pastikan tidak ada error

### 2.3. Storage Setup
- Buka file `supabase/storage_setup.sql`
- Copy semua isinya
- Paste ke SQL Editor
- Klik "Run"
- Pastikan tidak ada error

## Langkah 3: Verifikasi Setup

### 3.1. Cek Tabel
Jalankan query berikut di SQL Editor:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Pastikan semua tabel muncul:
- cabang
- pengguna
- peran
- dokter
- perawat
- pasien
- layanan
- obat
- stok_obat
- transaksi
- transaksi_layanan
- transaksi_obat
- fee_dokter
- jasa_perawat
- purchase_order
- purchase_order_detail
- audit_log

### 3.2. Cek Peran
```sql
SELECT * FROM peran;
```

Harus ada 4 peran:
- super_admin
- owner
- kasir
- gudang

### 3.3. Cek Storage Bucket
1. Buka **Storage** di sidebar
2. Pastikan ada bucket `logo-cabang`
3. Pastikan bucket tersebut **Public**

## Langkah 4: Setup User Pertama (Super Admin)

### 4.1. Buat User di Supabase Auth

1. Buka **Authentication** > **Users** di sidebar
2. Klik "Add user" > "Create new user"
3. Isi:
   - **Email**: `admin@example.com` (atau email Anda)
   - **Password**: Buat password yang kuat
   - **Auto Confirm User**: ✅ Centang
4. Klik "Create user"
5. **Copy User ID** (UUID) - akan digunakan di langkah berikutnya

### 4.2. Insert User ke Tabel Pengguna

Jalankan query berikut di SQL Editor (ganti `USER_ID_DARI_AUTH` dengan User ID yang dicopy):

```sql
INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
VALUES (
    'USER_ID_DARI_AUTH',  -- Ganti dengan User ID dari Auth
    'admin@example.com',  -- Ganti dengan email yang sama
    'Super Admin',
    (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    NULL  -- Super admin tidak punya cabang_id
);
```

### 4.3. Verifikasi User

```sql
SELECT 
    p.id,
    p.email,
    p.nama_lengkap,
    r.nama_peran,
    p.cabang_id
FROM pengguna p
JOIN peran r ON p.peran_id = r.id
WHERE p.email = 'admin@example.com';
```

Harus muncul 1 row dengan `nama_peran = 'super_admin'`.

## Langkah 5: Setup Environment Variables

1. Copy file `.env.example` menjadi `.env.local`
2. Buka Supabase Dashboard > **Settings** > **API**
3. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Paste ke file `.env.local`

Contoh `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Langkah 6: Test Koneksi (Opsional)

Jika sudah setup frontend, test koneksi dengan:

```typescript
import { supabase } from '@/supabase/client'

// Test query
const { data, error } = await supabase
  .from('peran')
  .select('*')

console.log('Data:', data)
console.log('Error:', error)
```

## Troubleshooting

### Error: "relation does not exist"
- Pastikan semua file SQL dijalankan secara berurutan
- Pastikan tidak ada error saat menjalankan schema.sql

### Error: "permission denied"
- Pastikan RLS policies sudah dijalankan
- Cek apakah user sudah di-insert ke tabel `pengguna`

### Error: "bucket does not exist"
- Pastikan `storage_setup.sql` sudah dijalankan
- Cek di Storage > Buckets, pastikan `logo-cabang` ada

### Error: "function does not exist"
- Pastikan semua function di `schema.sql` sudah dibuat
- Cek dengan: `SELECT routine_name FROM information_schema.routines WHERE routine_schema = 'public';`

## Next Steps

Setelah setup selesai, lanjutkan ke:
- **STEP 2**: Auth & Role, Super Admin Panel
- **STEP 3**: Owner Panel, Dokter & Perawat
- **STEP 4**: Layanan, Obat, Stok
- **STEP 5**: Transaksi Kasir
- **STEP 6**: Laporan & Dashboard

## Catatan Penting

1. **Jangan hapus atau edit** tabel `peran` setelah setup
2. **Backup database** sebelum melakukan perubahan besar
3. **Test RLS** dengan user berbeda sebelum production
4. **Monitor audit_log** untuk tracking perubahan data
