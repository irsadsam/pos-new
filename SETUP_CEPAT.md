# 🚀 Setup Cepat - Aplikasi Bisa Dibuka

## Langkah 1: Buat File .env.local

**PENTING:** File ini WAJIB dibuat agar aplikasi bisa connect ke Supabase!

1. Buat file baru dengan nama `.env.local` di **root folder** project (sama level dengan `package.json`)

2. Isi dengan format berikut (ganti dengan data dari Supabase Anda):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

3. **Cara mendapatkan URL dan Key:**
   - Buka **Supabase Dashboard** → Project Anda
   - Klik **Settings** (ikon gear) → **API**
   - Copy **Project URL** → paste ke `NEXT_PUBLIC_SUPABASE_URL`
   - Copy **anon public** key → paste ke `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Langkah 2: Setup Database

1. Buka **Supabase Dashboard** → **SQL Editor**

2. Jalankan file SQL secara berurutan:
   - `supabase/schema.sql` (buat tabel)
   - `supabase/rls_policies.sql` (setup security)
   - `supabase/storage_setup.sql` (setup storage untuk logo)

3. **Verifikasi:**
   ```sql
   SELECT * FROM peran;
   -- Harus muncul 4 peran: super_admin, owner, kasir, gudang
   ```

## Langkah 3: Setup User Pertama

1. **Buat user di Supabase Auth:**
   - Buka **Authentication** → **Users**
   - Klik **"Add user"** → **"Create new user"**
   - Isi email & password
   - ✅ **CENTANG "Auto Confirm User"** (penting!)
   - Klik **"Create user"**
   - **COPY User ID** (UUID)

2. **Insert user ke tabel pengguna:**
   - Buka **SQL Editor**
   - Jalankan query ini (ganti dengan UUID dan email Anda):

   ```sql
   INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
   VALUES (
       'USER_ID_DARI_AUTH',  -- Ganti dengan UUID dari Auth
       'admin@example.com',  -- Ganti dengan email yang sama
       'Super Admin',
       (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
       NULL
   );
   ```

3. **Verifikasi:**
   ```sql
   SELECT 
       p.email,
       p.nama_lengkap,
       r.nama_peran
   FROM pengguna p
   JOIN peran r ON p.peran_id = r.id;
   ```

## Langkah 4: Install Dependencies & Run

```bash
# Install dependencies (jika belum)
npm install

# Run development server
npm run dev
```

## Langkah 5: Test Aplikasi

1. Buka browser: `http://localhost:3000`
2. Akan redirect ke `/login`
3. Login dengan email & password yang sudah dibuat
4. Jika Super Admin → redirect ke `/super-admin`
5. Jika Owner/Kasir/Gudang → redirect ke `/dashboard`

---

## Troubleshooting

### Error: "Missing Supabase environment variables"
- ✅ Pastikan file `.env.local` sudah dibuat
- ✅ Pastikan nama variable benar: `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- ✅ Restart development server setelah membuat `.env.local`

### Dashboard Blank / Loading Terus
- ✅ Pastikan user sudah di-insert ke tabel `pengguna`
- ✅ Pastikan `status_aktif = true` di tabel `pengguna`
- ✅ Cek Console browser (F12) untuk error
- ✅ Pastikan `.env.local` sudah benar

### Error: "Data pengguna tidak ditemukan"
- ✅ Pastikan user sudah di-insert ke tabel `pengguna`
- ✅ Pastikan `pengguna.id` sama dengan `auth.users.id`
- ✅ Lihat `supabase/SETUP_USER_LOGIN.md` untuk panduan lengkap

### Error: "Invalid API key"
- ✅ Pastikan key yang di-copy adalah **anon public** key (bukan service_role!)
- ✅ Pastikan tidak ada spasi di key
- ✅ Pastikan URL dan key dari project yang benar

---

## Checklist Setup

- [ ] File `.env.local` sudah dibuat dengan URL dan Key yang benar
- [ ] Database schema sudah dijalankan (`schema.sql`)
- [ ] RLS policies sudah dijalankan (`rls_policies.sql`)
- [ ] Storage setup sudah dijalankan (`storage_setup.sql`)
- [ ] User sudah dibuat di Supabase Auth
- [ ] User sudah di-insert ke tabel `pengguna`
- [ ] Dependencies sudah di-install (`npm install`)
- [ ] Development server sudah running (`npm run dev`)
- [ ] Bisa login dan redirect ke dashboard

---

**Setelah semua checklist selesai, aplikasi akan bisa dibuka dan digunakan!** 🎉
