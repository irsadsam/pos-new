/**
 * Role Service
 * Helper functions untuk checking role dan permissions
 */

import { PERAN } from '@/utils/constants'
import type { AuthUser } from './authService'

/**
 * Check if user is Super Admin
 */
export function isSuperAdmin(user: AuthUser | null): boolean {
  if (!user) return false
  return user.peran === PERAN.SUPER_ADMIN
}

/**
 * Check if user is Owner
 */
export function isOwner(user: AuthUser | null): boolean {
  if (!user) return false
  return user.peran === PERAN.OWNER
}

/**
 * Check if user is Kasir
 */
export function isKasir(user: AuthUser | null): boolean {
  if (!user) return false
  return user.peran === PERAN.KASIR
}

/**
 * Check if user is Admin Gudang
 */
export function isGudang(user: AuthUser | null): boolean {
  if (!user) return false
  return user.peran === PERAN.GUDANG
}

/**
 * Check if user has access to cabang
 */
export function hasCabangAccess(user: AuthUser | null, cabangId: string): boolean {
  if (!user) return false
  
  // Super Admin bisa akses semua cabang
  if (isSuperAdmin(user)) return true
  
  // User lain hanya bisa akses cabang sendiri
  return user.cabang_id === cabangId
}

/**
 * Get user's cabang ID
 */
export function getUserCabangId(user: AuthUser | null): string | null {
  if (!user) return null
  return user.cabang_id
}

/**
 * Check if user can access route based on role
 */
export function canAccessRoute(user: AuthUser | null, allowedRoles: string[]): boolean {
  if (!user) return false
  return allowedRoles.includes(user.peran)
}

/**
 * Get role display name
 */
export function getRoleDisplayName(peran: string): string {
  const roleNames: Record<string, string> = {
    [PERAN.SUPER_ADMIN]: 'Super Admin',
    [PERAN.OWNER]: 'Owner',
    [PERAN.KASIR]: 'Kasir',
    [PERAN.GUDANG]: 'Admin Gudang',
  }
  return roleNames[peran] || peran
}
