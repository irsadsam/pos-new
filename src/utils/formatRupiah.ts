/**
 * Utility: Format angka menjadi format Rupiah
 * Contoh: 1500000 -> "Rp 1.500.000"
 */

export function formatRupiah(angka: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(angka)
}

export function formatRupiahTanpaSimbol(angka: number): string {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
  }).format(angka)
}
