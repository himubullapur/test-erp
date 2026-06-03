import type { Faculty, Role, User } from '@/types'

export function roleLabel(role: Role): string {
  switch (role) {
    case 'admin':
      return 'Admin'
    case 'principal':
      return 'Principal'
    case 'hod':
      return 'HOD'
    case 'faculty':
      return 'Faculty'
    case 'student':
      return 'Student'
    case 'parent':
      return 'Parent'
    case 'storekeeper':
      return 'Store'
    case 'pgcoordinator':
      return 'PG Coordinator'
    default:
      return role
  }
}

/** Department for header / greetings: explicit on user, else from linked faculty record. */
/** Avatar initials: skip honorifics; use first + last token (e.g. "Dr. Suresh M. Bhushannavar" → SB). */
export function userInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const honorific = new Set(['dr', 'dr.', 'prof', 'prof.', 'mr', 'mr.', 'mrs', 'mrs.', 'ms', 'ms.', 'miss'])
  const rest = parts.filter((p) => !honorific.has(p.toLowerCase().replace(/\.+$/, '')))
  const use = rest.length >= 2 ? rest : parts
  if (use.length >= 2) {
    const a = use[0]![0]
    const b = use[use.length - 1]![0]
    if (a && b) return `${a}${b}`.toUpperCase()
  }
  return use
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

/**
 * Second line under the user name in the app header. HOD shows full name · department (no "HOD" label).
 * Other roles: role label · department when department is known.
 */
export function headerUserSubtitle(user: User, department: string | undefined): string {
  const d = department?.trim()
  if (user.role === 'hod') {
    const name = user.name.trim()
    if (d && name) return `${name} · ${d}`
    return name || d || roleLabel(user.role)
  }
  if (!d) return roleLabel(user.role)
  return `${roleLabel(user.role)} · ${d}`
}

export function resolveUserDepartment(user: User | null | undefined, faculty: Faculty[]): string | undefined {
  if (!user) return undefined
  const d = user.department?.trim()
  if (d) return d
  if (!user.linkedId) return undefined
  if (user.role !== 'principal' && user.role !== 'hod' && user.role !== 'faculty') return undefined
  const f = faculty.find((x) => x.id === user.linkedId || x.empId === user.linkedId)
  return f?.department
}
