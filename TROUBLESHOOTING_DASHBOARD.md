# 🔧 Troubleshooting: Tidak Bisa Masuk Dashboard

## Masalah yang Sudah Diperbaiki

### ✅ Redirect Logic
- **Masalah**: User KASIR dan GUDANG diarahkan ke `/dashboard` padahal seharusnya ke `/kasir` dan `/gudang`
- **Fix**: Semua redirect sekarang menggunakan `getDashboardUrl()` untuk konsistensi
- **File yang diperbaiki**:
  - `src/app/login/page.tsx`
  - `src/app/page.tsx`
  - `src/middleware/withAuth.tsx`
  - `src/app/dashboard/page.tsx` (hanya OWNER yang bisa akses)

## Cara Test

1. **Restart Development Server:**
   ```bash
   # Stop server (Ctrl+C)
   npm run dev
   ```

2. **Clear Browser Cache:**
   - Hard refresh: `Ctrl+Shift+R` atau `Ctrl+F5`
   - Atau buka Incognito/Private window

3. **Test Login dengan Role Berbeda:**
   - **OWNER**: Login → harus redirect ke `/dashboard`
   - **KASIR**: Login → harus redirect ke `/kasir`
   - **GUDANG**: Login → harus redirect ke `/gudang`
   - **SUPER_ADMIN**: Login → harus redirect ke `/super-admin`

## Troubleshooting

### Masalah 1: Redirect Loop
**Gejala**: Halaman terus redirect tanpa henti

**Solusi**:
1. Clear browser cache dan cookies
2. Buka DevTools → Application → Clear storage
3. Restart development server
4. Cek console browser untuk error

### Masalah 2: Tidak Bisa Login
**Gejala**: Error saat login atau tidak ada response

**Cek**:
1. **Console Browser (F12)**:
   - Lihat error di Console tab
   - Cek Network tab untuk request yang gagal

2. **Cek User di Database:**
   ```sql
   SELECT 
       p.id,
       p.email,
       p.nama_lengkap,
       r.nama_peran,
       p.status_aktif,
       p.cabang_id
   FROM pengguna p
   JOIN peran r ON p.peran_id = r.id
   WHERE p.email = 'email_user@example.com';
   ```

3. **Cek .env.local:**
   - Pastikan file sudah dibuat
   - Pastikan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` benar
   - Restart server setelah membuat/update

### Masalah 3: Dashboard Blank / Loading Terus
**Gejala**: Dashboard tidak muncul atau loading spinner terus berputar

**Solusi**:
1. **Cek Console Browser:**
   - Lihat error di Console tab
   - Cek apakah ada error dari Supabase

2. **Cek Network Tab:**
   - Lihat request ke Supabase apakah berhasil
   - Cek status code (harus 200 atau 201)

3. **Cek User Data:**
   - Pastikan user punya `cabang_id` (kecuali SUPER_ADMIN)
   - Pastikan `status_aktif = true`

4. **Cek RLS Policies:**
   - Pastikan RLS policies sudah di-setup dengan benar
   - Cek apakah user punya akses ke data cabang-nya

### Masalah 4: Wrong Dashboard Redirect
**Gejala**: User diarahkan ke dashboard yang salah

**Cek**:
1. **Cek Role User:**
   ```sql
   SELECT 
       p.email,
       r.nama_peran
   FROM pengguna p
   JOIN peran r ON p.peran_id = r.id
   WHERE p.email = 'email_user@example.com';
   ```

2. **Cek getDashboardUrl:**
   - Pastikan role di database sesuai dengan konstanta di `src/utils/constants.ts`
   - Role harus: `owner`, `kasir`, `gudang`, atau `super_admin`

### Masalah 5: Access Denied
**Gejala**: User tidak bisa mengakses halaman tertentu

**Cek**:
1. **Cek withAuth allowedRoles:**
   - Lihat file halaman yang diakses
   - Pastikan role user ada di `allowedRoles`

2. **Cek canAccessRoute:**
   - Pastikan fungsi `canAccessRoute` di `src/auth/roleService.ts` bekerja dengan benar

## Verifikasi Setup

### 1. Cek Environment Variables
```bash
# Pastikan file .env.local ada dan berisi:
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 2. Cek Database Setup
```sql
-- Cek apakah tabel pengguna ada dan berisi data
SELECT COUNT(*) FROM pengguna;

-- Cek apakah user punya cabang_id (kecuali super_admin)
SELECT 
    p.email,
    p.cabang_id,
    r.nama_peran
FROM pengguna p
JOIN peran r ON p.peran_id = r.id
WHERE r.nama_peran != 'super_admin' AND p.cabang_id IS NULL;
```

### 3. Cek RLS Policies
```sql
-- Cek apakah RLS enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('pengguna', 'cabang', 'transaksi');
```

## Log Debugging

Jika masih ada masalah, aktifkan logging di browser console:

1. Buka DevTools (F12)
2. Lihat Console tab untuk error
3. Lihat Network tab untuk request yang gagal
4. Cek apakah ada error dari Supabase

## Status

✅ **Redirect logic sudah diperbaiki!**

Sekarang:
- OWNER → `/dashboard`
- KASIR → `/kasir`
- GUDANG → `/gudang`
- SUPER_ADMIN → `/super-admin`

Jika masih ada masalah, ikuti langkah troubleshooting di atas.

---

**Catatan**: Pastikan untuk restart development server setelah perubahan kode!
