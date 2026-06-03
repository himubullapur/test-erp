import type { AttendanceStatus, Role } from '@/types'

export type AttendanceMarkOption = {
  key: AttendanceStatus
  label: string
  cls: string
  shortcut: string
}

const ALL_MARK_OPTIONS: AttendanceMarkOption[] = [
  { key: 'Present', label: 'Present', cls: 'bg-emerald-600 hover:bg-emerald-700', shortcut: 'P' },
  { key: 'Absent', label: 'Absent', cls: 'bg-rose-600 hover:bg-rose-700', shortcut: 'A' },
  { key: 'Late', label: 'Late', cls: 'bg-amber-500 hover:bg-amber-600', shortcut: 'L' },
  { key: 'Leave', label: 'Leave', cls: 'bg-slate-600 hover:bg-slate-700', shortcut: 'V' },
]

/** Faculty and HOD may only mark Present / Absent — not Late or Leave. */
export function isRestrictedAttendanceMarker(role?: Role | string): boolean {
  return role === 'faculty' || role === 'hod'
}

export function attendanceMarkOptionsForRole(role?: Role | string): AttendanceMarkOption[] {
  if (isRestrictedAttendanceMarker(role)) {
    return ALL_MARK_OPTIONS.filter((b) => b.key === 'Present' || b.key === 'Absent')
  }
  return ALL_MARK_OPTIONS
}

export function allowedAttendanceStatusesForRole(role?: Role | string): AttendanceStatus[] {
  return attendanceMarkOptionsForRole(role).map((b) => b.key)
}

export function canMarkAttendanceStatus(role: Role | string | undefined, status: AttendanceStatus): boolean {
  return allowedAttendanceStatusesForRole(role).includes(status)
}
