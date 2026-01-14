# Dokumentasi Row Level Security (RLS)

Dokumentasi lengkap untuk semua RLS policies di sistem POS Klinik Multi-Cabang.

## Prinsip Dasar RLS

1. **Super Admin**: Akses penuh ke semua cabang
2. **Owner**: Hanya akses data cabang sendiri
3. **Kasir**: Hanya transaksi cabang sendiri, tidak bisa edit/hapus
4. **Admin Gudang**: Hanya stok cabang sendiri

## Helper Functions

### `is_super_admin()`
Mengecek apakah user saat ini adalah super admin.

### `get_user_cabang_id()`
Mengambil `cabang_id` dari user saat ini. Return `NULL` untuk super admin.

### `get_user_peran()`
Mengambil nama peran user saat ini: `'super_admin'`, `'owner'`, `'kasir'`, atau `'gudang'`.

## Detail Policies per Tabel

### 1. TABEL CABANG

**Super Admin:**
- ✅ SELECT semua cabang
- ✅ INSERT cabang baru
- ✅ UPDATE cabang (termasuk logo_url)
- ✅ DELETE cabang

**Owner/Kasir/Gudang:**
- ✅ SELECT cabang sendiri saja

**Policy:**
- `Super Admin full access cabang` - Full access untuk super admin
- `User baca cabang sendiri` - Baca cabang sendiri untuk user biasa

---

### 2. TABEL PENGGUNA

**Super Admin:**
- ✅ SELECT semua pengguna
- ✅ INSERT/UPDATE/DELETE semua pengguna

**Owner:**
- ✅ SELECT pengguna cabang sendiri
- ✅ INSERT/UPDATE/DELETE pengguna cabang sendiri
- ❌ Tidak bisa membuat super admin

**Semua User:**
- ✅ SELECT data sendiri

**Policy:**
- `Super Admin baca semua pengguna`
- `Owner baca pengguna cabang sendiri`
- `User baca data sendiri`
- `Super Admin kelola semua pengguna`
- `Owner kelola pengguna cabang sendiri`

---

### 3. TABEL DOKTER

**Super Admin:**
- ✅ SELECT semua dokter

**Owner:**
- ✅ SELECT/INSERT/UPDATE/DELETE dokter cabang sendiri

**Kasir:**
- ✅ SELECT dokter aktif cabang sendiri saja (untuk dropdown transaksi)

**Policy:**
- `Super Admin baca semua dokter`
- `Owner full access dokter cabang sendiri`
- `Kasir baca dokter aktif`

---

### 4. TABEL PERAWAT

**Super Admin:**
- ✅ SELECT semua perawat

**Owner:**
- ✅ SELECT/INSERT/UPDATE/DELETE perawat cabang sendiri

**Kasir:**
- ✅ SELECT perawat aktif cabang sendiri saja (untuk dropdown transaksi)

**Policy:**
- `Super Admin baca semua perawat`
- `Owner full access perawat cabang sendiri`
- `Kasir baca perawat aktif`

---

### 5. TABEL PASIEN

**Super Admin:**
- ✅ SELECT semua pasien

**Owner & Kasir:**
- ✅ SELECT/INSERT/UPDATE/DELETE pasien cabang sendiri

**Policy:**
- `Super Admin baca semua pasien`
- `Owner dan Kasir full access pasien cabang sendiri`

---

### 6. TABEL LAYANAN

**Super Admin:**
- ✅ SELECT semua layanan

**Owner:**
- ✅ SELECT/INSERT/UPDATE/DELETE layanan cabang sendiri

**Kasir:**
- ✅ SELECT layanan aktif cabang sendiri saja
- ❌ **TIDAK BISA** INSERT/UPDATE/DELETE (anti cheating - tidak bisa ubah harga)

**Policy:**
- `Super Admin baca semua layanan`
- `Owner full access layanan cabang sendiri`
- `Kasir baca layanan aktif`

---

### 7. TABEL OBAT

**Super Admin:**
- ✅ SELECT semua obat

**Owner:**
- ✅ SELECT/INSERT/UPDATE/DELETE obat cabang sendiri

**Kasir:**
- ✅ SELECT obat aktif cabang sendiri saja
- ❌ **TIDAK BISA** INSERT/UPDATE/DELETE (anti cheating - tidak bisa ubah harga)

**Admin Gudang:**
- ✅ SELECT obat cabang sendiri (untuk PO)

**Policy:**
- `Super Admin baca semua obat`
- `Owner full access obat cabang sendiri`
- `Kasir baca obat aktif`
- `Gudang baca obat cabang sendiri`

---

### 8. TABEL STOK OBAT

**Super Admin:**
- ✅ SELECT semua stok

**Owner:**
- ✅ SELECT stok cabang sendiri

**Admin Gudang:**
- ✅ SELECT/INSERT/UPDATE/DELETE stok cabang sendiri

**Kasir:**
- ✅ SELECT stok cabang sendiri (untuk cek ketersediaan saat transaksi)

**Policy:**
- `Super Admin baca semua stok`
- `Owner baca stok cabang sendiri`
- `Gudang full access stok cabang sendiri`
- `Kasir baca stok cabang sendiri`

---

### 9. TABEL TRANSAKSI (IMMUTABLE)

**Super Admin:**
- ✅ SELECT semua transaksi

**Owner:**
- ✅ SELECT transaksi cabang sendiri

**Kasir:**
- ✅ SELECT transaksi cabang sendiri
- ✅ INSERT transaksi baru (dengan `kasir_id = auth.uid()`)
- ❌ **TIDAK BISA** UPDATE/DELETE (IMMUTABLE)

**Policy:**
- `Super Admin baca semua transaksi`
- `Owner baca transaksi cabang sendiri`
- `Kasir insert transaksi cabang sendiri`
- `Kasir baca transaksi cabang sendiri`

**Catatan Penting:**
- Transaksi tidak bisa di-edit atau di-hapus oleh siapa pun
- Koreksi hanya via transaksi pembatalan (record baru dengan `transaksi_pembatalan_id`)

---

### 10. TABEL TRANSAKSI LAYANAN

**Super Admin:**
- ✅ SELECT semua transaksi layanan

**Owner:**
- ✅ SELECT transaksi layanan cabang sendiri

**Kasir:**
- ✅ SELECT transaksi layanan cabang sendiri
- ✅ INSERT transaksi layanan baru
- ❌ **TIDAK BISA** UPDATE/DELETE (IMMUTABLE)

**Policy:**
- `Super Admin baca semua transaksi layanan`
- `Owner baca transaksi layanan cabang sendiri`
- `Kasir insert transaksi layanan`
- `Kasir baca transaksi layanan cabang sendiri`

---

### 11. TABEL TRANSAKSI OBAT

**Super Admin:**
- ✅ SELECT semua transaksi obat

**Owner:**
- ✅ SELECT transaksi obat cabang sendiri

**Kasir:**
- ✅ SELECT transaksi obat cabang sendiri
- ✅ INSERT transaksi obat baru
- ❌ **TIDAK BISA** UPDATE/DELETE (IMMUTABLE)

**Policy:**
- `Super Admin baca semua transaksi obat`
- `Owner baca transaksi obat cabang sendiri`
- `Kasir insert transaksi obat`
- `Kasir baca transaksi obat cabang sendiri`

---

### 12. TABEL FEE DOKTER

**Super Admin:**
- ✅ SELECT semua fee dokter

**Owner:**
- ✅ SELECT fee dokter cabang sendiri

**Catatan:**
- Tabel ini di-update otomatis via trigger saat ada transaksi layanan baru
- User tidak bisa INSERT/UPDATE/DELETE manual

**Policy:**
- `Super Admin baca semua fee dokter`
- `Owner baca fee dokter cabang sendiri`

---

### 13. TABEL JASA PERAWAT

**Super Admin:**
- ✅ SELECT semua jasa perawat

**Owner:**
- ✅ SELECT jasa perawat cabang sendiri

**Catatan:**
- Tabel ini di-update otomatis via trigger saat ada transaksi layanan baru
- User tidak bisa INSERT/UPDATE/DELETE manual

**Policy:**
- `Super Admin baca semua jasa perawat`
- `Owner baca jasa perawat cabang sendiri`

---

### 14. TABEL PURCHASE ORDER

**Super Admin:**
- ✅ SELECT semua PO

**Owner:**
- ✅ SELECT PO cabang sendiri

**Admin Gudang:**
- ✅ SELECT/INSERT/UPDATE/DELETE PO cabang sendiri

**Policy:**
- `Super Admin baca semua PO`
- `Owner baca PO cabang sendiri`
- `Gudang full access PO cabang sendiri`

---

### 15. TABEL PURCHASE ORDER DETAIL

**Super Admin:**
- ✅ SELECT semua PO detail

**Owner:**
- ✅ SELECT PO detail cabang sendiri

**Admin Gudang:**
- ✅ SELECT/INSERT/UPDATE/DELETE PO detail cabang sendiri

**Policy:**
- `Super Admin baca semua PO detail`
- `Owner baca PO detail cabang sendiri`
- `Gudang full access PO detail cabang sendiri`

---

### 16. TABEL AUDIT LOG

**Super Admin:**
- ✅ SELECT semua audit log

**Owner:**
- ✅ SELECT audit log cabang sendiri

**Semua User:**
- ✅ SELECT audit log aksi sendiri

**Catatan:**
- Audit log hanya bisa di-insert via trigger (sistem)
- User tidak bisa INSERT/UPDATE/DELETE manual

**Policy:**
- `Super Admin baca semua audit log`
- `Owner baca audit log cabang sendiri`
- `User baca audit log sendiri`

---

## Storage Policies (Logo Cabang)

### Bucket: `logo-cabang`

**Semua User:**
- ✅ SELECT (baca logo) - Public access

**Super Admin:**
- ✅ INSERT (upload logo)
- ✅ UPDATE (ganti logo)
- ✅ DELETE (hapus logo)

**Policy:**
- `Semua user bisa baca logo cabang`
- `Super Admin bisa upload logo cabang`
- `Super Admin bisa update logo cabang`
- `Super Admin bisa delete logo cabang`

---

## Testing RLS

Untuk testing RLS, gunakan query berikut:

```sql
-- Test sebagai Super Admin
SET ROLE authenticated;
SET request.jwt.claim.sub = 'super-admin-user-id';

-- Test sebagai Owner
SET ROLE authenticated;
SET request.jwt.claim.sub = 'owner-user-id';

-- Test sebagai Kasir
SET ROLE authenticated;
SET request.jwt.claim.sub = 'kasir-user-id';
```

**Catatan:** Di aplikasi, RLS akan otomatis bekerja berdasarkan `auth.uid()` dari Supabase Auth.
