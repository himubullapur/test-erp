import type { Student } from '@/types'
import type {
  PgLogbookEntry,
  PgLogbookEntryType,
  PgLogbookStatus,
  PgSurgeryRole,
} from '@/types/pg'
import { isPgStudent } from '@/data/pgStudents'

export const PG_LOGBOOK_ENTRY_TYPES: PgLogbookEntryType[] = [
  'Case Record',
  'Procedure',
  'Surgery',
  'Clinical Encounter',
  'Weekly Log',
]

export const PG_LOGBOOK_STATUSES: PgLogbookStatus[] = [
  'Draft',
  'Submitted',
  'Faculty Verified',
  'HOD Approved',
  'Rejected',
]

export function canPgLogbookCrud(role: string | undefined): boolean {
  return role === 'admin' || role === 'pgcoordinator' || role === 'principal'
}

export function canPgLogbookVerify(role: string | undefined): boolean {
  return canPgLogbookCrud(role) || role === 'faculty' || role === 'hod'
}

export function canPgLogbookApprove(role: string | undefined): boolean {
  return role === 'admin' || role === 'hod' || role === 'principal' || role === 'pgcoordinator'
}

export function isoToday(): string {
  return new Date().toISOString().slice(0, 10)
}

export function dateOffset(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export function weekRange(date: string): { weekStart: string; weekEnd: string } {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  const mon = new Date(d.setDate(diff))
  const sun = new Date(mon)
  sun.setDate(mon.getDate() + 6)
  return {
    weekStart: mon.toISOString().slice(0, 10),
    weekEnd: sun.toISOString().slice(0, 10),
  }
}

export function nextPgLogbookId(existing: { id: string }[]): string {
  const nums = existing.map((r) => parseInt(r.id.replace(/\D/g, ''), 10)).filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `PGLOG${String(next).padStart(5, '0')}`
}

export function filterPgLogbook(
  entries: PgLogbookEntry[],
  opts: {
    entryType?: PgLogbookEntryType
    studentId?: string
    status?: PgLogbookStatus | 'All'
    department?: string
  }
) {
  return entries.filter((e) => {
    if (opts.entryType && e.entryType !== opts.entryType) return false
    if (opts.studentId && e.studentId !== opts.studentId) return false
    if (opts.status && opts.status !== 'All' && e.status !== opts.status) return false
    if (opts.department && opts.department !== 'All' && e.department !== opts.department) return false
    return true
  })
}

export function pgLogbookSummary(entries: PgLogbookEntry[]) {
  return {
    total: entries.length,
    cases: entries.filter((e) => e.entryType === 'Case Record').length,
    procedures: entries.filter((e) => e.entryType === 'Procedure').length,
    surgeries: entries.filter((e) => e.entryType === 'Surgery').length,
    encounters: entries.filter((e) => e.entryType === 'Clinical Encounter').length,
    weekly: entries.filter((e) => e.entryType === 'Weekly Log').length,
    pendingFaculty: entries.filter((e) => e.status === 'Submitted').length,
    pendingHod: entries.filter((e) => e.status === 'Faculty Verified').length,
    approved: entries.filter((e) => e.status === 'HOD Approved').length,
  }
}

export function buildPgLogbookDemo(students: Student[]): PgLogbookEntry[] {
  const pg = students.filter(isPgStudent)
  const out: PgLogbookEntry[] = []
  let seq = 0

  const add = (entry: Omit<PgLogbookEntry, 'id'>) => {
    seq++
    out.push({ ...entry, id: `PGLOG${String(seq).padStart(5, '0')}` })
  }

  pg.forEach((s, idx) => {
    const dept = s.department
    const d = dateOffset(-(idx % 14))

    add({
      studentId: s.id,
      entryType: 'Case Record',
      date: d,
      title: `Case: ${['Hypertension', 'Diabetes', 'Pneumonia', 'Appendicitis'][idx % 4]}`,
      diagnosis: ['Essential HTN', 'T2DM', 'CAP', 'Acute appendicitis'][idx % 4],
      description: 'Detailed case presentation, examination findings, and management plan documented.',
      department: dept,
      patientAge: `${25 + (idx % 40)}`,
      patientGender: idx % 2 === 0 ? 'Male' : 'Female',
      status: idx % 5 === 0 ? 'Submitted' : idx % 7 === 0 ? 'Faculty Verified' : 'HOD Approved',
      facultyVerifier: idx % 7 === 0 || idx % 5 === 0 ? 'Dr. Faculty Guide' : undefined,
      facultyVerifiedAt: idx % 7 === 0 ? d : undefined,
      hodApprover: idx % 7 !== 0 && idx % 5 !== 0 ? 'Dr. HOD' : undefined,
      hodApprovedAt: idx % 7 !== 0 && idx % 5 !== 0 ? dateOffset(-(idx % 10)) : undefined,
      createdBy: s.id,
      createdAt: d,
    })

    add({
      studentId: s.id,
      entryType: 'Procedure',
      date: dateOffset(-(idx % 10)),
      title: ['Central line insertion', 'Lumbar puncture', 'Wound suturing', 'NG tube placement'][idx % 4]!,
      procedureName: ['Central venous catheter', 'LP', 'Suturing', 'NG insertion'][idx % 4],
      description: 'Procedure performed under supervision with informed consent.',
      department: dept,
      status: idx % 3 === 0 ? 'Submitted' : 'Faculty Verified',
      facultyVerifier: idx % 3 !== 0 ? 'Dr. Faculty Guide' : undefined,
      facultyVerifiedAt: idx % 3 !== 0 ? dateOffset(-3) : undefined,
      createdBy: s.id,
      createdAt: dateOffset(-(idx % 10)),
    })

    add({
      studentId: s.id,
      entryType: 'Surgery',
      date: dateOffset(-(idx % 8)),
      title: ['Cholecystectomy', 'Hernia repair', 'LSCS', 'Appendectomy'][idx % 4]!,
      procedureName: ['Lap cholecystectomy', 'Inguinal hernia repair', 'LSCS', 'Open appendectomy'][idx % 4],
      surgeryRole: (idx % 2 === 0 ? 'Assisted' : 'Performed') as PgSurgeryRole,
      description: 'Operative notes and role in surgery documented.',
      department: dept,
      status: idx % 4 === 0 ? 'Draft' : 'Submitted',
      createdBy: s.id,
      createdAt: dateOffset(-(idx % 8)),
    })

    add({
      studentId: s.id,
      entryType: 'Clinical Encounter',
      date: dateOffset(-(idx % 6)),
      title: 'OPD / Ward round encounter',
      encounterType: ['OPD', 'Ward Round', 'Emergency', 'Follow-up'][idx % 4],
      description: 'Patient history, examination, and plan of care.',
      department: dept,
      patientAge: `${30 + idx}`,
      patientGender: 'Male',
      status: 'HOD Approved',
      facultyVerifier: 'Dr. Faculty Guide',
      facultyVerifiedAt: dateOffset(-5),
      hodApprover: 'Dr. HOD',
      hodApprovedAt: dateOffset(-4),
      createdBy: s.id,
      createdAt: dateOffset(-(idx % 6)),
    })

    const wr = weekRange(dateOffset(-7))
    add({
      studentId: s.id,
      entryType: 'Weekly Log',
      date: wr.weekStart,
      title: `Weekly log — ${wr.weekStart} to ${wr.weekEnd}`,
      description: 'Summary of cases seen, procedures, academic activities, and learning outcomes for the week.',
      department: dept,
      weekStart: wr.weekStart,
      weekEnd: wr.weekEnd,
      status: idx % 2 === 0 ? 'Faculty Verified' : 'Submitted',
      facultyVerifier: idx % 2 === 0 ? 'Dr. Faculty Guide' : undefined,
      facultyVerifiedAt: idx % 2 === 0 ? wr.weekEnd : undefined,
      createdBy: s.id,
      createdAt: wr.weekStart,
    })
  })

  return out
}

export function migrateLegacyLogbookEntry(row: PgLogbookEntry): PgLogbookEntry {
  const legacy = row as PgLogbookEntry & { category?: string; supervisorId?: string }
  if (!row.entryType) {
    row.entryType = 'Case Record'
  }
  if (row.status === 'Approved' as PgLogbookStatus) {
    row.status = 'HOD Approved'
  }
  if (legacy.category && !row.procedureName) {
    row.procedureName = legacy.category
  }
  return row
}
