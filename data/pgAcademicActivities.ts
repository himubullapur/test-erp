import type { Faculty, Student } from '@/types'
import type {
  PgAcademicActivity,
  PgAcademicActivityCategory,
  PgAcademicActivityStatus,
} from '@/types/pg'
import { isPgStudent } from '@/data/pgStudents'

export const PG_ACADEMIC_CATEGORIES: PgAcademicActivityCategory[] = [
  'Seminar Record',
  'Journal Club',
  'Case Presentation',
  'Mortality Meeting',
  'CME Participation',
  'Academic Attendance',
]

export const PG_ACADEMIC_STATUSES: PgAcademicActivityStatus[] = [
  'Scheduled',
  'Completed',
  'Cancelled',
  'Recorded',
]

export function canPgAcademicActivityCrud(role: string | undefined): boolean {
  return role === 'admin' || role === 'pgcoordinator' || role === 'principal'
}

export function isoToday(): string {
  return new Date().toISOString().slice(0, 10)
}

export function dateOffset(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export function nextPgAcademicActivityId(existing: { id: string }[]): string {
  const nums = existing.map((r) => parseInt(r.id.replace(/\D/g, ''), 10)).filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `PGACAD${String(next).padStart(5, '0')}`
}

export function filterPgAcademicActivities(
  records: PgAcademicActivity[],
  opts: {
    category?: PgAcademicActivityCategory
    department?: string
    status?: PgAcademicActivityStatus | 'All'
  }
) {
  return records.filter((r) => {
    if (opts.category && r.category !== opts.category) return false
    if (opts.department && opts.department !== 'All' && r.department !== opts.department) return false
    if (opts.status && opts.status !== 'All' && r.status !== opts.status) return false
    return true
  })
}

export function pgAcademicActivitySummary(records: PgAcademicActivity[]) {
  return {
    total: records.length,
    seminars: records.filter((r) => r.category === 'Seminar Record').length,
    journalClubs: records.filter((r) => r.category === 'Journal Club').length,
    casePresentations: records.filter((r) => r.category === 'Case Presentation').length,
    mortalityMeetings: records.filter((r) => r.category === 'Mortality Meeting').length,
    cme: records.filter((r) => r.category === 'CME Participation').length,
    attendance: records.filter((r) => r.category === 'Academic Attendance').length,
    completed: records.filter((r) => r.status === 'Completed' || r.status === 'Recorded').length,
  }
}

export function presenterLabel(
  students: Student[],
  faculty: Faculty[],
  row: PgAcademicActivity
): string {
  if (row.presenterName) return row.presenterName
  if (row.presenterType === 'faculty' && row.presenterId) {
    return faculty.find((f) => f.id === row.presenterId)?.name ?? row.presenterId
  }
  if (row.presenterId) {
    return students.find((s) => s.id === row.presenterId)?.name ?? row.presenterId
  }
  return '—'
}

export function attendeeSummary(students: Student[], attendeeIds?: string[]): string {
  if (!attendeeIds?.length) return '—'
  const names = attendeeIds
    .map((id) => students.find((s) => s.id === id)?.name ?? id)
    .slice(0, 3)
  const extra = attendeeIds.length > 3 ? ` +${attendeeIds.length - 3}` : ''
  return names.join(', ') + extra
}

export function buildPgAcademicActivitiesDemo(students: Student[], faculty: Faculty[]): PgAcademicActivity[] {
  const pg = students.filter(isPgStudent)
  const activeFaculty = faculty.filter((f) => f.status === 'Active')
  const out: PgAcademicActivity[] = []
  let seq = 0

  const add = (entry: Omit<PgAcademicActivity, 'id'>) => {
    seq++
    out.push({ ...entry, id: `PGACAD${String(seq).padStart(5, '0')}` })
  }

  pg.forEach((s, idx) => {
    const dept = s.department
    const fac = activeFaculty[idx % Math.max(activeFaculty.length, 1)]
    const peerIds = pg.filter((_, i) => i !== idx).slice(0, 3).map((x) => x.id)
    const attendeeIds = [s.id, ...peerIds]

    add({
      category: 'Seminar Record',
      title: ['Research methodology', 'Evidence-based medicine', 'Biostatistics basics', 'Ethics in research'][idx % 4]!,
      date: dateOffset(-(idx % 25)),
      department: dept,
      topic: 'Department postgraduate seminar series',
      presenterId: s.id,
      presenterType: 'student',
      presenterName: s.name,
      facultyModeratorId: fac?.id,
      facultyModeratorName: fac?.name,
      attendeeIds,
      attendanceCount: attendeeIds.length,
      expectedCount: pg.length,
      status: idx % 4 === 0 ? 'Scheduled' : 'Completed',
      remarks: 'Weekly department seminar — attendance recorded.',
      createdBy: fac?.id,
      createdAt: dateOffset(-(idx % 25)),
    })

    add({
      category: 'Journal Club',
      title: `Journal club — ${['NEJM', 'Lancet', 'JAMA', 'BMJ'][idx % 4]}`,
      date: dateOffset(-(idx % 18)),
      department: dept,
      topic: ['Sepsis management', 'Diabetes guidelines', 'Stroke thrombolysis', 'Antibiotic stewardship'][idx % 4],
      journalReference: `Vol. ${2020 + (idx % 5)}, Issue ${(idx % 12) + 1}`,
      presenterId: s.id,
      presenterType: 'student',
      presenterName: s.name,
      facultyModeratorId: fac?.id,
      facultyModeratorName: fac?.name,
      attendeeIds,
      status: 'Completed',
      createdBy: fac?.id,
      createdAt: dateOffset(-(idx % 18)),
    })

    add({
      category: 'Case Presentation',
      title: `Case presentation — ${['Acute MI', 'DKA', 'Status epilepticus', 'Pulmonary embolism'][idx % 4]}`,
      date: dateOffset(-(idx % 14)),
      department: dept,
      caseSummary: 'Detailed case history, examination findings, investigations, and management discussed.',
      presenterId: s.id,
      presenterType: 'student',
      presenterName: s.name,
      facultyModeratorId: fac?.id,
      facultyModeratorName: fac?.name,
      attendeeIds: peerIds,
      status: 'Recorded',
      createdBy: s.id,
      createdAt: dateOffset(-(idx % 14)),
    })

    add({
      category: 'Mortality Meeting',
      title: `Mortality meeting — Case ${100 + idx}`,
      date: dateOffset(-(idx % 30)),
      department: dept,
      mortalityCaseNo: `MORT-${dept.slice(0, 3).toUpperCase()}-${100 + idx}`,
      topic: 'Maternal mortality / unexpected death review',
      facultyModeratorId: fac?.id,
      facultyModeratorName: fac?.name,
      attendeeIds,
      status: idx % 3 === 0 ? 'Scheduled' : 'Completed',
      remarks: 'M&M meeting — root cause analysis and learning points documented.',
      createdBy: fac?.id,
      createdAt: dateOffset(-(idx % 30)),
    })

    add({
      category: 'CME Participation',
      title: ['National CME — Cardiology', 'State CME — Infectious diseases', 'Hospital CME — Patient safety', 'Online CME — Research'][idx % 4]!,
      date: dateOffset(-(idx % 40)),
      department: dept,
      cmeOrganizer: ['IMA', 'Medical Council', 'Hospital Academic Committee', 'NMC Portal'][idx % 4],
      cmeLocation: idx % 2 === 0 ? 'Conference Hall' : 'Online',
      cmeCredits: 1 + (idx % 3),
      attendeeIds: [s.id],
      attendanceCount: 1,
      status: 'Recorded',
      remarks: 'CME certificate uploaded.',
      createdBy: s.id,
      createdAt: dateOffset(-(idx % 40)),
    })

    add({
      category: 'Academic Attendance',
      title: `Academic session — ${['Grand round', 'Faculty lecture', 'PG symposium', 'Skill lab'][idx % 4]}`,
      date: dateOffset(-(idx % 10)),
      department: dept,
      sessionType: ['Grand Round', 'Lecture', 'Symposium', 'Skill Lab'][idx % 4],
      facultyModeratorId: fac?.id,
      facultyModeratorName: fac?.name,
      attendeeIds,
      attendanceCount: attendeeIds.length,
      expectedCount: Math.min(pg.length, 8),
      status: idx % 5 === 0 ? 'Scheduled' : 'Recorded',
      remarks: 'Academic attendance register maintained.',
      createdBy: fac?.id,
      createdAt: dateOffset(-(idx % 10)),
    })
  })

  return out
}

const LEGACY_TYPE_MAP: Record<string, PgAcademicActivityCategory> = {
  seminar: 'Seminar Record',
  'journal club': 'Journal Club',
  journal: 'Journal Club',
  'case presentation': 'Case Presentation',
  case: 'Case Presentation',
  mortality: 'Mortality Meeting',
  cme: 'CME Participation',
  attendance: 'Academic Attendance',
}

export function migrateLegacyAcademicActivity(row: PgAcademicActivity): PgAcademicActivity {
  if (!row.category) {
    const key = (row.type ?? '').toLowerCase()
    row.category = LEGACY_TYPE_MAP[key] ?? 'Seminar Record'
  }
  if (!row.status) {
    row.status = 'Recorded'
  }
  return row
}
