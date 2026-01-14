-- ====================================================
-- QUICK SETUP USER - Script Lengkap
-- Jalankan script ini untuk setup user pertama
-- ====================================================

-- STEP 1: Cek apakah peran sudah ada
SELECT 'Cek Peran:' as info;
SELECT * FROM peran;
-- Harus ada 4 peran: super_admin, owner, kasir, gudang

-- STEP 2: Cek user di Supabase Auth
SELECT 'Cek User di Auth:' as info;
SELECT 
    id,
    email,
    email_confirmed_at,
    created_at
FROM auth.users
ORDER BY created_at DESC;

-- STEP 3: Insert user ke tabel pengguna
-- GANTI 'USER_ID_DARI_AUTH' dan 'EMAIL_DARI_AUTH' dengan data dari STEP 2
-- Atau gunakan script otomatis di bawah

-- ====================================================
-- SCRIPT OTOMATIS: Insert user pertama dari Auth
-- ====================================================
-- Script ini akan mengambil user pertama dari auth.users
-- dan insert ke tabel pengguna sebagai Super Admin

INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
SELECT 
    au.id,
    au.email,
    'Super Admin',
    (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    NULL
FROM auth.users au
WHERE NOT EXISTS (
    SELECT 1 FROM pengguna p WHERE p.id = au.id
)
ORDER BY au.created_at ASC
LIMIT 1;

-- STEP 4: Verifikasi
SELECT 'Verifikasi User:' as info;
SELECT 
    p.id,
    p.email,
    p.nama_lengkap,
    r.nama_peran,
    p.cabang_id,
    p.status_aktif
FROM pengguna p
JOIN peran r ON p.peran_id = r.id
ORDER BY p.created_at DESC;

-- ====================================================
-- ALTERNATIF: Insert Manual (jika script otomatis tidak bekerja)
-- ====================================================
-- 1. Jalankan query di STEP 2 untuk lihat user di Auth
-- 2. Copy UUID dan email
-- 3. Ganti di query berikut:

/*
INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
VALUES (
    'USER_ID_DARI_AUTH',  -- GANTI: UUID dari auth.users
    'EMAIL_DARI_AUTH',    -- GANTI: Email yang sama
    'Super Admin',
    (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    NULL
);
*/

-- ====================================================
-- UPDATE USER (jika sudah ada tapi salah)
-- ====================================================
/*
UPDATE pengguna
SET 
    email = 'admin@example.com',  -- Ganti dengan email yang benar
    nama_lengkap = 'Super Admin',
    peran_id = (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    cabang_id = NULL,
    status_aktif = true
WHERE id = 'USER_ID_DARI_AUTH';  -- Ganti dengan UUID dari Auth
*/
