import type { Student } from '@/types'
import type {
  PgAdmissionRecord,
  PgBatch,
  PgDepartmentAllocation,
  PgJoiningRecord,
  PgResidentModuleData,
  PgResidentProfile,
  PgYearProgression,
} from '@/types/pg'
import { isPgStudent, pgCourseLabel } from '@/data/pgStudents'

export function pgResidentRecordsForStudent(
  data: PgResidentModuleData,
  studentId: string
) {
  return {
    profile: data.pgResidents.find((r) => r.studentId === studentId),
    admission: data.pgAdmissions.find((r) => r.studentId === studentId),
    joining: data.pgJoiningRecords.find((r) => r.studentId === studentId),
    allocation: data.pgDepartmentAllocations.find((r) => r.studentId === studentId && r.status === 'Active'),
    progressions: data.pgYearProgressions.filter((r) => r.studentId === studentId),
  }
}

export function pgStudentName(students: Student[], studentId: string): string {
  return students.find((s) => s.id === studentId)?.name ?? studentId
}

export function buildPgResidentModuleDemo(students: Student[]): PgResidentModuleData {
  const pg = students.filter(isPgStudent)
  const categories: PgAdmissionRecord['admissionCategory'][] = [
    'All India Quota',
    'State Quota',
    'Management',
    'In-Service',
  ]

  const batches: PgBatch[] = [
    {
      id: 'PGB001',
      name: 'PG MD 2024',
      program: 'MD',
      session: '2024–2027',
      startYear: 2024,
      durationYears: 3,
      capacity: 30,
      enrolled: pg.filter((s) => s.courseType === 'MD').length,
      status: 'Active',
    },
    {
      id: 'PGB002',
      name: 'PG MS 2024',
      program: 'MS',
      session: '2024–2027',
      startYear: 2024,
      durationYears: 3,
      capacity: 24,
      enrolled: pg.filter((s) => s.courseType === 'MS').length,
      status: 'Active',
    },
    {
      id: 'PGB003',
      name: 'PG DM 2024',
      program: 'DM',
      session: '2024–2026',
      startYear: 2024,
      durationYears: 2,
      capacity: 6,
      enrolled: pg.filter((s) => s.courseType === 'DM').length,
      status: 'Active',
    },
    {
      id: 'PGB004',
      name: 'PG MCh 2024',
      program: 'MCh',
      session: '2024–2026',
      startYear: 2024,
      durationYears: 2,
      capacity: 4,
      enrolled: pg.filter((s) => s.courseType === 'MCh').length,
      status: 'Active',
    },
  ]

  const pgResidents: PgResidentProfile[] = []
  const pgAdmissions: PgAdmissionRecord[] = []
  const pgJoiningRecords: PgJoiningRecord[] = []
  const pgDepartmentAllocations: PgDepartmentAllocation[] = []
  const pgYearProgressions: PgYearProgression[] = []

  pg.forEach((s, idx) => {
    const program = pgCourseLabel(s)
    const batch = batches.find((b) => b.program === program)
    const pgYear = s.seatAlloted?.includes('2') ? 'PG Year 2' : 'PG Year 1'
    const seq = String(idx + 1).padStart(4, '0')

    pgResidents.push({
      id: `PGR${seq}`,
      studentId: s.id,
      registrationNo: s.rollNo,
      program,
      currentPgYear: pgYear,
      batchId: batch?.id,
      guideName: s.mentor ? `Dr. ${s.mentor.replace('FAC', 'Guide ')}` : undefined,
      emergencyContact: s.parentName,
      emergencyPhone: s.parentPhone,
      profileStatus: s.documentsVerified ? 'Complete' : 'Incomplete',
      updatedAt: s.admissionDate,
    })

    pgAdmissions.push({
      id: `PGADM${seq}`,
      studentId: s.id,
      applicationNo: `PGAPP-2024-${seq}`,
      admissionCategory: categories[idx % categories.length]!,
      admissionDate: s.admissionDate,
      program,
      session: '2024–2025',
      status: 'Confirmed',
      counsellingRound: idx % 3 === 0 ? 'Mop-up' : 'Round 2',
    })

    pgJoiningRecords.push({
      id: `PGJOIN${seq}`,
      studentId: s.id,
      admissionYear: s.admissionDate?.slice(0, 4) ?? '2024',
      reportingDate: s.admissionDate,
      bondSubmitted: idx % 5 !== 0,
      documentVerification: s.documentsVerified ? 'Complete' : idx % 2 === 0 ? 'Partial' : 'Pending',
      idCardIssued: s.documentsVerified,
      orientationCompleted: idx % 4 !== 0,
    })

    pgDepartmentAllocations.push({
      id: `PGDEPT${seq}`,
      studentId: s.id,
      department: s.department,
      unit: `Unit ${(idx % 3) + 1}`,
      allocatedDate: s.admissionDate,
      effectiveFrom: s.admissionDate,
      guideName: s.mentor ? `Dr. Faculty ${idx + 1}` : undefined,
      hodName: `Dr. HOD ${s.department.split(' ')[0]}`,
      status: 'Active',
    })

    pgYearProgressions.push({
      id: `PGPROG${seq}-1`,
      studentId: s.id,
      academicYear: '2024–2025',
      pgYear: 'PG Year 1',
      promotionDate: s.admissionDate,
      status: 'Promoted',
    })

    if (pgYear === 'PG Year 2') {
      pgYearProgressions.push({
        id: `PGPROG${seq}-2`,
        studentId: s.id,
        academicYear: '2025–2026',
        pgYear: 'PG Year 2',
        promotionDate: '2025-07-01',
        status: 'Promoted',
      })
    }
  })

  return {
    pgResidents,
    pgAdmissions,
    pgJoiningRecords,
    pgDepartmentAllocations,
    pgBatches: batches,
    pgYearProgressions,
  }
}

export function syncPgBatchEnrolledCounts(batches: PgBatch[], students: Student[]): PgBatch[] {
  return batches.map((b) => ({
    ...b,
    enrolled: students.filter((s) => isPgStudent(s) && s.courseType === b.program && s.batch?.includes(String(b.startYear))).length,
  }))
}

export function nextPgId(prefix: string, existing: { id: string }[]): string {
  const nums = existing
    .map((r) => parseInt(r.id.replace(/\D/g, ''), 10))
    .filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `${prefix}${String(next).padStart(4, '0')}`
}

export function migrateLegacyJoiningRecord(row: PgJoiningRecord): PgJoiningRecord {
  const legacy = row as PgJoiningRecord & { medicalFitness?: string; hostelAllotted?: boolean }
  if (!row.admissionYear) {
    row.admissionYear = row.reportingDate?.slice(0, 4) ?? new Date().getFullYear().toString()
  }
  delete legacy.medicalFitness
  delete legacy.hostelAllotted
  return row
}
