import type { Role } from '@/types'
import type { LucideIcon } from 'lucide-react'
import { STORE_MODULES } from '@/pages/store/modules/storeModules'

export interface StoreNavItem {
  label: string
  to: string
  icon: LucideIcon
  roles: Role[]
  sortKey?: number
}

export const STORE_NAV_ITEMS: StoreNavItem[] = STORE_MODULES.map((m) => ({
  label: m.label,
  to: m.route,
  icon: m.icon,
  roles: m.roles,
  sortKey: m.sortKey,
}))
