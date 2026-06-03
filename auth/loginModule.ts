import { getData } from '@/data/store'
import { isPgStudent } from '@/data/pgStudents'
import type { Role, User } from '@/types'

export type LoginModule = 'academic' | 'store' | 'pg'

const STORAGE_KEY = 'jjmmc-login-module'

export function setLoginModule(module: LoginModule) {
  try {
    sessionStorage.setItem(STORAGE_KEY, module)
  } catch {
    // ignore
  }
}

export function getLoginModule(): LoginModule {
  try {
    const v = sessionStorage.getItem(STORAGE_KEY)
    if (v === 'store') return 'store'
    if (v === 'pg') return 'pg'
    return 'academic'
  } catch {
    return 'academic'
  }
}

export function clearLoginModule() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

/** Roles allowed to sign in via the Store & Inventory module. */
export const STORE_MODULE_ROLES = new Set<Role>(['storekeeper', 'admin'])

/** Roles allowed to sign in via the PG Students module. */
export const PG_MODULE_ROLES = new Set<Role>(['pgcoordinator', 'admin', 'principal', 'student'])

function linkedStudentForUser(user: User | null | undefined) {
  if (!user?.linkedId) return undefined
  return getData().students.find((s) => s.id === user.linkedId)
}

export function isPgStudentUser(user: User | null | undefined): boolean {
  if (!user || user.role !== 'student') return false
  const s = linkedStudentForUser(user)
  return isPgStudent(s)
}

export function canUseAcademicModule(role: Role | undefined, user?: User | null): boolean {
  if (role === 'storekeeper' || role === 'pgcoordinator') return false
  if (role === 'student' && user && isPgStudentUser(user)) return false
  return true
}

export function canUseStoreModule(role: Role | undefined): boolean {
  return !!role && STORE_MODULE_ROLES.has(role)
}

export function canUsePgModule(role: Role | undefined, user?: User | null): boolean {
  if (!role) return false
  if (PG_MODULE_ROLES.has(role)) {
    if (role === 'student') return isPgStudentUser(user ?? null)
    return true
  }
  return false
}

export function defaultRouteForUser(user: User): string {
  const mod = getLoginModule()
  if (mod === 'store' && canUseStoreModule(user.role)) return '/store'
  if (mod === 'pg' && canUsePgModule(user.role, user)) {
    return user.role === 'student' ? '/pg/me/profile' : '/pg'
  }
  if (canUseAcademicModule(user.role, user)) return '/'
  if (canUsePgModule(user.role, user)) return user.role === 'student' ? '/pg/me/profile' : '/pg'
  if (canUseStoreModule(user.role)) return '/store'
  return '/login'
}
