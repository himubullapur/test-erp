import type { Student } from '@/types'

const PG_COURSE_TYPES = new Set([
  'MD',
  'MS',
  'DM',
  'MCH',
  'M.CH',
  'PHD',
  'DNB',
  'DIPLOMA',
  'PG',
])

/** Postgraduate (MD/MS/DM/MCh/PhD/DNB) — not undergraduate MBBS. */
export function isPgStudent(student: Student | undefined | null): boolean {
  if (!student) return false
  const ct = (student.courseType || 'MBBS').trim().toUpperCase()
  if (!ct || ct === 'MBBS') return false
  if (PG_COURSE_TYPES.has(ct)) return true
  return ct.includes('PG') || /^M\.?D|^M\.?S|^D\.?M|^M\.?CH/i.test(ct)
}

export function isMbbsStudent(student: Student | undefined | null): boolean {
  if (!student) return true
  return !isPgStudent(student)
}

export function pgCourseLabel(student: Student): string {
  return student.courseType?.trim() || 'PG'
}

export function pgYearLabel(student: Student): string {
  const batch = student.batch?.trim()
  if (batch?.toUpperCase().includes('PG')) return batch
  return student.seatAlloted?.trim() || student.year || '—'
}
