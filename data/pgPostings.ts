import type { Student } from '@/types'
import type {
  PgPosting,
  PgPostingShift,
  PgPostingStatus,
  PgPostingType,
} from '@/types/pg'
import { isPgStudent } from '@/data/pgStudents'

export const PG_POSTING_TYPES: PgPostingType[] = [
  'Unit Posting',
  'Specialty Rotation',
  'Emergency Duty',
  'ICU Posting',
  'Night Duty',
]

export const PG_POSTING_SHIFTS: PgPostingShift[] = [
  'Morning',
  'Evening',
  'Night',
  'Full Day',
  '24 Hours',
]

export const PG_POSTING_STATUSES: PgPostingStatus[] = [
  'Scheduled',
  'Active',
  'Completed',
  'Cancelled',
]

const ICU_UNITS = ['MICU', 'SICU', 'CCU', 'NICU', 'PICU']
const SPECIALTIES = [
  'General Medicine',
  'General Surgery',
  'Paediatrics',
  'OBG',
  'Orthopaedics',
  'Anaesthesiology',
  'Radiology',
]

export function canPgPostingCrud(role: string | undefined): boolean {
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

export function nextPgPostingId(existing: { id: string }[]): string {
  const nums = existing
    .map((r) => parseInt(r.id.replace(/\D/g, ''), 10))
    .filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `PGPOST${String(next).padStart(5, '0')}`
}

/** Derive a posting's effective status from its date range (unless cancelled). */
export function derivePostingStatus(posting: PgPosting): PgPostingStatus {
  if (posting.status === 'Cancelled') return 'Cancelled'
  const today = isoToday()
  if (posting.startDate > today) return 'Scheduled'
  if (posting.endDate < today) return 'Completed'
  return 'Active'
}

export function filterPgPostings(
  postings: PgPosting[],
  opts: {
    postingType?: PgPostingType
    studentId?: string
    department?: string
    status?: PgPostingStatus | 'All'
    fromDate?: string
    toDate?: string
  }
) {
  return postings.filter((p) => {
    if (opts.postingType && p.postingType !== opts.postingType) return false
    if (opts.studentId && p.studentId !== opts.studentId) return false
    if (opts.department && opts.department !== 'All' && p.department !== opts.department) return false
    if (opts.status && opts.status !== 'All' && p.status !== opts.status) return false
    if (opts.fromDate && p.endDate < opts.fromDate) return false
    if (opts.toDate && p.startDate > opts.toDate) return false
    return true
  })
}

export function pgPostingSummary(postings: PgPosting[]) {
  return {
    total: postings.length,
    active: postings.filter((p) => p.status === 'Active').length,
    scheduled: postings.filter((p) => p.status === 'Scheduled').length,
    completed: postings.filter((p) => p.status === 'Completed').length,
    emergency: postings.filter((p) => p.postingType === 'Emergency Duty').length,
    icu: postings.filter((p) => p.postingType === 'ICU Posting').length,
    night: postings.filter((p) => p.postingType === 'Night Duty').length,
  }
}

export function buildPgPostingsDemo(students: Student[]): PgPosting[] {
  const pg = students.filter(isPgStudent)
  const out: PgPosting[] = []
  let seq = 0

  const push = (
    studentId: string,
    postingType: PgPostingType,
    department: string,
    startDate: string,
    endDate: string,
    extra: Partial<PgPosting> = {}
  ) => {
    seq++
    out.push({
      id: `PGPOST${String(seq).padStart(5, '0')}`,
      studentId,
      postingType,
      department,
      startDate,
      endDate,
      status: 'Scheduled',
      createdBy: 'pgcoordinator',
      createdAt: isoToday(),
      ...extra,
    })
    const last = out[out.length - 1]!
    last.status = derivePostingStatus(last)
  }

  pg.forEach((s, idx) => {
    // Posting history — a completed unit posting from earlier this year
    push(s.id, 'Unit Posting', s.department, dateOffset(-120), dateOffset(-61), {
      unit: `Unit ${(idx % 3) + 1}`,
      shift: 'Morning',
      supervisor: s.mentor ? `Dr. Guide ${idx + 1}` : 'Dr. Unit Head',
      notes: 'Ward + OPD posting',
    })

    // Current active unit posting
    push(s.id, 'Unit Posting', s.department, dateOffset(-30), dateOffset(30), {
      unit: `Unit ${((idx + 1) % 3) + 1}`,
      shift: 'Full Day',
      supervisor: 'Dr. Unit Head',
    })

    // Specialty rotation (cross-department)
    const rotationDept = SPECIALTIES[(idx + 2) % SPECIALTIES.length]!
    push(s.id, 'Specialty Rotation', rotationDept, dateOffset(31), dateOffset(75), {
      unit: 'Rotation Unit',
      shift: 'Morning',
      supervisor: `Dr. ${rotationDept.split(' ')[0]} HOD`,
      notes: 'Mandatory cross-specialty rotation',
    })

    // Emergency duty (short)
    if (idx % 2 === 0) {
      push(s.id, 'Emergency Duty', 'Emergency Medicine', dateOffset(idx % 7), dateOffset(idx % 7), {
        location: 'Casualty / ER',
        shift: 'Evening',
        supervisor: 'Dr. ER Consultant',
      })
    }

    // ICU posting
    if (idx % 3 === 0) {
      push(s.id, 'ICU Posting', 'Critical Care', dateOffset(-5), dateOffset(10), {
        unit: ICU_UNITS[idx % ICU_UNITS.length],
        location: 'ICU Complex',
        shift: '24 Hours',
        supervisor: 'Dr. Intensivist',
      })
    }

    // Night duty
    push(s.id, 'Night Duty', s.department, dateOffset(idx % 5), dateOffset(idx % 5), {
      location: 'Ward / On-call room',
      shift: 'Night',
      supervisor: 'Dr. Duty Consultant',
      notes: 'On-call night duty',
    })
  })

  return out
}
