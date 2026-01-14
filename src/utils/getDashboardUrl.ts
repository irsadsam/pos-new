/**
 * Helper function untuk mendapatkan URL dashboard berdasarkan role
 */
import { PERAN } from './constants'

export function getDashboardUrl(peran: string): string {
  switch (peran) {
    case PERAN.SUPER_ADMIN:
      return '/super-admin'
    case PERAN.KASIR:
      return '/kasir'
    case PERAN.GUDANG:
      return '/gudang'
    case PERAN.OWNER:
    default:
      return '/dashboard'
  }
}
