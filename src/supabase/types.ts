/**
 * TypeScript Types untuk Database
 * Generate dari Supabase atau definisikan manual
 */

export type Peran = 'super_admin' | 'owner' | 'kasir' | 'gudang'

export interface Cabang {
  id: string
  nama_cabang: string
  logo_url: string | null
  status_aktif: boolean
  alamat: string | null
  telepon: string | null
  email: string | null
  created_at: string
  updated_at: string
}

export interface Pengguna {
  id: string
  email: string
  nama_lengkap: string
  peran_id: string
  cabang_id: string | null
  status_aktif: boolean
  created_at: string
  updated_at: string
}

export interface Dokter {
  id: string
  cabang_id: string
  nama_dokter: string
  spesialisasi: string | null
  no_sip: string | null
  fee_persentase: number
  status_aktif: boolean
  created_at: string
  updated_at: string
}

export interface Perawat {
  id: string
  cabang_id: string
  nama_perawat: string
  no_sip: string | null
  jasa_nominal: number
  status_aktif: boolean
  created_at: string
  updated_at: string
}

export interface Pasien {
  id: string
  cabang_id: string
  nomor_rekam_medis: string | null
  nama_pasien: string
  tanggal_lahir: string | null
  jenis_kelamin: string | null
  alamat: string | null
  telepon: string | null
  email: string | null
  created_at: string
  updated_at: string
}

export interface Layanan {
  id: string
  cabang_id: string
  kode_layanan: string | null
  nama_layanan: string
  harga: number
  kategori: string | null
  status_aktif: boolean
  created_at: string
  updated_at: string
}

export interface Obat {
  id: string
  cabang_id: string
  kode_obat: string | null
  nama_obat: string
  satuan: string
  harga_jual: number
  harga_beli: number
  kategori: string | null
  status_aktif: boolean
  created_at: string
  updated_at: string
}

export interface StokObat {
  id: string
  cabang_id: string
  obat_id: string
  stok_awal: number
  stok_masuk: number
  stok_keluar: number
  stok_akhir: number
  stok_minimum: number
  tanggal_update: string
  created_at: string
  updated_at: string
}

export interface Transaksi {
  id: string
  cabang_id: string
  nomor_transaksi: string
  pasien_id: string | null
  kasir_id: string
  tanggal_transaksi: string
  subtotal_layanan: number
  subtotal_obat: number
  total_transaksi: number
  total_fee_dokter: number
  total_jasa_perawat: number
  laba_kotor: number
  status_transaksi: 'selesai' | 'dibatalkan'
  transaksi_pembatalan_id: string | null
  catatan: string | null
  created_at: string
  updated_at: string
}

export interface TransaksiLayanan {
  id: string
  transaksi_id: string
  layanan_id: string
  dokter_id: string
  perawat_id: string
  harga_layanan: number
  fee_dokter_persentase: number
  fee_dokter_nominal: number
  jasa_perawat_nominal: number
  subtotal: number
  created_at: string
}

export interface TransaksiObat {
  id: string
  transaksi_id: string
  obat_id: string
  jumlah: number
  harga_satuan: number
  harga_beli_satuan: number
  subtotal: number
  laba: number
  created_at: string
}
