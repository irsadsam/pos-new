# Debug: User Tidak Muncul Setelah Create Cabang

## Checklist Debugging

### 1. Cek Environment Variable

```bash
# Pastikan file .env.local ada dan berisi:
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # PENTING!
```

**Cek di terminal:**
```bash
# Jika menggunakan Next.js, pastikan key ter-load
echo $SUPABASE_SERVICE_ROLE_KEY
```

### 2. Cek Console Browser

1. Buka **DevTools** (F12)
2. Buka tab **Console**
3. Lihat log dengan emoji:
   - ✅ = Success
   - ❌ = Error
   - 🔄 = In Progress

**Contoh log yang benar:**
```
✅ Cabang berhasil dibuat: abc123
🔄 Membuat user Owner...
✅ Owner berhasil dibuat: owner@cabang.com
🔄 Membuat user Kasir...
✅ Kasir berhasil dibuat: kasir@cabang.com
🔄 Membuat user Admin Gudang...
✅ Admin Gudang berhasil dibuat: gudang@cabang.com
✅ Semua user berhasil dibuat!
```

### 3. Cek Network Tab

1. Buka **DevTools** → **Network**
2. Filter: **Fetch/XHR**
3. Cari request ke `/api/admin/create-user`
4. Klik request → **Response**
5. Lihat error message jika ada

**Error yang mungkin muncul:**
- `SUPABASE_SERVICE_ROLE_KEY tidak dikonfigurasi` → Tambahkan ke `.env.local`
- `Gagal membuat user di Auth: ...` → Cek email sudah terdaftar atau format salah
- `Peran tidak ditemukan` → Cek database sudah di-setup

### 4. Cek Server Log (Terminal)

Lihat terminal dimana `npm run dev` berjalan:

**Log yang benar:**
```
🔄 Creating user: { email: 'owner@cabang.com', peran: 'owner', cabang_id: '...' }
🔄 Creating user in Supabase Auth...
✅ User created in Auth: abc123
🔄 Getting peran_id for: owner
✅ Peran found: xyz789
🔄 Inserting to pengguna table...
✅ User created successfully: abc123
```

**Error yang mungkin:**
```
❌ SUPABASE_SERVICE_ROLE_KEY tidak ditemukan!
❌ Auth error: User already registered
❌ Peran error: ...
❌ Pengguna error: ...
```

### 5. Cek Database

```sql
-- 1. Cek cabang terbaru
SELECT 
    id,
    nama_cabang,
    status_aktif,
    created_at
FROM cabang
ORDER BY created_at DESC
LIMIT 1;

-- 2. Cek user yang dibuat untuk cabang tersebut
-- Ganti 'CABANG_ID' dengan id dari query di atas
SELECT 
    p.id,
    p.email,
    p.nama_lengkap,
    r.nama_peran,
    p.status_aktif,
    p.created_at
FROM pengguna p
JOIN peran r ON p.peran_id = r.id
WHERE p.cabang_id = 'CABANG_ID'  -- GANTI dengan id cabang
ORDER BY r.nama_peran;

-- 3. Cek apakah ada user di Auth tapi tidak di pengguna
-- (Ini berarti error saat insert ke pengguna)
SELECT 
    au.id,
    au.email,
    au.email_confirmed_at,
    au.created_at
FROM auth.users au
WHERE au.email IN (
    'owner@cabang.com',  -- GANTI dengan email yang diisi
    'kasir@cabang.com',
    'gudang@cabang.com'
)
AND NOT EXISTS (
    SELECT 1 FROM pengguna p WHERE p.id = au.id
);
```

### 6. Test API Route Manual

Buka browser console dan jalankan:

```javascript
// Test create user
fetch('/api/admin/create-user', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'test123',
    nama_lengkap: 'Test User',
    peran: 'owner',
    cabang_id: 'CABANG_ID',  // GANTI dengan id cabang
  }),
})
.then(res => res.json())
.then(data => console.log('Response:', data))
.catch(err => console.error('Error:', err));
```

**Response yang benar:**
```json
{
  "success": true,
  "user": {
    "authUser": { ... },
    "pengguna": { ... }
  }
}
```

**Response error:**
```json
{
  "error": "Error message here"
}
```

## Solusi Berdasarkan Error

### Error: "SUPABASE_SERVICE_ROLE_KEY tidak dikonfigurasi"
1. Tambahkan `SUPABASE_SERVICE_ROLE_KEY` ke `.env.local`
2. Restart development server
3. Coba lagi

### Error: "User already registered"
- Email sudah terdaftar di Supabase Auth
- Gunakan email yang berbeda
- Atau hapus user lama dari Auth

### Error: "Peran tidak ditemukan"
1. Pastikan `schema.sql` sudah dijalankan
2. Cek tabel `peran`:
   ```sql
   SELECT * FROM peran;
   ```
   Harus ada: `super_admin`, `owner`, `kasir`, `gudang`

### Error: "Gagal membuat user di database"
- Cek RLS policies sudah dijalankan
- Cek apakah `pengguna` table sudah ada
- Cek error detail di server log

### User Berhasil Dibuat Tapi Tidak Bisa Login
1. Cek `status_aktif = true`:
   ```sql
   SELECT email, status_aktif FROM pengguna WHERE email = 'user@example.com';
   ```

2. Cek user confirmed di Auth:
   - Supabase Dashboard → Authentication → Users
   - Cek `email_confirmed_at` tidak null

3. Cek password benar (tidak ada typo)

## Tips

1. **Selalu cek Console Browser** untuk error message
2. **Selalu cek Server Log** untuk detail error
3. **Gunakan email unik** untuk setiap user
4. **Password minimal 6 karakter**
5. **Restart server** setelah update `.env.local`

---

**Jika masih error setelah semua checklist, kirimkan:**
1. Error message dari Console Browser
2. Error message dari Server Log
3. Response dari Network tab
4. Hasil query SQL verifikasi
