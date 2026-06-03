import type { Faculty, Student } from '@/types'
import type { PgAssessment, PgAssessmentCategory, PgAssessmentStatus, PgFacultyEvaluation } from '@/types/pg'
import { isPgStudent } from '@/data/pgStudents'

export const PG_ASSESSMENT_CATEGORIES: PgAssessmentCategory[] = [
  'Formative Assessment',
  'Internal Assessment',
  'Workplace-Based Assessment',
  'Faculty Feedback',
  'Resident Performance Report',
]

export const PG_ASSESSMENT_STATUSES: PgAssessmentStatus[] = [
  'Draft',
  'Submitted',
  'Reviewed',
  'Published',
]

export const PG_WPBA_TOOLS = ['Mini-CEX', 'DOPS', 'CBD', 'OSCE', 'Logbook Review', 'Multisource Feedback']

export const PG_GRADES = ['A+', 'A', 'B+', 'B', 'C', 'D', 'Pass', 'Fail', 'Satisfactory', 'Needs Improvement']

export function canPgAssessmentCrud(role: string | undefined): boolean {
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

export function nextPgAssessmentId(existing: { id: string }[]): string {
  const nums = existing.map((r) => parseInt(r.id.replace(/\D/g, ''), 10)).filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `PGASMT${String(next).padStart(5, '0')}`
}

export function filterPgAssessments(
  records: PgAssessment[],
  opts: {
    category?: PgAssessmentCategory
    studentId?: string
    status?: PgAssessmentStatus | 'All'
    department?: string
  }
) {
  return records.filter((r) => {
    if (opts.category && r.category !== opts.category) return false
    if (opts.studentId && r.studentId !== opts.studentId) return false
    if (opts.status && opts.status !== 'All' && r.status !== opts.status) return false
    if (opts.department && opts.department !== 'All' && r.department !== opts.department) return false
    return true
  })
}

export function pgAssessmentSummary(records: PgAssessment[]) {
  return {
    total: records.length,
    formative: records.filter((r) => r.category === 'Formative Assessment').length,
    internal: records.filter((r) => r.category === 'Internal Assessment').length,
    wpba: records.filter((r) => r.category === 'Workplace-Based Assessment').length,
    feedback: records.filter((r) => r.category === 'Faculty Feedback').length,
    reports: records.filter((r) => r.category === 'Resident Performance Report').length,
    reviewed: records.filter((r) => r.status === 'Reviewed' || r.status === 'Published').length,
    pending: records.filter((r) => r.status === 'Submitted').length,
  }
}

export function facultyDisplayName(faculty: Faculty[], facultyId?: string, fallback?: string): string {
  if (fallback) return fallback
  if (!facultyId) return '—'
  const f = faculty.find((x) => x.id === facultyId)
  return f?.name ?? facultyId
}

export function buildPgAssessmentsDemo(students: Student[], faculty: Faculty[]): PgAssessment[] {
  const pg = students.filter(isPgStudent)
  const deptFaculty = faculty.filter((f) => f.status === 'Active')
  const out: PgAssessment[] = []
  let seq = 0

  const add = (entry: Omit<PgAssessment, 'id'>) => {
    seq++
    out.push({ ...entry, id: `PGASMT${String(seq).padStart(5, '0')}` })
  }

  pg.forEach((s, idx) => {
    const dept = s.department
    const fac = deptFaculty[idx % Math.max(deptFaculty.length, 1)]
    const facId = fac?.id
    const facName = fac?.name ?? 'Dr. Faculty Guide'

    add({
      studentId: s.id,
      category: 'Formative Assessment',
      title: ['Topic seminar', 'Case presentation', 'Journal club presentation', 'Bedside teaching'][idx % 4]!,
      assessmentDate: dateOffset(-(idx % 20)),
      department: dept,
      type: 'Formative',
      score: 70 + (idx % 25),
      maxScore: 100,
      grade: PG_GRADES[idx % 6],
      facultyId: facId,
      facultyName: facName,
      status: idx % 3 === 0 ? 'Submitted' : 'Reviewed',
      remarks: 'Formative assessment — continuous evaluation during posting.',
      createdBy: facId,
      createdAt: dateOffset(-(idx % 20)),
    })

    add({
      studentId: s.id,
      category: 'Internal Assessment',
      title: ['Mid-term theory', 'Internal practical', 'Departmental viva', 'Integrated internal'][idx % 4]!,
      assessmentDate: dateOffset(-(idx % 30)),
      department: dept,
      type: 'Written + Practical',
      score: 55 + (idx % 40),
      maxScore: 100,
      grade: PG_GRADES[(idx + 2) % PG_GRADES.length],
      status: idx % 4 === 0 ? 'Draft' : 'Published',
      remarks: 'Internal assessment as per university calendar.',
      createdBy: facId,
      createdAt: dateOffset(-(idx % 30)),
    })

    add({
      studentId: s.id,
      category: 'Workplace-Based Assessment',
      title: `WPBA — ${PG_WPBA_TOOLS[idx % PG_WPBA_TOOLS.length]}`,
      assessmentDate: dateOffset(-(idx % 12)),
      department: dept,
      type: PG_WPBA_TOOLS[idx % PG_WPBA_TOOLS.length],
      score: 3 + (idx % 3),
      maxScore: 5,
      facultyId: facId,
      facultyName: facName,
      feedback: 'Demonstrates adequate clinical reasoning and procedural skills under supervision.',
      status: idx % 2 === 0 ? 'Reviewed' : 'Submitted',
      createdBy: facId,
      createdAt: dateOffset(-(idx % 12)),
    })

    add({
      studentId: s.id,
      category: 'Faculty Feedback',
      title: `Faculty feedback — ${facName}`,
      assessmentDate: dateOffset(-(idx % 15)),
      department: dept,
      facultyId: facId,
      facultyName: facName,
      feedback:
        'Shows good punctuality, clinical acumen, and teamwork. Needs improvement in documentation and research activity.',
      score: 4,
      maxScore: 5,
      status: 'Reviewed',
      createdBy: facId,
      createdAt: dateOffset(-(idx % 15)),
    })

    add({
      studentId: s.id,
      category: 'Resident Performance Report',
      title: `Performance report — ${s.year ?? 'Year 1'}`,
      assessmentDate: dateOffset(-(idx % 45)),
      department: dept,
      reportPeriod: ['Semester 1', 'Semester 2', 'Annual'][idx % 3]!,
      reportSummary:
        'Overall performance satisfactory. Attendance, logbook, and competency milestones on track. Recommended for progression.',
      grade: idx % 5 === 0 ? 'Needs Improvement' : 'Satisfactory',
      facultyId: facId,
      facultyName: facName,
      status: idx % 5 === 0 ? 'Draft' : 'Published',
      createdBy: facId,
      createdAt: dateOffset(-(idx % 45)),
    })
  })

  return out
}

export function migrateLegacyPgAssessment(row: PgAssessment): PgAssessment {
  const legacy = row as PgAssessment & { type?: string }
  if (!row.category) {
    const t = (legacy.type ?? '').toLowerCase()
    if (t.includes('formative')) row.category = 'Formative Assessment'
    else if (t.includes('internal')) row.category = 'Internal Assessment'
    else if (t.includes('wpba') || t.includes('mini-cex') || t.includes('dops'))
      row.category = 'Workplace-Based Assessment'
    else row.category = 'Internal Assessment'
  }
  if (!row.title) {
    row.title = legacy.type ?? row.category
  }
  if (!row.status) {
    row.status = 'Draft'
  }
  return row
}

export function migrateFacultyEvaluationToAssessment(
  evalRow: PgFacultyEvaluation,
  faculty: Faculty[]
): PgAssessment {
  const fac = faculty.find((f) => f.id === evalRow.facultyId)
  return {
    id: evalRow.id.startsWith('PGASMT') ? evalRow.id : `PGFE${evalRow.id}`,
    studentId: evalRow.studentId,
    category: 'Faculty Feedback',
    title: `Faculty feedback — ${fac?.name ?? evalRow.facultyId}`,
    assessmentDate: evalRow.assessmentDate,
    facultyId: evalRow.facultyId,
    facultyName: fac?.name,
    score: evalRow.score,
    maxScore: evalRow.score != null ? 5 : undefined,
    feedback: evalRow.remarks,
    status: evalRow.status === 'Reviewed' ? 'Reviewed' : evalRow.status === 'Submitted' ? 'Submitted' : 'Draft',
    remarks: evalRow.remarks,
    createdBy: evalRow.facultyId,
    createdAt: evalRow.assessmentDate,
  }
}

export function ensurePgAssessmentsMerged(
  assessments: PgAssessment[],
  facultyEvaluations: PgFacultyEvaluation[],
  faculty: Faculty[]
): PgAssessment[] {
  const out = [...assessments]
  const existingIds = new Set(out.map((a) => a.id))

  for (const row of assessments) {
    migrateLegacyPgAssessment(row)
  }

  for (const fe of facultyEvaluations) {
    const migrated = migrateFacultyEvaluationToAssessment(fe, faculty)
    if (!existingIds.has(migrated.id) && !out.some((a) => a.id === fe.id)) {
      out.push(migrated)
      existingIds.add(migrated.id)
    }
  }

  return out
}
