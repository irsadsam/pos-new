# ✅ Fitur Tambah Cabang Baru dengan User Otomatis

## Fitur Baru

Ketika Super Admin menambah cabang baru, sistem akan **OTOMATIS** membuat:
1. ✅ **Cabang** di tabel `cabang`
2. ✅ **User Owner** di Supabase Auth dan tabel `pengguna`
3. ✅ **User Kasir** di Supabase Auth dan tabel `pengguna`
4. ✅ **User Admin Gudang** di Supabase Auth dan tabel `pengguna`

**Semua user langsung terdaftar dan siap digunakan untuk login!** 🎉

---

## Cara Menggunakan

### 1. Setup Environment Variable

Tambahkan `SUPABASE_SERVICE_ROLE_KEY` ke file `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

**Cara mendapatkan Service Role Key:**
- Buka Supabase Dashboard → Settings → API
- Copy **service_role** key (secret)
- **PENTING:** Jangan expose key ini di client-side!

### 2. Tambah Cabang Baru

1. Login sebagai **Super Admin**
2. Buka menu **Super Admin** → **Tambah Cabang Baru**
3. Isi form:
   - **Data Cabang:**
     - Nama Cabang (wajib)
     - Alamat
     - Telepon
     - Email
     - Status Aktif
   - **Data Owner:**
     - Email Owner (wajib)
     - Password Owner (wajib, minimal 6 karakter)
     - Nama Lengkap Owner (wajib)
   - **Data Kasir:**
     - Email Kasir (wajib)
     - Password Kasir (wajib, minimal 6 karakter)
     - Nama Lengkap Kasir (wajib)
   - **Data Admin Gudang:**
     - Email Admin Gudang (wajib)
     - Password Admin Gudang (wajib, minimal 6 karakter)
     - Nama Lengkap Admin Gudang (wajib)
4. Klik **"Simpan"**
5. Sistem akan otomatis:
   - Membuat cabang di database
   - Membuat 3 user di Supabase Auth
   - Insert 3 user ke tabel `pengguna`
   - Link user ke cabang yang baru dibuat

### 3. Test Login

Setelah cabang dibuat, user bisa langsung login:
- Owner: Login dengan email & password Owner
- Kasir: Login dengan email & password Kasir
- Admin Gudang: Login dengan email & password Admin Gudang

---

## File yang Dibuat/Diupdate

### 1. `src/cabang/userService.ts` (BARU)
- Service untuk create user di Supabase Auth dan tabel `pengguna`
- Menggunakan API route untuk security

### 2. `src/app/api/admin/create-user/route.ts` (BARU)
- API route untuk create user (menggunakan service_role key)
- Hanya bisa diakses dari server-side

### 3. `src/cabang/cabangService.ts` (UPDATE)
- Menambahkan function `createCabangWithUsers()`
- Create cabang dan user sekaligus

### 4. `src/app/super-admin/cabang/tambah/page.tsx` (UPDATE)
- Form lengkap dengan input untuk Owner, Kasir, dan Admin Gudang
- UI dengan color coding (blue untuk Owner, green untuk Kasir, yellow untuk Admin Gudang)

---

## Keamanan

✅ **Service Role Key hanya digunakan di server-side (API route)**
✅ **Client tidak pernah mengakses service_role key**
✅ **Semua user dibuat dengan `email_confirm: true` (auto confirm)**
✅ **Rollback otomatis jika ada error (delete user dari Auth jika gagal)**

---

## Error Handling

Jika ada error saat membuat user:
- User yang sudah dibuat di Auth akan di-rollback (dihapus)
- Error message akan ditampilkan di form
- Cabang tetap dibuat (jika cabang berhasil dibuat sebelum error)

**Contoh error:**
- Email sudah terdaftar → Error: "Email sudah digunakan"
- Password terlalu pendek → Error: "Password minimal 6 karakter"
- Peran tidak ditemukan → Error: "Peran tidak ditemukan"

---

## Troubleshooting

### Error: "SUPABASE_SERVICE_ROLE_KEY is not defined"
- ✅ Pastikan `SUPABASE_SERVICE_ROLE_KEY` sudah ditambahkan ke `.env.local`
- ✅ Restart development server setelah menambahkan key

### Error: "Gagal membuat user di Auth"
- ✅ Cek apakah email sudah terdaftar
- ✅ Cek format email valid
- ✅ Cek password minimal 6 karakter

### Error: "Peran tidak ditemukan"
- ✅ Pastikan database sudah di-setup (`schema.sql` sudah dijalankan)
- ✅ Pastikan tabel `peran` sudah ada dan berisi data

### User tidak bisa login setelah dibuat
- ✅ Cek apakah user sudah di-insert ke tabel `pengguna`
- ✅ Cek `status_aktif = true` di tabel `pengguna`
- ✅ Cek email dan password benar
- ✅ Cek apakah user sudah confirmed di Supabase Auth

### User Tidak Muncul Setelah Dibuat
1. **Cek Console Browser:**
   - Buka DevTools (F12) → Console
   - Lihat log untuk error message
   - Error akan menunjukkan user mana yang gagal

2. **Cek Server Log:**
   - Lihat terminal dimana `npm run dev` berjalan
   - Cari log dengan emoji: ✅ (success) atau ❌ (error)

3. **Cek Error Message di Form:**
   - Jika ada error, akan muncul di form
   - Error akan detail: "Owner: ...", "Kasir: ...", "Admin Gudang: ..."

4. **Cek SUPABASE_SERVICE_ROLE_KEY:**
   ```bash
   # Pastikan key sudah ada di .env.local
   # Restart server setelah menambahkan key
   ```

5. **Test API Route Manual:**
   - Buka Network tab di DevTools
   - Lihat request ke `/api/admin/create-user`
   - Cek response untuk error detail

---

## Verifikasi

Setelah membuat cabang, verifikasi dengan query SQL:

```sql
-- 1. Cek cabang
SELECT * FROM cabang ORDER BY created_at DESC LIMIT 1;

-- 2. Cek user yang dibuat (ganti 'Nama Cabang' dengan nama cabang yang baru dibuat)
SELECT 
    p.id,
    p.email,
    p.nama_lengkap,
    r.nama_peran,
    c.nama_cabang,
    p.status_aktif,
    p.created_at
FROM pengguna p
JOIN peran r ON p.peran_id = r.id
LEFT JOIN cabang c ON p.cabang_id = c.id
WHERE c.nama_cabang = 'Nama Cabang'  -- GANTI dengan nama cabang Anda
ORDER BY r.nama_peran;
```

**Harus muncul 3 user: Owner, Kasir, dan Admin Gudang.**

### Verifikasi di Supabase Auth

1. Buka **Supabase Dashboard** → **Authentication** → **Users**
2. Cek apakah ada 3 user baru dengan email yang sesuai
3. User harus sudah **confirmed** (tidak perlu verifikasi email)

### Jika User Tidak Muncul

1. **Cek Console Browser (F12):**
   - Lihat log untuk error
   - Cek Network tab untuk request yang gagal

2. **Cek Terminal/Server Log:**
   - Lihat log dari development server
   - Cari error message yang spesifik

3. **Cek Error di Form:**
   - Jika ada error message di form, baca detail errornya
   - Error akan menunjukkan user mana yang gagal dibuat

4. **Cek Database:**
   ```sql
   -- Cek apakah cabang sudah dibuat
   SELECT * FROM cabang ORDER BY created_at DESC LIMIT 1;
   
   -- Cek apakah ada user yang dibuat (meskipun tidak lengkap)
   SELECT 
       p.email,
       r.nama_peran,
       p.status_aktif
   FROM pengguna p
   JOIN peran r ON p.peran_id = r.id
   ORDER BY p.created_at DESC
   LIMIT 5;
   ```

---

## Fitur Tambahan yang Bisa Dikembangkan

1. **Generate Password Otomatis:**
   - Generate password random untuk user
   - Kirim password via email

2. **Edit User:**
   - Super Admin bisa edit user yang sudah dibuat
   - Reset password user

3. **Delete User:**
   - Super Admin bisa delete user
   - Hapus dari Auth dan database

---

**Fitur sudah siap digunakan!** 🎉

Setelah setup `SUPABASE_SERVICE_ROLE_KEY`, Super Admin bisa langsung membuat cabang baru dengan user otomatis.
