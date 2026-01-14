# Sistem POS Klinik Multi-Cabang

Sistem Point of Sale (POS) untuk klinik dengan multiple cabang, menggunakan Supabase sebagai backend.

## Teknologi

- **Backend**: Supabase (PostgreSQL, Auth, Storage, RLS)
- **Frontend**: Web App modern (React/Next.js style)
- **Bahasa**: Bahasa Indonesia (semua teks, variabel, komentar)

## Fitur Utama

### 1. Multi-Cabang
- Setiap cabang memiliki logo unik (disimpan di Supabase Storage)
- Data terisolasi per cabang menggunakan Row Level Security (RLS)
- Super Admin dapat mengelola semua cabang

### 2. Role & Hak Akses
- **Super Admin**: Kelola cabang, upload logo, monitoring
- **Owner**: Kelola dokter, perawat, layanan, obat, stok, laporan
- **Kasir**: Input transaksi (tidak bisa edit/hapus)
- **Admin Gudang**: Kelola stok dan Purchase Order

### 3. Transaksi Immutable
- Transaksi tidak bisa di-edit atau di-hapus setelah selesai
- Koreksi hanya via transaksi pembatalan (record baru)
- Semua perubahan tercatat di audit_log

### 4. Logika Medis Otomatis
- Setiap layanan wajib memiliki 1 Dokter (fee persentase) dan 1 Perawat (jasa nominal)
- Sistem otomatis menghitung fee dan jasa
- Rekap bulanan otomatis per tenaga medis

### 5. Anti Cheating
- Kasir tidak bisa mengubah harga layanan/obat
- Kasir tidak bisa mengubah fee dokter
- Semua aksi tercatat di audit_log

## Struktur Database

### Tabel Utama
- `cabang` - Data cabang klinik
- `pengguna` - User sistem (terhubung dengan Supabase Auth)
- `peran` - Role: super_admin, owner, kasir, gudang
- `dokter` - Data dokter per cabang
- `perawat` - Data perawat per cabang
- `pasien` - Data pasien per cabang
- `layanan` - Layanan/tindakan medis
- `obat` - Master data obat
- `stok_obat` - Stok obat per cabang
- `transaksi` - Header transaksi (IMMUTABLE)
- `transaksi_layanan` - Detail layanan dalam transaksi
- `transaksi_obat` - Detail obat dalam transaksi
- `fee_dokter` - Rekap fee dokter bulanan (otomatis)
- `jasa_perawat` - Rekap jasa perawat bulanan (otomatis)
- `purchase_order` - PO untuk pembelian obat
- `purchase_order_detail` - Detail PO
- `audit_log` - Log semua perubahan data

## 🚀 Setup Cepat

**Lihat `SETUP_CEPAT.md` untuk panduan setup lengkap!**

### Langkah 1: Install Dependencies

```bash
npm install
```

### Langkah 2: Setup Environment Variables

1. Buat file `.env.local` di root folder
2. Isi dengan data dari Supabase Dashboard:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**Cara mendapatkan:**
- Supabase Dashboard → Settings → API
- Copy **Project URL** dan **anon public** key

**Lihat `ENV_SETUP.md` untuk detail lengkap!**

### Langkah 3: Setup Database

1. Buat project baru di [Supabase](https://supabase.com)
2. Buka **SQL Editor**
3. Jalankan file berikut secara berurutan:
   - `supabase/schema.sql` - Membuat semua tabel dan function
   - `supabase/rls_policies.sql` - Setup Row Level Security
   - `supabase/storage_setup.sql` - Setup storage untuk logo

**Lihat `supabase/SETUP_INSTRUKSI.md` untuk detail lengkap!**

### Langkah 4: Setup User Pertama

1. **Buat user di Supabase Auth:**
   - Authentication → Users → Add user
   - ✅ Centang "Auto Confirm User"
   - Copy User ID (UUID)

2. **Insert ke tabel pengguna:**
   ```sql
   INSERT INTO pengguna (id, email, nama_lengkap, peran_id, cabang_id)
   VALUES (
       'USER_ID_DARI_AUTH',  -- UUID dari Auth
       'admin@example.com',  -- Email yang sama
       'Super Admin',
       (SELECT id FROM peran WHERE nama_peran = 'super_admin'),
       NULL
   );
   ```

**Lihat `supabase/SETUP_USER_LOGIN.md` untuk detail lengkap!**

### Langkah 5: Run Aplikasi

```bash
npm run dev
```

Buka `http://localhost:3000` dan login!

---

## 📚 Dokumentasi Lengkap

- **`SETUP_CEPAT.md`** - Panduan setup cepat (WAJIB BACA!)
- **`ENV_SETUP.md`** - Setup environment variables
- **`supabase/SETUP_INSTRUKSI.md`** - Setup database lengkap
- **`supabase/SETUP_USER_LOGIN.md`** - Setup user untuk login
- **`supabase/TROUBLESHOOTING_USER.md`** - Troubleshooting user
- **`supabase/README_RLS.md`** - Dokumentasi Row Level Security
- **`supabase/DOKUMENTASI_SCHEMA.md`** - Dokumentasi database schema

## Row Level Security (RLS)

Semua tabel memiliki RLS yang mengatur akses berdasarkan role:

### Super Admin
- Akses penuh ke semua cabang
- Bisa upload/update/delete logo cabang
- Tidak bisa membuat transaksi

### Owner
- Hanya akses data cabang sendiri
- Full CRUD untuk dokter, perawat, layanan, obat
- Bisa lihat laporan

### Kasir
- Hanya akses transaksi cabang sendiri
- Bisa insert transaksi (tidak bisa update/delete)
- Tidak bisa edit harga layanan/obat
- Tidak bisa edit fee dokter

### Admin Gudang
- Hanya akses stok cabang sendiri
- Full CRUD untuk stok dan PO
- Tidak bisa edit transaksi penjualan

## Fungsi Otomatis

### 1. Generate Nomor Transaksi
Format: `{KODE_CABANG}-{YYYYMMDD}-{NOMOR}`
Contoh: `JKT-20241215-001`

### 2. Hitung Stok Otomatis
`stok_akhir = stok_awal + stok_masuk - stok_keluar`

### 3. Rekap Fee Dokter Bulanan
Otomatis ter-update setiap ada transaksi layanan baru.

### 4. Rekap Jasa Perawat Bulanan
Otomatis ter-update setiap ada transaksi layanan baru.

### 5. Audit Log
Semua perubahan pada tabel penting otomatis tercatat.

## Struktur Folder (Frontend)

```
/src
  /supabase          # Konfigurasi Supabase client
  /auth              # Authentication
  /cabang            # Kelola cabang (Super Admin)
  /pengguna          # Kelola user
  /dokter            # Master dokter
  /perawat           # Master perawat
  /pasien            # Master pasien
  /layanan           # Master layanan
  /obat              # Master obat
  /stok              # Kelola stok
  /transaksi         # Transaksi kasir
  /laporan           # Laporan & dashboard
  /dashboard         # Dashboard per role
  /utils             # Utility functions
```

## Urutan Pengembangan

1. ✅ **STEP 1**: Setup Supabase, Database Schema, RLS, Storage
2. ⏳ **STEP 2**: Auth & Role, Super Admin Panel
3. ⏳ **STEP 3**: Owner Panel, Dokter & Perawat, Fee & Jasa
4. ⏳ **STEP 4**: Layanan, Obat, Stok, Gudang
5. ⏳ **STEP 5**: Transaksi Kasir (Immutable)
6. ⏳ **STEP 6**: Laporan & Dashboard

## Catatan Penting

- Semua teks, variabel, dan komentar menggunakan Bahasa Indonesia
- Mata uang: Rupiah (IDR)
- Transaksi bersifat IMMUTABLE (tidak bisa di-edit/hapus)
- Semua perubahan tercatat di audit_log
- Kasir tidak bisa mengubah harga atau fee

## License

Proprietary - Internal Use Only
