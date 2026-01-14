# Dokumentasi Database Schema

Penjelasan lengkap semua tabel dan kolom di sistem POS Klinik Multi-Cabang.

## Tabel Utama

### 1. CABANG

Menyimpan data cabang klinik.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `nama_cabang` | VARCHAR(255) | Nama cabang |
| `logo_url` | TEXT | URL logo dari Supabase Storage |
| `status_aktif` | BOOLEAN | Status aktif/nonaktif cabang |
| `alamat` | TEXT | Alamat cabang |
| `telepon` | VARCHAR(50) | Nomor telepon |
| `email` | VARCHAR(255) | Email cabang |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

**Catatan:**
- Logo disimpan di Supabase Storage bucket `logo-cabang`
- Format path: `logo-cabang/{cabang_id}/logo.{ext}`

---

### 2. PERAN

Master data role/user.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `nama_peran` | VARCHAR(50) | 'super_admin', 'owner', 'kasir', 'gudang' |
| `deskripsi` | TEXT | Deskripsi peran |
| `created_at` | TIMESTAMP | Waktu dibuat |

**Default Data:**
- `super_admin` - Super Admin Pusat
- `owner` - Owner Cabang
- `kasir` - Kasir
- `gudang` - Admin Gudang

---

### 3. PENGGUNA

Data user sistem (terhubung dengan Supabase Auth).

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key, FK ke `auth.users(id)` |
| `email` | VARCHAR(255) | Email user |
| `nama_lengkap` | VARCHAR(255) | Nama lengkap |
| `peran_id` | UUID | FK ke `peran(id)` |
| `cabang_id` | UUID | FK ke `cabang(id)`, NULL untuk super_admin |
| `status_aktif` | BOOLEAN | Status aktif user |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

**Catatan:**
- `id` harus sama dengan `auth.users.id` dari Supabase Auth
- `cabang_id` NULL untuk super_admin, wajib untuk role lain

---

### 4. DOKTER

Master data dokter per cabang.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `cabang_id` | UUID | FK ke `cabang(id)` |
| `nama_dokter` | VARCHAR(255) | Nama dokter |
| `spesialisasi` | VARCHAR(255) | Spesialisasi dokter |
| `no_sip` | VARCHAR(100) | Surat Izin Praktik |
| `fee_persentase` | DECIMAL(5,2) | Fee dalam persentase (0-100) |
| `status_aktif` | BOOLEAN | Status aktif |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

**Contoh:**
- Fee 20% → `fee_persentase = 20.00`
- Jika layanan Rp 1.500.000, fee dokter = Rp 300.000

---

### 5. PERAWAT

Master data perawat per cabang.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `cabang_id` | UUID | FK ke `cabang(id)` |
| `nama_perawat` | VARCHAR(255) | Nama perawat |
| `no_sip` | VARCHAR(100) | Surat Izin Perawat |
| `jasa_nominal` | DECIMAL(12,2) | Jasa dalam nominal Rupiah |
| `status_aktif` | BOOLEAN | Status aktif |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

**Contoh:**
- Jasa perawat = Rp 20.000 per layanan

---

### 6. PASIEN

Master data pasien per cabang.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `cabang_id` | UUID | FK ke `cabang(id)` |
| `nomor_rekam_medis` | VARCHAR(100) | Nomor rekam medis (unique) |
| `nama_pasien` | VARCHAR(255) | Nama pasien |
| `tanggal_lahir` | DATE | Tanggal lahir |
| `jenis_kelamin` | VARCHAR(20) | 'Laki-laki' atau 'Perempuan' |
| `alamat` | TEXT | Alamat |
| `telepon` | VARCHAR(50) | Nomor telepon |
| `email` | VARCHAR(255) | Email |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

---

### 7. LAYANAN

Master data layanan/tindakan medis per cabang.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `cabang_id` | UUID | FK ke `cabang(id)` |
| `kode_layanan` | VARCHAR(50) | Kode layanan |
| `nama_layanan` | VARCHAR(255) | Nama layanan |
| `harga` | DECIMAL(12,2) | Harga layanan |
| `kategori` | VARCHAR(100) | Kategori (Konsultasi, Operasi, dll) |
| `status_aktif` | BOOLEAN | Status aktif |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

**Catatan:**
- Kasir tidak bisa edit harga (anti cheating)
- Harga disimpan juga di `transaksi_layanan` saat transaksi (IMMUTABLE)

---

### 8. OBAT

Master data obat per cabang.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `cabang_id` | UUID | FK ke `cabang(id)` |
| `kode_obat` | VARCHAR(50) | Kode obat |
| `nama_obat` | VARCHAR(255) | Nama obat |
| `satuan` | VARCHAR(50) | Satuan (Tablet, Botol, Box, dll) |
| `harga_jual` | DECIMAL(12,2) | Harga jual |
| `harga_beli` | DECIMAL(12,2) | Harga beli (untuk hitung laba) |
| `kategori` | VARCHAR(100) | Kategori obat |
| `status_aktif` | BOOLEAN | Status aktif |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

**Catatan:**
- Kasir tidak bisa edit harga (anti cheating)
- Harga disimpan juga di `transaksi_obat` saat transaksi (IMMUTABLE)

---

### 9. STOK OBAT

Stok obat per cabang (real-time).

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `cabang_id` | UUID | FK ke `cabang(id)` |
| `obat_id` | UUID | FK ke `obat(id)` |
| `stok_awal` | INTEGER | Stok awal bulan |
| `stok_masuk` | INTEGER | Total stok masuk |
| `stok_keluar` | INTEGER | Total stok keluar |
| `stok_akhir` | INTEGER | **OTOMATIS**: stok_awal + stok_masuk - stok_keluar |
| `stok_minimum` | INTEGER | Alert jika stok <= stok_minimum |
| `tanggal_update` | TIMESTAMP | Waktu terakhir update |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

**Catatan:**
- `stok_akhir` dihitung otomatis via trigger
- `stok_keluar` di-update otomatis saat ada transaksi obat

---

### 10. TRANSAKSI (IMMUTABLE)

Header transaksi penjualan.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `cabang_id` | UUID | FK ke `cabang(id)` |
| `nomor_transaksi` | VARCHAR(100) | Nomor transaksi (unique, otomatis) |
| `pasien_id` | UUID | FK ke `pasien(id)` |
| `kasir_id` | UUID | FK ke `pengguna(id)` - User yang input |
| `tanggal_transaksi` | TIMESTAMP | Waktu transaksi |
| `subtotal_layanan` | DECIMAL(12,2) | Total layanan |
| `subtotal_obat` | DECIMAL(12,2) | Total obat |
| `total_transaksi` | DECIMAL(12,2) | Total keseluruhan |
| `total_fee_dokter` | DECIMAL(12,2) | Total fee dokter |
| `total_jasa_perawat` | DECIMAL(12,2) | Total jasa perawat |
| `laba_kotor` | DECIMAL(12,2) | total_transaksi - total_fee_dokter - total_jasa_perawat |
| `status_transaksi` | VARCHAR(50) | 'selesai' atau 'dibatalkan' |
| `transaksi_pembatalan_id` | UUID | FK ke `transaksi(id)` - Jika dibatalkan |
| `catatan` | TEXT | Catatan transaksi |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

**Catatan:**
- **IMMUTABLE**: Tidak bisa di-edit atau di-hapus setelah dibuat
- Koreksi hanya via transaksi pembatalan (record baru)
- `nomor_transaksi` format: `{KODE_CABANG}-{YYYYMMDD}-{NOMOR}`

---

### 11. TRANSAKSI LAYANAN

Detail layanan dalam transaksi (IMMUTABLE).

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `transaksi_id` | UUID | FK ke `transaksi(id)` |
| `layanan_id` | UUID | FK ke `layanan(id)` |
| `dokter_id` | UUID | FK ke `dokter(id)` |
| `perawat_id` | UUID | FK ke `perawat(id)` |
| `harga_layanan` | DECIMAL(12,2) | Harga saat transaksi (IMMUTABLE) |
| `fee_dokter_persentase` | DECIMAL(5,2) | Fee persentase saat transaksi (IMMUTABLE) |
| `fee_dokter_nominal` | DECIMAL(12,2) | Fee yang dibayar ke dokter |
| `jasa_perawat_nominal` | DECIMAL(12,2) | Jasa yang dibayar ke perawat |
| `subtotal` | DECIMAL(12,2) | harga_layanan |
| `created_at` | TIMESTAMP | Waktu dibuat |

**Catatan:**
- Semua harga dan fee disimpan saat transaksi (IMMUTABLE)
- Tidak bisa di-edit setelah dibuat
- Otomatis trigger update rekap bulanan `fee_dokter` dan `jasa_perawat`

---

### 12. TRANSAKSI OBAT

Detail obat dalam transaksi (IMMUTABLE).

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `transaksi_id` | UUID | FK ke `transaksi(id)` |
| `obat_id` | UUID | FK ke `obat(id)` |
| `jumlah` | INTEGER | Jumlah obat |
| `harga_satuan` | DECIMAL(12,2) | Harga jual saat transaksi (IMMUTABLE) |
| `harga_beli_satuan` | DECIMAL(12,2) | Harga beli saat transaksi (untuk hitung laba) |
| `subtotal` | DECIMAL(12,2) | jumlah * harga_satuan |
| `laba` | DECIMAL(12,2) | (harga_satuan - harga_beli_satuan) * jumlah |
| `created_at` | TIMESTAMP | Waktu dibuat |

**Catatan:**
- Semua harga disimpan saat transaksi (IMMUTABLE)
- Otomatis trigger update `stok_obat.stok_keluar`

---

### 13. FEE DOKTER

Rekap fee dokter per bulan (otomatis).

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `cabang_id` | UUID | FK ke `cabang(id)` |
| `dokter_id` | UUID | FK ke `dokter(id)` |
| `tahun` | INTEGER | Tahun |
| `bulan` | INTEGER | Bulan (1-12) |
| `total_fee` | DECIMAL(12,2) | Total fee bulan ini |
| `jumlah_transaksi` | INTEGER | Jumlah transaksi bulan ini |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

**Catatan:**
- Di-update otomatis via trigger saat ada transaksi layanan baru
- User tidak bisa INSERT/UPDATE/DELETE manual
- Unique constraint: `(cabang_id, dokter_id, tahun, bulan)`

---

### 14. JASA PERAWAT

Rekap jasa perawat per bulan (otomatis).

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | UUID | Primary key |
| `cabang_id` | UUID | FK ke `cabang(id)` |
| `perawat_id` | UUID | FK ke `perawat(id)` |
| `tahun` | INTEGER | Tahun |
| `bulan` | INTEGER | Bulan (1-12) |
| `total_jasa` | DECIMAL(12,2) | Total jasa bulan ini |
| `jumlah_transaksi` | INTEGER | Jumlah transaksi bulan ini |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

**Catatan:**
- Di-update otomatis via trigger saat ada transaksi layanan baru
- User tidak bisa INSERT/UPDATE/DELETE manual
- Unique constraint: `(cabang_id, perawat_id, tahun, bulan)`

---

### 15. PURCHASE ORDER

Header Purchase Order untuk pembelian obat.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `cabang_id` | UUID | FK ke `cabang(id)` |
| `nomor_po` | VARCHAR(100) | Nomor PO (unique) |
| `supplier` | VARCHAR(255) | Nama supplier |
| `tanggal_po` | DATE | Tanggal PO |
| `status_po` | VARCHAR(50) | 'draft', 'dikirim', 'diterima', 'ditolak' |
| `total_harga` | DECIMAL(12,2) | Total harga PO |
| `dibuat_oleh` | UUID | FK ke `pengguna(id)` |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu di-update |

---

### 16. PURCHASE ORDER DETAIL

Detail item dalam PO.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `po_id` | UUID | FK ke `purchase_order(id)` |
| `obat_id` | UUID | FK ke `obat(id)` |
| `jumlah` | INTEGER | Jumlah obat |
| `harga_satuan` | DECIMAL(12,2) | Harga beli per satuan |
| `subtotal` | DECIMAL(12,2) | jumlah * harga_satuan |
| `created_at` | TIMESTAMP | Waktu dibuat |

---

### 17. AUDIT LOG

Log semua perubahan data (anti cheating).

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | UUID | Primary key |
| `cabang_id` | UUID | FK ke `cabang(id)` |
| `pengguna_id` | UUID | FK ke `pengguna(id)` |
| `aksi` | VARCHAR(100) | 'INSERT', 'UPDATE', 'DELETE' |
| `tabel_target` | VARCHAR(100) | Nama tabel yang diubah |
| `record_id` | UUID | ID record yang diubah |
| `data_lama` | JSONB | Data sebelum perubahan |
| `data_baru` | JSONB | Data setelah perubahan |
| `ip_address` | VARCHAR(50) | IP address user |
| `user_agent` | TEXT | User agent browser |
| `created_at` | TIMESTAMP | Waktu aksi |

**Catatan:**
- Di-insert otomatis via trigger untuk tabel penting
- Tidak bisa di-edit atau di-hapus oleh user

---

## Fungsi Otomatis

### 1. `generate_nomor_transaksi(cabang_id)`
Generate nomor transaksi otomatis.
Format: `{KODE_CABANG}-{YYYYMMDD}-{NOMOR}`
Contoh: `JKT-20241215-001`

### 2. `update_stok_akhir()`
Trigger untuk menghitung `stok_akhir` otomatis.

### 3. `update_rekap_fee_dokter()`
Trigger untuk update rekap fee dokter bulanan saat ada transaksi layanan baru.

### 4. `update_rekap_jasa_perawat()`
Trigger untuk update rekap jasa perawat bulanan saat ada transaksi layanan baru.

### 5. `update_stok_setelah_transaksi()`
Trigger untuk update `stok_keluar` saat ada transaksi obat.

### 6. `log_audit()`
Trigger untuk insert audit log otomatis.

---

## Relasi Antar Tabel

```
cabang
  ├── pengguna (cabang_id)
  ├── dokter (cabang_id)
  ├── perawat (cabang_id)
  ├── pasien (cabang_id)
  ├── layanan (cabang_id)
  ├── obat (cabang_id)
  ├── stok_obat (cabang_id)
  ├── transaksi (cabang_id)
  ├── fee_dokter (cabang_id)
  ├── jasa_perawat (cabang_id)
  └── purchase_order (cabang_id)

transaksi
  ├── transaksi_layanan (transaksi_id)
  └── transaksi_obat (transaksi_id)

transaksi_layanan
  ├── layanan (layanan_id)
  ├── dokter (dokter_id)
  └── perawat (perawat_id)

transaksi_obat
  └── obat (obat_id)

purchase_order
  └── purchase_order_detail (po_id)
```

---

## Index untuk Performance

Semua tabel memiliki index pada:
- Foreign keys
- Kolom yang sering di-query (tanggal, status, dll)
- Unique constraints

Lihat `schema.sql` untuk detail lengkap index.
