# ✅ STEP 4: LAYANAN, OBAT, STOK, GUDANG - SELESAI

## Yang Sudah Dibuat

### 1. Layanan Service (`src/layanan/layananService.ts`)
✅ **CRUD Lengkap:**
- `getLayananByCabang()` - Ambil semua layanan cabang
- `getLayananAktifByCabang()` - Ambil layanan aktif (untuk kasir)
- `getLayananById()` - Ambil layanan by ID
- `createLayanan()` - Buat layanan baru
- `updateLayanan()` - Update layanan
- `toggleStatusLayanan()` - Toggle status aktif
- `deleteLayanan()` - Soft delete

✅ **Fitur:**
- Kode layanan (opsional)
- Nama layanan
- Harga (Rupiah)
- Kategori
- Status aktif/nonaktif

### 2. Obat Service (`src/obat/obatService.ts`)
✅ **CRUD Lengkap:**
- `getObatByCabang()` - Ambil semua obat cabang
- `getObatAktifByCabang()` - Ambil obat aktif (untuk kasir)
- `getObatById()` - Ambil obat by ID
- `createObat()` - Buat obat baru
- `updateObat()` - Update obat
- `toggleStatusObat()` - Toggle status aktif
- `deleteObat()` - Soft delete

✅ **Fitur:**
- Kode obat (opsional)
- Nama obat
- Satuan (Tablet, Botol, dll)
- Harga beli & harga jual
- Kategori
- Status aktif/nonaktif

### 3. Stok Service (`src/stok/stokService.ts`)
✅ **Fungsi Stok:**
- `getStokByCabang()` - Ambil semua stok cabang
- `getStokById()` - Ambil stok by ID
- `getStokByObatId()` - Ambil stok by obat_id
- `upsertStok()` - Create atau update stok
- `inputStokMasuk()` - Input stok masuk
- `setStokMinimum()` - Set stok minimum
- `getStokHampirHabis()` - Get stok yang hampir habis

✅ **Fitur:**
- Stok otomatis (stok_akhir = stok_awal + stok_masuk - stok_keluar)
- Alert stok hampir habis
- Input stok masuk
- Set stok minimum

### 4. Purchase Order Service (`src/po/poService.ts`)
✅ **Fungsi PO:**
- `getPOByCabang()` - Ambil semua PO cabang
- `getPOById()` - Ambil PO dengan detail
- `createPO()` - Buat PO baru
- `updatePO()` - Update PO
- `updateStatusPO()` - Update status PO
- `terimaPO()` - Terima PO dan update stok otomatis
- `generateNomorPO()` - Generate nomor PO otomatis

✅ **Fitur:**
- Nomor PO otomatis (format: PO-YYYYMMDD-XXX)
- Multiple items dalam 1 PO
- Status: draft, dikirim, diterima, ditolak
- Auto update stok saat PO diterima
- Total harga otomatis

### 5. Master Layanan Page (`src/app/owner/layanan/page.tsx`)
✅ **Halaman Lengkap:**
- Tabel daftar layanan
- Modal form untuk tambah/edit layanan
- Toggle status aktif/nonaktif
- Kolom: Kode, Nama, Kategori, Harga, Status

✅ **Form:**
- Kode Layanan (opsional)
- Nama Layanan (required)
- Kategori (dropdown)
- Harga (Rp) (required)
- Status Aktif (checkbox)

### 6. Master Obat Page (`src/app/owner/obat/page.tsx`)
✅ **Halaman Lengkap:**
- Tabel daftar obat
- Modal form untuk tambah/edit obat
- Toggle status aktif/nonaktif
- Kolom: Kode, Nama, Satuan, Harga Beli, Harga Jual, Status

✅ **Form:**
- Kode Obat (opsional)
- Nama Obat (required)
- Satuan (dropdown)
- Harga Beli (Rp) (required)
- Harga Jual (Rp) (required)
- Kategori (opsional)
- Status Aktif (checkbox)

### 7. Kelola Stok Page (`src/app/owner/stok/page.tsx`)
✅ **Halaman Lengkap:**
- Tabel stok dengan detail lengkap
- Alert stok hampir habis (warna merah)
- Modal untuk input stok masuk & set stok minimum
- Kolom: Nama Obat, Satuan, Stok Awal, Stok Masuk, Stok Keluar, Stok Akhir, Stok Minimum

✅ **Fitur:**
- Input stok masuk
- Set stok minimum
- Alert visual untuk stok hampir habis
- Akses untuk Owner & Admin Gudang

### 8. Admin Gudang Dashboard (`src/app/gudang/page.tsx`)
✅ **Dashboard:**
- Statistik: Total Obat, Stok Hampir Habis
- Navigation menu:
  - Kelola Stok
  - Purchase Order
  - Laporan Stok (placeholder)

### 9. Purchase Order Page (`src/app/gudang/po/page.tsx`)
✅ **Halaman Lengkap:**
- Tabel daftar PO
- Modal form untuk buat PO baru
- Tambah multiple items
- Terima PO (auto update stok)
- Update status PO

✅ **Form:**
- Supplier
- Tanggal PO
- Multiple items (Obat, Jumlah, Harga Satuan)
- Total harga otomatis
- Status: draft → dikirim → diterima

## Struktur File

```
src/
├── layanan/
│   └── layananService.ts        # Service untuk kelola layanan
├── obat/
│   └── obatService.ts            # Service untuk kelola obat
├── stok/
│   └── stokService.ts            # Service untuk kelola stok
├── po/
│   └── poService.ts              # Service untuk Purchase Order
├── app/
│   ├── owner/
│   │   ├── layanan/
│   │   │   └── page.tsx          # Master Layanan
│   │   ├── obat/
│   │   │   └── page.tsx          # Master Obat
│   │   └── stok/
│   │       └── page.tsx          # Kelola Stok
│   └── gudang/
│       ├── page.tsx              # Admin Gudang Dashboard
│       ├── stok/
│       │   └── page.tsx          # Kelola Stok (re-export)
│       └── po/
│           └── page.tsx          # Purchase Order
```

## Fitur yang Sudah Siap

### ✅ Master Layanan
- CRUD lengkap
- Kategori layanan
- Harga (Rupiah)
- Status aktif/nonaktif
- Tabel dengan sorting

### ✅ Master Obat
- CRUD lengkap
- Harga beli & harga jual
- Satuan (Tablet, Botol, dll)
- Kategori
- Status aktif/nonaktif
- Tabel dengan sorting

### ✅ Kelola Stok
- Lihat stok lengkap
- Input stok masuk
- Set stok minimum
- Alert stok hampir habis
- Stok otomatis (via trigger database)

### ✅ Purchase Order
- Buat PO baru
- Multiple items dalam 1 PO
- Nomor PO otomatis
- Status: draft → dikirim → diterima
- Auto update stok saat PO diterima
- Total harga otomatis

### ✅ Admin Gudang Dashboard
- Statistik stok
- Navigation menu
- Akses ke Kelola Stok & PO

## Cara Menggunakan

### 1. Master Layanan (Owner)
1. Login sebagai Owner
2. Klik "Master Layanan" di dashboard
3. Klik "+ Tambah Layanan" untuk menambah layanan baru
4. Isi form: Nama, Kategori, Harga
5. Klik "Edit" untuk edit layanan
6. Klik "Nonaktifkan/Aktifkan" untuk toggle status

### 2. Master Obat (Owner)
1. Klik "Master Obat" di dashboard
2. Klik "+ Tambah Obat" untuk menambah obat baru
3. Isi form: Nama, Satuan, Harga Beli, Harga Jual
4. Klik "Edit" untuk edit obat
5. Klik "Nonaktifkan/Aktifkan" untuk toggle status

### 3. Kelola Stok (Owner/Gudang)
1. Klik "Kelola Stok" di dashboard
2. Lihat daftar stok dengan alert stok hampir habis
3. Klik "Kelola" pada stok yang ingin diupdate
4. Input stok masuk (jika ada)
5. Set stok minimum
6. Klik "Simpan"

### 4. Purchase Order (Gudang)
1. Login sebagai Admin Gudang
2. Klik "Purchase Order" di dashboard
3. Klik "+ Buat PO Baru"
4. Isi: Supplier, Tanggal PO
5. Tambah items: Pilih Obat, Jumlah, Harga Satuan
6. Klik "Tambah" untuk menambah item
7. Klik "Simpan PO"
8. Klik "Kirim" untuk mengubah status menjadi "dikirim"
9. Klik "Terima" untuk menerima PO (stok otomatis terupdate)

## Next Steps

Lanjutkan ke **STEP 5**: Transaksi Kasir (Immutable)

Yang perlu dibuat di STEP 5:
- Halaman transaksi kasir
- Input pasien
- Pilih layanan (dengan dokter & perawat)
- Tambah obat
- Hitung total otomatis
- Selesaikan transaksi (IMMUTABLE)
- Struk transaksi

## Catatan Penting

1. ✅ Semua menggunakan Bahasa Indonesia
2. ✅ Harga dalam format Rupiah
3. ✅ Stok otomatis via trigger database
4. ✅ PO auto update stok saat diterima
5. ✅ Alert stok hampir habis
6. ✅ Protected routes (Owner & Gudang)
7. ✅ Kasir tidak bisa edit harga (anti cheating)

---

**STEP 4 SELESAI** ✅

Layanan, Obat, Stok, dan Purchase Order sudah siap digunakan!
