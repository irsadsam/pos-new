# Perbaikan RLS Policies

## Masalah yang Ditemukan dan Diperbaiki

### 1. ✅ Policy Tabel CABANG - Error: column "cabang_id" does not exist

**Masalah:**
```sql
-- SALAH
CREATE POLICY "User baca cabang sendiri"
    ON cabang FOR SELECT
    USING (
        is_super_admin() OR
        cabang_id = get_user_cabang_id()  -- ❌ ERROR: cabang tidak punya kolom cabang_id
    );
```

**Perbaikan:**
```sql
-- BENAR
CREATE POLICY "User baca cabang sendiri"
    ON cabang FOR SELECT
    USING (
        is_super_admin() OR
        id = get_user_cabang_id()  -- ✅ Menggunakan id (bukan cabang_id)
    );
```

**Penjelasan:**
- Tabel `cabang` tidak punya kolom `cabang_id`
- Tabel `cabang` punya kolom `id` sebagai primary key
- User punya `cabang_id` di tabel `pengguna` yang merujuk ke `cabang.id`
- Jadi policy harus membandingkan `cabang.id` dengan `get_user_cabang_id()`

### 2. ✅ Policy Tabel PENGGUNA - Referensi peran_id di subquery

**Status:** Sudah benar
- Dalam `WITH CHECK`, kita bisa langsung menggunakan nama kolom tanpa prefix
- `peran_id` merujuk ke kolom dari row yang sedang di-insert/update
- Tidak perlu prefix `pengguna.` karena dalam scope yang sama

## File yang Diperbaiki

- `supabase/rls_policies.sql` - Baris 96: Mengubah `cabang_id` menjadi `id` untuk tabel `cabang`

## Cara Test

Setelah menjalankan file `rls_policies.sql`, test dengan query berikut:

```sql
-- Test 1: Cek apakah policy untuk cabang sudah benar
SELECT * FROM cabang;

-- Test 2: Cek apakah helper functions bekerja
SELECT is_super_admin();
SELECT get_user_cabang_id();
SELECT get_user_peran();

-- Test 3: Cek apakah semua policies sudah dibuat
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

## Catatan

- Pastikan file `schema.sql` sudah dijalankan sebelum `rls_policies.sql`
- Pastikan user sudah di-insert ke tabel `pengguna` sebelum test RLS
- Untuk test RLS, gunakan user yang sudah login via Supabase Auth

## Status

✅ **SEMUA MASALAH SUDAH DIPERBAIKI**

File `rls_policies.sql` sekarang sudah benar dan siap digunakan.
