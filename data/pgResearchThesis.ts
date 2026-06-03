import type { Faculty, Student } from '@/types'
import type {
  PgDissertationStatus,
  PgResearchThesis,
  PgThesisCategory,
  PgThesisRecordStatus,
} from '@/types/pg'
import { isPgStudent } from '@/data/pgStudents'

export const PG_THESIS_CATEGORIES: PgThesisCategory[] = [
  'Thesis Registration',
  'Guide Allocation',
  'Ethics Approval Tracking',
  'Progress Review',
  'Thesis Submission',
  'Dissertation Status',
]

export const PG_THESIS_STATUSES: PgThesisRecordStatus[] = [
  'Draft',
  'Pending',
  'Approved',
  'Submitted',
  'Completed',
  'Rejected',
]

export const PG_ETHICS_STATUSES = ['Pending', 'Approved', 'Rejected', 'Revision Required'] as const

export const PG_DISSERTATION_STATUSES: PgDissertationStatus[] = [
  'Registered',
  'In Progress',
  'Submitted',
  'Under Review',
  'Approved',
  'Rejected',
]

export const PG_THESIS_GRADES = ['A+', 'A', 'B+', 'B', 'C', 'Pass', 'Fail', 'Distinction', 'Satisfactory']

export function canPgResearchThesisCrud(role: string | undefined): boolean {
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

export function nextPgResearchThesisId(existing: { id: string }[]): string {
  const nums = existing.map((r) => parseInt(r.id.replace(/\D/g, ''), 10)).filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `PGTHES${String(next).padStart(5, '0')}`
}

export function filterPgResearchTheses(
  records: PgResearchThesis[],
  opts: {
    category?: PgThesisCategory
    studentId?: string
    department?: string
    status?: PgThesisRecordStatus | 'All'
  }
) {
  return records.filter((r) => {
    if (opts.category && r.category !== opts.category) return false
    if (opts.studentId && r.studentId !== opts.studentId) return false
    if (opts.department && opts.department !== 'All' && r.department !== opts.department) return false
    if (opts.status && opts.status !== 'All' && r.status !== opts.status) return false
    return true
  })
}

export function pgResearchThesisSummary(records: PgResearchThesis[]) {
  return {
    total: records.length,
    registration: records.filter((r) => r.category === 'Thesis Registration').length,
    guideAllocation: records.filter((r) => r.category === 'Guide Allocation').length,
    ethics: records.filter((r) => r.category === 'Ethics Approval Tracking').length,
    progress: records.filter((r) => r.category === 'Progress Review').length,
    submission: records.filter((r) => r.category === 'Thesis Submission').length,
    dissertation: records.filter((r) => r.category === 'Dissertation Status').length,
    approved: records.filter((r) => r.status === 'Approved' || r.status === 'Completed').length,
    pending: records.filter((r) => r.status === 'Pending' || r.status === 'Draft').length,
  }
}

export function guideDisplayName(faculty: Faculty[], guideId?: string, fallback?: string): string {
  if (fallback) return fallback
  if (!guideId) return '—'
  return faculty.find((f) => f.id === guideId)?.name ?? guideId
}

export function buildPgResearchThesesDemo(students: Student[], faculty: Faculty[]): PgResearchThesis[] {
  const pg = students.filter(isPgStudent)
  const activeFaculty = faculty.filter((f) => f.status === 'Active')
  const out: PgResearchThesis[] = []
  let seq = 0

  const add = (entry: Omit<PgResearchThesis, 'id'>) => {
    seq++
    out.push({ ...entry, id: `PGTHES${String(seq).padStart(5, '0')}` })
  }

  pg.forEach((s, idx) => {
    const dept = s.department
    const guide = activeFaculty[idx % Math.max(activeFaculty.length, 1)]
    const coGuide = activeFaculty[(idx + 1) % Math.max(activeFaculty.length, 1)]
    const thesisTitle = [
      'Study of clinical outcomes in department cohort',
      'Observational study on treatment protocols',
      'Quality improvement in patient care pathways',
      'Epidemiological analysis of disease patterns',
    ][idx % 4]!

    add({
      studentId: s.id,
      category: 'Thesis Registration',
      title: thesisTitle,
      department: dept,
      date: dateOffset(-(180 - idx * 5)),
      registrationNo: `THR-${dept.slice(0, 3).toUpperCase()}-${2024}-${String(idx + 1).padStart(3, '0')}`,
      registeredAt: dateOffset(-(180 - idx * 5)),
      status: idx % 5 === 0 ? 'Draft' : 'Approved',
      remarks: 'Thesis topic registered with department research committee.',
      createdBy: guide?.id,
      createdAt: dateOffset(-(180 - idx * 5)),
    })

    add({
      studentId: s.id,
      category: 'Guide Allocation',
      title: `Guide allocation — ${thesisTitle.slice(0, 40)}…`,
      department: dept,
      date: dateOffset(-(170 - idx * 5)),
      guideId: guide?.id,
      coGuideId: coGuide?.id,
      guideName: guide?.name,
      coGuideName: coGuide?.name,
      allocatedAt: dateOffset(-(170 - idx * 5)),
      status: 'Approved',
      remarks: 'Guide and co-guide formally allocated.',
      createdBy: guide?.id,
      createdAt: dateOffset(-(170 - idx * 5)),
    })

    add({
      studentId: s.id,
      category: 'Ethics Approval Tracking',
      title: `Ethics approval — ${thesisTitle.slice(0, 35)}…`,
      department: dept,
      date: dateOffset(-(150 - idx * 5)),
      protocolTitle: thesisTitle,
      ethicsCommitteeNo: `IEC-${2024}-${String(100 + idx).padStart(4, '0')}`,
      ethicsStatus: idx % 4 === 0 ? 'Pending' : idx % 4 === 1 ? 'Revision Required' : 'Approved',
      ethicsApprovedAt: idx % 4 >= 2 ? dateOffset(-(140 - idx * 5)) : undefined,
      status: idx % 4 === 0 ? 'Pending' : idx % 4 === 1 ? 'Draft' : 'Approved',
      remarks: 'Institutional ethics committee review.',
      createdBy: guide?.id,
      createdAt: dateOffset(-(150 - idx * 5)),
    })

    add({
      studentId: s.id,
      category: 'Progress Review',
      title: `Progress review — Round ${(idx % 3) + 1}`,
      department: dept,
      date: dateOffset(-(90 - idx * 3)),
      reviewRound: String((idx % 3) + 1),
      reviewerName: guide?.name ?? 'Guide',
      reviewDate: dateOffset(-(90 - idx * 3)),
      progressSummary: 'Data collection ongoing. Literature review completed. Methodology approved.',
      reviewOutcome: idx % 3 === 2 ? 'Proceed to writing' : 'Continue data collection',
      status: idx % 3 === 0 ? 'Pending' : 'Completed',
      remarks: 'Scheduled progress review with guide and HOD.',
      createdBy: guide?.id,
      createdAt: dateOffset(-(90 - idx * 3)),
    })

    add({
      studentId: s.id,
      category: 'Thesis Submission',
      title: `Thesis submission — ${s.name}`,
      department: dept,
      date: dateOffset(-(30 - idx)),
      submittedAt: idx % 4 === 0 ? undefined : dateOffset(-(30 - idx)),
      submissionType: ['Soft copy', 'Hard copy + Soft copy', 'Online portal'][idx % 3],
      documentRef: idx % 4 === 0 ? undefined : `SUB-${dept.slice(0, 3)}-${2025}-${idx + 1}`,
      status: idx % 4 === 0 ? 'Draft' : idx % 4 === 1 ? 'Submitted' : 'Completed',
      remarks: 'Thesis submitted to university as per notification.',
      createdBy: s.id,
      createdAt: dateOffset(-(30 - idx)),
    })

    add({
      studentId: s.id,
      category: 'Dissertation Status',
      title: `Dissertation status — ${thesisTitle.slice(0, 40)}…`,
      department: dept,
      date: dateOffset(-(15 - idx)),
      dissertationStatus:
        idx % 5 === 0
          ? 'In Progress'
          : idx % 5 === 1
            ? 'Submitted'
            : idx % 5 === 2
              ? 'Under Review'
              : idx % 5 === 3
                ? 'Approved'
                : 'Registered',
      vivaDate: idx % 5 >= 3 ? dateOffset(-(10 - idx)) : undefined,
      finalGrade: idx % 5 >= 3 ? PG_THESIS_GRADES[idx % PG_THESIS_GRADES.length] : undefined,
      universityStatus: idx % 5 >= 2 ? 'Forwarded to university' : 'Department processing',
      status: idx % 5 >= 3 ? 'Completed' : idx % 5 === 2 ? 'Pending' : 'Approved',
      remarks: 'Overall dissertation lifecycle status.',
      createdBy: guide?.id,
      createdAt: dateOffset(-(15 - idx)),
    })
  })

  return out
}

export function migrateLegacyResearchThesis(row: PgResearchThesis): PgResearchThesis {
  const legacy = row as PgResearchThesis & {
    status?: PgThesisRecordStatus | 'Registered' | 'In Progress' | 'Submitted' | 'Approved'
  }

  if (!row.category) {
    row.category = 'Thesis Registration'
  }

  if (!row.date) {
    row.date = row.registeredAt ?? row.reviewDate ?? row.submittedAt ?? isoToday()
  }

  const oldStatus = legacy.status as string | undefined
  if (oldStatus === 'Registered' || oldStatus === 'In Progress') {
    row.dissertationStatus = oldStatus === 'Registered' ? 'Registered' : 'In Progress'
    row.status = 'Approved'
    if (!row.category || row.category === 'Thesis Registration') {
      row.category = 'Dissertation Status'
    }
  } else if (oldStatus === 'Submitted') {
    row.dissertationStatus = 'Submitted'
    row.status = 'Submitted'
    row.category = row.category ?? 'Thesis Submission'
  } else if (oldStatus === 'Approved' && !PG_THESIS_STATUSES.includes(row.status)) {
    row.dissertationStatus = 'Approved'
    row.status = 'Completed'
  } else if (!row.status || !PG_THESIS_STATUSES.includes(row.status)) {
    row.status = 'Draft'
  }

  return row
}
