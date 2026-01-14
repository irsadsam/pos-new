# Troubleshooting: User Tidak Muncul

## Masalah: Query Verifikasi Tidak Mengembalikan Row

Jika query verifikasi tidak mengembalikan row, berarti user belum di-insert ke tabel `pengguna`.

### Langkah 1: Cek Apakah User Sudah Ada di Supabase Auth

Jalankan query berikut di SQL Editor:

```sql
-- Cek semua user di Supabase Auth
SELECT 
    id,
    email,
    email_confirmed_at,
    created_at
FROM auth.users
ORDER BY created_at DESC;
```

**Jika tidak ada user:**
- Buat user dulu di Supabase Dashboard → Authentication → Users
- Pastikan "Auto Confirm User" dicentang

**Jika sudah ada user:**
- Copy `id` (UUID) dari hasil query
- Lanjut ke Langkah 2

### Langkah 2: Cek Apakah User Sudah di Tabel Pengguna

```sql
-- Cek semua user di tabel pengguna
SELECT 
    p.id,
    p.email,
    p.nama_lengkap,
    r.nama_peran,
    p.cabang_id,
    p.status_aktif
FROM pengguna p
LEFT JOIN peran r ON p.peran_id = r.id
ORDER BY p.created_at DESC;
```

**Jika tabel kosong:**
- User belum di-insert ke tabel `pengguna`
- Lanjut ke Langkah 3

**Jika ada user tapi email berbeda:**
- Gunakan email yang benar di query verifikasi

### Langkah 3: Insert User ke Tabel Pengguna

**PENTING:** Pastikan Anda sudah:
1. ✅ Membuat user di Supabase Auth
2. ✅ Copy User ID (UUID) dari Auth
3. ✅ Copy email yang sama

Jalankan query berikut (ganti dengan data Anda):

```sql
-- GANTI dengan data Anda:
-- 1. USER_ID_DARI_AUTH = UUID dari auth.users
-- 2. EMAIL = Email yang sama dengan auth.users

INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
VALUES (
    'USER_ID_DARI_AUTH',  -- GANTI: UUID dari auth.users
    'EMAIL_DARI_AUTH',    -- GANTI: Email yang sama
    'Super Admin',
    (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    NULL
)
ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    nama_lengkap = EXCLUDED.nama_lengkap,
    peran_id = EXCLUDED.peran_id,
    cabang_id = EXCLUDED.cabang_id;
```

**Contoh Lengkap:**

```sql
-- 1. Cek user di Auth dulu
SELECT id, email FROM auth.users WHERE email = 'admin@example.com';

-- 2. Copy UUID dari hasil query di atas, misalnya: '123e4567-e89b-12d3-a456-426614174000'
-- 3. Insert ke tabel pengguna
INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
VALUES (
    '123e4567-e89b-12d3-a456-426614174000',  -- UUID dari auth.users
    'admin@example.com',                      -- Email yang sama
    'Super Admin',
    (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    NULL
);
```

### Langkah 4: Verifikasi Lagi

Setelah insert, jalankan query verifikasi:

```sql
SELECT 
    p.id,
    p.email,
    p.nama_lengkap,
    r.nama_peran,
    p.cabang_id,
    p.status_aktif
FROM pengguna p
JOIN peran r ON p.peran_id = r.id
WHERE p.email = 'admin@example.com';  -- Ganti dengan email Anda
```

**Harus muncul 1 row!**

---

## Script Lengkap untuk Setup User Pertama

Jalankan script berikut secara berurutan:

```sql
-- ====================================================
-- STEP 1: Cek apakah peran sudah ada
-- ====================================================
SELECT * FROM peran;
-- Harus ada 4 peran: super_admin, owner, kasir, gudang

-- ====================================================
-- STEP 2: Cek user di Supabase Auth
-- ====================================================
SELECT 
    id,
    email,
    email_confirmed_at,
    created_at
FROM auth.users
ORDER BY created_at DESC;

-- ====================================================
-- STEP 3: Copy UUID dari hasil query di atas
-- Ganti USER_ID_DARI_AUTH dan EMAIL dengan data Anda
-- ====================================================
INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
VALUES (
    'USER_ID_DARI_AUTH',  -- GANTI: UUID dari auth.users
    'EMAIL_DARI_AUTH',    -- GANTI: Email yang sama
    'Super Admin',
    (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    NULL
);

-- ====================================================
-- STEP 4: Verifikasi
-- ====================================================
SELECT 
    p.id,
    p.email,
    p.nama_lengkap,
    r.nama_peran,
    p.cabang_id,
    p.status_aktif
FROM pengguna p
JOIN peran r ON p.peran_id = r.id
WHERE p.email = 'EMAIL_DARI_AUTH';  -- GANTI: Email Anda

-- Harus muncul 1 row dengan:
-- - nama_peran = 'super_admin'
-- - cabang_id = NULL
-- - status_aktif = true
```

---

## Error yang Mungkin Terjadi

### Error: "duplicate key value violates unique constraint"
- User sudah ada di tabel `pengguna`
- Gunakan query UPDATE atau hapus dulu:

```sql
-- Update user yang sudah ada
UPDATE pengguna
SET 
    email = 'admin@example.com',
    nama_lengkap = 'Super Admin',
    peran_id = (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    cabang_id = NULL,
    status_aktif = true
WHERE id = 'USER_ID_DARI_AUTH';
```

### Error: "foreign key constraint"
- Peran tidak ditemukan
- Pastikan tabel `peran` sudah diisi (sudah otomatis dari schema.sql)

```sql
-- Cek peran
SELECT * FROM peran;
-- Harus ada 4 peran
```

### Error: "null value in column"
- Pastikan semua field required diisi
- `id`, `email`, `nama_lengkap`, `peran_id` wajib diisi

---

## Quick Fix: Setup User dari Awal

Jika masih bingung, ikuti langkah ini:

```sql
-- 1. Cek user di Auth
SELECT id, email FROM auth.users LIMIT 1;

-- 2. Copy hasilnya, misalnya:
--    id: '123e4567-e89b-12d3-a456-426614174000'
--    email: 'admin@example.com'

-- 3. Insert ke pengguna (ganti dengan data dari langkah 2)
INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
SELECT 
    au.id,
    au.email,
    'Super Admin',
    (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    NULL
FROM auth.users au
WHERE au.email = 'admin@example.com'  -- Ganti dengan email Anda
AND NOT EXISTS (
    SELECT 1 FROM pengguna p WHERE p.id = au.id
);

-- 4. Verifikasi
SELECT 
    p.email,
    p.nama_lengkap,
    r.nama_peran
FROM pengguna p
JOIN peran r ON p.peran_id = r.id
WHERE p.email = 'admin@example.com';  -- Ganti dengan email Anda
```

---

## Setelah Berhasil

Jika query verifikasi sudah mengembalikan 1 row, berarti user sudah siap untuk login!

1. Buka aplikasi di `http://localhost:3000`
2. Klik "Masuk" atau ke `/login`
3. Login dengan email & password yang sudah dibuat
4. Akan redirect ke `/super-admin` (jika Super Admin)

---

**Jika masih error, kirimkan:**
1. Hasil query `SELECT * FROM auth.users;`
2. Hasil query `SELECT * FROM pengguna;`
3. Error message yang muncul
