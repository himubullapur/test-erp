import type { Student } from '@/types'
import type {
  PgAttendanceRecord,
  PgCompetencyRecord,
  PgExamEligibility,
  PgExamEligibilityCategory,
  PgExamEligibilityStatus,
  PgLogbookEntry,
  PgResearchThesis,
} from '@/types/pg'
import { calcPgAttendanceSummary } from '@/data/pgAttendance'
import { isPgStudent } from '@/data/pgStudents'

export const PG_EXAM_ELIGIBILITY_CATEGORIES: PgExamEligibilityCategory[] = [
  'Attendance Verification',
  'Logbook Completion Status',
  'Competency Completion Status',
  'Thesis Submission Verification',
  'Eligibility Certification',
]

export const PG_EXAM_ELIGIBILITY_STATUSES: PgExamEligibilityStatus[] = [
  'Pending',
  'Verified',
  'Not Met',
  'Certified',
  'Rejected',
]

export const DEFAULT_REQUIRED_ATTENDANCE_PCT = 75
export const DEFAULT_REQUIRED_LOGBOOK_ENTRIES = 50
export const DEFAULT_REQUIRED_COMPETENCIES = 20

export function canPgExamEligibilityCrud(role: string | undefined): boolean {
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

export function nextPgExamEligibilityId(existing: { id: string }[]): string {
  const nums = existing.map((r) => parseInt(r.id.replace(/\D/g, ''), 10)).filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `PGELIG${String(next).padStart(5, '0')}`
}

export function filterPgExamEligibility(
  records: PgExamEligibility[],
  opts: {
    category?: PgExamEligibilityCategory
    studentId?: string
    department?: string
    status?: PgExamEligibilityStatus | 'All'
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

export function pgExamEligibilitySummary(records: PgExamEligibility[]) {
  return {
    total: records.length,
    attendance: records.filter((r) => r.category === 'Attendance Verification').length,
    logbook: records.filter((r) => r.category === 'Logbook Completion Status').length,
    competency: records.filter((r) => r.category === 'Competency Completion Status').length,
    thesis: records.filter((r) => r.category === 'Thesis Submission Verification').length,
    certification: records.filter((r) => r.category === 'Eligibility Certification').length,
    eligible: records.filter((r) => r.eligible).length,
    certified: records.filter((r) => r.status === 'Certified').length,
    pending: records.filter((r) => r.status === 'Pending').length,
  }
}

export function computeEligibilityMetrics(
  studentId: string,
  data: {
    pgAttendance?: PgAttendanceRecord[]
    pgLogbookEntries?: PgLogbookEntry[]
    pgCompetencies?: PgCompetencyRecord[]
    pgResearchTheses?: PgResearchThesis[]
  }
) {
  const attendance = (data.pgAttendance ?? []).filter((r) => r.studentId === studentId)
  const attSummary = calcPgAttendanceSummary(attendance)

  const logbook = (data.pgLogbookEntries ?? []).filter((r) => r.studentId === studentId)
  const logbookCompleted = logbook.filter(
    (r) => r.status === 'HOD Approved' || r.status === 'Faculty Verified'
  ).length

  const competencies = (data.pgCompetencies ?? []).filter((r) => r.studentId === studentId)
  const competencyCompleted = competencies.filter(
    (r) => r.status === 'Achieved' || r.status === 'Verified'
  ).length

  const thesisRows = (data.pgResearchTheses ?? []).filter(
    (r) => r.studentId === studentId && r.category === 'Thesis Submission'
  )
  const thesisSubmitted = thesisRows.some(
    (r) => r.status === 'Submitted' || r.status === 'Completed' || !!r.submittedAt
  )
  const latestThesis = thesisRows.sort((a, b) => (b.submittedAt ?? b.date).localeCompare(a.submittedAt ?? a.date))[0]

  return {
    actualAttendancePct: attSummary.percentage,
    completedLogbookEntries: logbookCompleted,
    totalLogbookEntries: logbook.length,
    completedCompetencies: competencyCompleted,
    totalCompetencies: competencies.length,
    thesisSubmitted,
    thesisDocumentRef: latestThesis?.documentRef,
    thesisVerifiedAt: latestThesis?.submittedAt,
  }
}

export function buildPgExamEligibilityDemo(students: Student[]): PgExamEligibility[] {
  const pg = students.filter(isPgStudent)
  const out: PgExamEligibility[] = []
  let seq = 0

  const add = (entry: Omit<PgExamEligibility, 'id'>) => {
    seq++
    out.push({ ...entry, id: `PGELIG${String(seq).padStart(5, '0')}` })
  }

  pg.forEach((s, idx) => {
    const dept = s.department
    const examName = ['University MD Part I', 'University MD Part II', 'University MS Final', 'Internal Assessment Exam'][idx % 4]!
    const attPct = 68 + (idx % 25)
    const logCompleted = 35 + (idx % 25)
    const compCompleted = 12 + (idx % 15)
    const thesisOk = idx % 3 !== 0

    add({
      studentId: s.id,
      category: 'Attendance Verification',
      examName,
      department: dept,
      checkedAt: dateOffset(-(idx % 10)),
      requiredAttendancePct: DEFAULT_REQUIRED_ATTENDANCE_PCT,
      actualAttendancePct: attPct,
      attendanceMet: attPct >= DEFAULT_REQUIRED_ATTENDANCE_PCT,
      eligible: attPct >= DEFAULT_REQUIRED_ATTENDANCE_PCT,
      status: attPct >= DEFAULT_REQUIRED_ATTENDANCE_PCT ? 'Verified' : 'Not Met',
      remarks: 'Attendance verified against PG duty roster records.',
      createdBy: s.id,
      createdAt: dateOffset(-(idx % 10)),
    })

    add({
      studentId: s.id,
      category: 'Logbook Completion Status',
      examName,
      department: dept,
      checkedAt: dateOffset(-(idx % 8)),
      requiredLogbookEntries: DEFAULT_REQUIRED_LOGBOOK_ENTRIES,
      completedLogbookEntries: logCompleted,
      logbookMet: logCompleted >= DEFAULT_REQUIRED_LOGBOOK_ENTRIES,
      eligible: logCompleted >= DEFAULT_REQUIRED_LOGBOOK_ENTRIES,
      status: logCompleted >= DEFAULT_REQUIRED_LOGBOOK_ENTRIES ? 'Verified' : idx % 2 === 0 ? 'Pending' : 'Not Met',
      remarks: 'E-logbook entries verified by faculty and HOD.',
      createdBy: s.id,
      createdAt: dateOffset(-(idx % 8)),
    })

    add({
      studentId: s.id,
      category: 'Competency Completion Status',
      examName,
      department: dept,
      checkedAt: dateOffset(-(idx % 7)),
      requiredCompetencies: DEFAULT_REQUIRED_COMPETENCIES,
      completedCompetencies: compCompleted,
      competencyMet: compCompleted >= DEFAULT_REQUIRED_COMPETENCIES,
      eligible: compCompleted >= DEFAULT_REQUIRED_COMPETENCIES,
      status: compCompleted >= DEFAULT_REQUIRED_COMPETENCIES ? 'Verified' : 'Pending',
      remarks: 'CBME competency milestones checked.',
      createdBy: s.id,
      createdAt: dateOffset(-(idx % 7)),
    })

    add({
      studentId: s.id,
      category: 'Thesis Submission Verification',
      examName,
      department: dept,
      checkedAt: dateOffset(-(idx % 5)),
      thesisSubmitted: thesisOk,
      thesisVerifiedAt: thesisOk ? dateOffset(-(idx % 20)) : undefined,
      thesisDocumentRef: thesisOk ? `SUB-${dept.slice(0, 3)}-${2025}-${idx + 1}` : undefined,
      eligible: thesisOk,
      status: thesisOk ? 'Verified' : 'Not Met',
      remarks: 'Thesis/dissertation submission verified with research cell.',
      createdBy: s.id,
      createdAt: dateOffset(-(idx % 5)),
    })

    const allMet =
      attPct >= DEFAULT_REQUIRED_ATTENDANCE_PCT &&
      logCompleted >= DEFAULT_REQUIRED_LOGBOOK_ENTRIES &&
      compCompleted >= DEFAULT_REQUIRED_COMPETENCIES &&
      thesisOk

    add({
      studentId: s.id,
      category: 'Eligibility Certification',
      examName,
      department: dept,
      checkedAt: dateOffset(-(idx % 3)),
      requiredAttendancePct: DEFAULT_REQUIRED_ATTENDANCE_PCT,
      actualAttendancePct: attPct,
      attendanceMet: attPct >= DEFAULT_REQUIRED_ATTENDANCE_PCT,
      requiredLogbookEntries: DEFAULT_REQUIRED_LOGBOOK_ENTRIES,
      completedLogbookEntries: logCompleted,
      logbookMet: logCompleted >= DEFAULT_REQUIRED_LOGBOOK_ENTRIES,
      requiredCompetencies: DEFAULT_REQUIRED_COMPETENCIES,
      completedCompetencies: compCompleted,
      competencyMet: compCompleted >= DEFAULT_REQUIRED_COMPETENCIES,
      thesisSubmitted: thesisOk,
      eligible: allMet,
      certifiedBy: allMet ? 'Dr. HOD / PG Coordinator' : undefined,
      certifiedAt: allMet ? dateOffset(-(idx % 2)) : undefined,
      certificateNo: allMet ? `ELIG-${dept.slice(0, 3).toUpperCase()}-${2025}-${String(idx + 1).padStart(4, '0')}` : undefined,
      status: allMet ? 'Certified' : idx % 4 === 0 ? 'Pending' : 'Rejected',
      remarks: allMet
        ? 'All criteria met — eligible for university examination.'
        : 'One or more criteria not met — not eligible for certification.',
      createdBy: s.id,
      createdAt: dateOffset(-(idx % 3)),
    })
  })

  return out
}

export function migrateLegacyExamEligibility(row: PgExamEligibility): PgExamEligibility {
  if (!row.category) {
    row.category = 'Eligibility Certification'
  }
  if (!row.status) {
    row.status = row.eligible ? 'Certified' : 'Not Met'
  }
  if (!row.examName) {
    row.examName = 'University Examination'
  }
  return row
}
