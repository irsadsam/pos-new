/**
 * Constants untuk aplikasi
 */

export const PERAN = {
  SUPER_ADMIN: 'super_admin',
  OWNER: 'owner',
  KASIR: 'kasir',
  GUDANG: 'gudang',
} as const

export const STATUS_TRANSAKSI = {
  SELESAI: 'selesai',
  DIBATALKAN: 'dibatalkan',
} as const

export const STATUS_PO = {
  DRAFT: 'draft',
  DIKIRIM: 'dikirim',
  DITERIMA: 'diterima',
  DITOLAK: 'ditolak',
} as const

export const JENIS_KELAMIN = {
  LAKI_LAKI: 'Laki-laki',
  PEREMPUAN: 'Perempuan',
} as const

export const KATEGORI_LAYANAN = [
  'Konsultasi',
  'Operasi',
  'Tindakan',
  'Pemeriksaan',
  'Lainnya',
] as const

export const SATUAN_OBAT = [
  'Tablet',
  'Kapsul',
  'Botol',
  'Box',
  'Strip',
  'Vial',
  'Ampul',
  'Lainnya',
] as const
