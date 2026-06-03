import type { Role } from '@/types'
import { LayoutDashboard, UserCircle2, type LucideIcon } from 'lucide-react'
import { PG_MODULES } from '@/pages/pg/modules/pgModules'

export interface PgNavItem {
  label: string
  to: string
  icon: LucideIcon
  roles: Role[]
  sortKey?: number
}

export const PG_NAV_ITEMS: PgNavItem[] = [
  { label: 'Dashboard', to: '/pg', icon: LayoutDashboard, roles: ['admin', 'principal', 'pgcoordinator'], sortKey: 0 },
  ...PG_MODULES.map((m) => ({
    label: m.label,
    to: m.route,
    icon: m.icon,
    roles: m.roles,
    sortKey: m.sortKey,
  })),
  { label: 'My Profile', to: '/pg/me/profile', icon: UserCircle2, roles: ['student'], sortKey: 1 },
]
