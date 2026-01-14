# Panduan Setup User untuk Login

## Cara Setup User Pertama (Super Admin)

### Langkah 1: Buat User di Supabase Auth

1. Buka **Supabase Dashboard** → Project Anda
2. Buka menu **Authentication** → **Users** (di sidebar kiri)
3. Klik tombol **"Add user"** → Pilih **"Create new user"**
4. Isi form:
   - **Email**: `admin@example.com` (atau email Anda)
   - **Password**: Buat password yang kuat (minimal 8 karakter)
   - **Auto Confirm User**: ✅ **CENTANG** (penting!)
5. Klik **"Create user"**
6. **COPY User ID** (UUID) - akan digunakan di langkah berikutnya
   - User ID terlihat di kolom "UUID" atau bisa klik user yang baru dibuat

### Langkah 2: Insert User ke Tabel Pengguna

1. Buka **SQL Editor** di Supabase Dashboard
2. Jalankan query berikut (ganti dengan data yang sesuai):

```sql
-- Ganti USER_ID_DARI_AUTH dengan User ID yang dicopy dari langkah 1
-- Ganti EMAIL dengan email yang sama dengan yang digunakan di Auth

INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
VALUES (
    'USER_ID_DARI_AUTH',  -- User ID dari Supabase Auth (UUID)
    'admin@example.com',  -- Email yang sama dengan Auth
    'Super Admin',
    (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    NULL  -- Super admin tidak punya cabang_id
);
```

**Contoh:**
```sql
INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
VALUES (
    '123e4567-e89b-12d3-a456-426614174000',  -- Ganti dengan UUID dari Auth
    'admin@klinik.com',
    'Super Admin',
    (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    NULL
);
```

3. Klik **"Run"** atau tekan `Ctrl+Enter`
4. Pastikan tidak ada error

### Langkah 3: Verifikasi User

Jalankan query berikut untuk memverifikasi:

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

Harus muncul 1 row dengan:
- `nama_peran` = `'super_admin'`
- `cabang_id` = `NULL`
- `status_aktif` = `true`

---

## Cara Setup User Owner (Setelah Ada Cabang)

### Langkah 1: Buat Cabang Terlebih Dahulu

1. Login sebagai Super Admin
2. Buat cabang baru di Super Admin Panel
3. **COPY Cabang ID** (akan digunakan di langkah berikutnya)

### Langkah 2: Buat User di Supabase Auth

1. Buka **Authentication** → **Users**
2. Klik **"Add user"** → **"Create new user"**
3. Isi:
   - **Email**: `owner@cabang1.com` (contoh)
   - **Password**: Buat password
   - **Auto Confirm User**: ✅ **CENTANG**
4. Klik **"Create user"**
5. **COPY User ID**

### Langkah 3: Insert User ke Tabel Pengguna

Jalankan query berikut di SQL Editor:

```sql
-- Ganti dengan data yang sesuai
INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
VALUES (
    'USER_ID_DARI_AUTH',  -- User ID dari Auth
    'owner@cabang1.com',  -- Email
    'Owner Cabang 1',
    (SELECT id FROM peran WHERE nama_peran = 'owner'),
    'CABANG_ID_DARI_CABANG'  -- ID cabang yang sudah dibuat
);
```

---

## Cara Setup User Kasir

Sama seperti Owner, tapi dengan peran `'kasir'`:

```sql
INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
VALUES (
    'USER_ID_DARI_AUTH',
    'kasir@cabang1.com',
    'Kasir Cabang 1',
    (SELECT id FROM peran WHERE nama_peran = 'kasir'),
    'CABANG_ID_DARI_CABANG'
);
```

---

## Cara Setup User Admin Gudang

Sama seperti Owner, tapi dengan peran `'gudang'`:

```sql
INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
VALUES (
    'USER_ID_DARI_AUTH',
    'gudang@cabang1.com',
    'Admin Gudang Cabang 1',
    (SELECT id FROM peran WHERE nama_peran = 'gudang'),
    'CABANG_ID_DARI_CABANG'
);
```

---

## Catatan Penting

### 1. User ID Harus Sama
- `pengguna.id` **HARUS SAMA** dengan `auth.users.id`
- Jika berbeda, login akan gagal

### 2. Auto Confirm User
- **WAJIB** centang "Auto Confirm User" saat membuat user di Auth
- Jika tidak, user tidak bisa login langsung

### 3. Status Aktif
- Default `status_aktif = true`
- Jika `status_aktif = false`, user tidak bisa login (akan di-logout otomatis)

### 4. Cabang ID
- **Super Admin**: `cabang_id = NULL`
- **Owner, Kasir, Gudang**: `cabang_id` wajib diisi (ID cabang yang sudah dibuat)

### 5. Peran ID
- Ambil dari tabel `peran` berdasarkan `nama_peran`
- Peran yang tersedia:
  - `'super_admin'`
  - `'owner'`
  - `'kasir'`
  - `'gudang'`

---

## Troubleshooting

### Error: "Data pengguna tidak ditemukan"
- Pastikan user sudah di-insert ke tabel `pengguna`
- Pastikan `pengguna.id` sama dengan `auth.users.id`

### Error: "Akun Anda tidak aktif"
- Cek `status_aktif` di tabel `pengguna`
- Update menjadi `true`:
  ```sql
  UPDATE pengguna SET status_aktif = true WHERE id = 'USER_ID';
  ```

### Error: Login gagal
- Pastikan email & password benar
- Pastikan "Auto Confirm User" sudah dicentang
- Pastikan user sudah di-insert ke tabel `pengguna`

### User tidak muncul di aplikasi
- Pastikan RLS policies sudah dijalankan
- Pastikan user memiliki `cabang_id` yang benar (kecuali super admin)

---

## Quick Setup Script

Untuk memudahkan, gunakan script berikut (ganti dengan data Anda):

```sql
-- ====================================================
-- QUICK SETUP: Super Admin
-- ====================================================
-- 1. Buat user di Supabase Auth dulu (via Dashboard)
-- 2. Copy User ID dari Auth
-- 3. Jalankan query ini (ganti USER_ID dan EMAIL)

INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
VALUES (
    'USER_ID_DARI_AUTH',  -- GANTI INI
    'admin@example.com',  -- GANTI INI
    'Super Admin',
    (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
    NULL
);

-- Verifikasi
SELECT 
    p.email,
    p.nama_lengkap,
    r.nama_peran,
    p.status_aktif
FROM pengguna p
JOIN peran r ON p.peran_id = r.id
WHERE p.email = 'admin@example.com';  -- GANTI INI
```

---

## Setelah Setup User

1. Buka aplikasi di `http://localhost:3000`
2. Klik "Masuk" atau langsung ke `/login`
3. Login dengan email & password yang sudah dibuat
4. Akan redirect otomatis berdasarkan role:
   - Super Admin → `/super-admin`
   - Owner → `/dashboard`
   - Kasir → `/kasir`
   - Gudang → `/gudang`

---

## Tips

1. **Gunakan email yang mudah diingat** untuk testing
2. **Password kuat** untuk production
3. **Simpan User ID** untuk referensi
4. **Test login** setelah setup
5. **Buat user untuk setiap role** untuk testing lengkap

---

**Selamat! User sudah siap untuk login.** 🎉
