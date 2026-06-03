import type { Student } from '@/types'
import type {
  PgCompetencyAchievementLevel,
  PgCompetencyCategory,
  PgCompetencyRecord,
  PgCompetencyStatus,
} from '@/types/pg'
import { isPgStudent } from '@/data/pgStudents'

export const PG_COMPETENCY_CATEGORIES: PgCompetencyCategory[] = [
  'Competency Mapping',
  'Skill Achievement',
  'Procedure Competency',
  'Clinical Competency Assessment',
  'Milestone Tracking',
]

export const PG_COMPETENCY_STATUSES: PgCompetencyStatus[] = [
  'Draft',
  'In Progress',
  'Achieved',
  'Verified',
  'Not Met',
]

export const PG_COMPETENCY_LEVELS = ['K1', 'K2', 'K3', 'K4', 'P1', 'P2', 'P3', 'P4', 'SH', 'PS']

export const PG_ACHIEVEMENT_LEVELS: PgCompetencyAchievementLevel[] = [
  'Not Started',
  'In Progress',
  'Achieved',
  'Verified',
]

export function canPgCompetencyCrud(role: string | undefined): boolean {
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

export function nextPgCompetencyId(existing: { id: string }[]): string {
  const nums = existing.map((r) => parseInt(r.id.replace(/\D/g, ''), 10)).filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `PGCOMP${String(next).padStart(5, '0')}`
}

export function filterPgCompetencies(
  records: PgCompetencyRecord[],
  opts: {
    category?: PgCompetencyCategory
    studentId?: string
    status?: PgCompetencyStatus | 'All'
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

export function pgCompetencySummary(records: PgCompetencyRecord[]) {
  return {
    total: records.length,
    mapping: records.filter((r) => r.category === 'Competency Mapping').length,
    skills: records.filter((r) => r.category === 'Skill Achievement').length,
    procedures: records.filter((r) => r.category === 'Procedure Competency').length,
    clinical: records.filter((r) => r.category === 'Clinical Competency Assessment').length,
    milestones: records.filter((r) => r.category === 'Milestone Tracking').length,
    achieved: records.filter((r) => r.status === 'Achieved' || r.status === 'Verified').length,
    inProgress: records.filter((r) => r.status === 'In Progress').length,
    verified: records.filter((r) => r.status === 'Verified').length,
  }
}

export function buildPgCompetenciesDemo(students: Student[]): PgCompetencyRecord[] {
  const pg = students.filter(isPgStudent)
  const out: PgCompetencyRecord[] = []
  let seq = 0

  const add = (entry: Omit<PgCompetencyRecord, 'id'>) => {
    seq++
    out.push({ ...entry, id: `PGCOMP${String(seq).padStart(5, '0')}` })
  }

  pg.forEach((s, idx) => {
    const dept = s.department
    const year = s.year ?? `Year ${(idx % 3) + 1}`

    add({
      studentId: s.id,
      category: 'Competency Mapping',
      competencyCode: `CM-${dept.slice(0, 3).toUpperCase()}-${String((idx % 5) + 1).padStart(2, '0')}`,
      competencyTitle: ['History taking', 'Physical examination', 'Diagnosis formulation', 'Management planning', 'Communication skills'][idx % 5]!,
      department: dept,
      level: PG_COMPETENCY_LEVELS[idx % PG_COMPETENCY_LEVELS.length],
      mappedToCurriculum: `${dept} CBME Curriculum — Module ${(idx % 4) + 1}`,
      targetLevel: PG_COMPETENCY_LEVELS[(idx + 2) % PG_COMPETENCY_LEVELS.length],
      achievementLevel: idx % 3 === 0 ? 'In Progress' : 'Achieved',
      status: idx % 4 === 0 ? 'In Progress' : 'Verified',
      verifiedBy: idx % 4 !== 0 ? 'Dr. Faculty Guide' : undefined,
      verifiedAt: idx % 4 !== 0 ? dateOffset(-10) : undefined,
      achievedAt: idx % 4 !== 0 ? dateOffset(-12) : undefined,
      createdBy: s.id,
      createdAt: dateOffset(-30),
    })

    add({
      studentId: s.id,
      category: 'Skill Achievement',
      competencyCode: `SK-${String((idx % 8) + 1).padStart(3, '0')}`,
      competencyTitle: 'Skill acquisition progress',
      skillName: ['IV cannulation', 'Suturing', 'ECG interpretation', 'ABG analysis', 'Ultrasound basics'][idx % 5]!,
      department: dept,
      level: PG_COMPETENCY_LEVELS[(idx + 1) % PG_COMPETENCY_LEVELS.length],
      achievementLevel: idx % 2 === 0 ? 'Achieved' : 'In Progress',
      status: idx % 2 === 0 ? 'Achieved' : 'In Progress',
      achievedAt: idx % 2 === 0 ? dateOffset(-5) : undefined,
      verifiedBy: idx % 2 === 0 ? 'Dr. Faculty Guide' : undefined,
      verifiedAt: idx % 2 === 0 ? dateOffset(-3) : undefined,
      remarks: 'Demonstrated under supervision with checklist completion.',
      createdBy: s.id,
      createdAt: dateOffset(-20),
    })

    add({
      studentId: s.id,
      category: 'Procedure Competency',
      competencyCode: `PR-${String((idx % 6) + 1).padStart(3, '0')}`,
      competencyTitle: 'Procedure log competency',
      procedureName: ['Central line', 'Lumbar puncture', 'Chest tube insertion', 'Endotracheal intubation', 'Wound debridement'][idx % 5]!,
      department: dept,
      level: 'P2',
      requiredCount: 10,
      achievedCount: 3 + (idx % 8),
      achievementLevel: idx % 3 === 0 ? 'In Progress' : 'Achieved',
      status: idx % 3 === 0 ? 'In Progress' : idx % 3 === 1 ? 'Achieved' : 'Verified',
      achievedAt: idx % 3 !== 0 ? dateOffset(-7) : undefined,
      verifiedBy: idx % 3 === 2 ? 'Dr. HOD' : undefined,
      verifiedAt: idx % 3 === 2 ? dateOffset(-2) : undefined,
      createdBy: s.id,
      createdAt: dateOffset(-15),
    })

    add({
      studentId: s.id,
      category: 'Clinical Competency Assessment',
      competencyCode: `CL-${String((idx % 4) + 1).padStart(3, '0')}`,
      competencyTitle: 'Clinical competency evaluation',
      clinicalDomain: ['OPD', 'Emergency', 'Ward', 'ICU'][idx % 4]!,
      department: dept,
      assessmentDate: dateOffset(-(idx % 14)),
      score: 65 + (idx % 30),
      maxScore: 100,
      level: PG_COMPETENCY_LEVELS[idx % 4]!,
      achievementLevel: idx % 5 === 0 ? 'In Progress' : 'Verified',
      status: idx % 5 === 0 ? 'In Progress' : 'Verified',
      verifiedBy: 'Dr. Faculty Guide',
      verifiedAt: dateOffset(-(idx % 10)),
      remarks: 'Formative clinical assessment — DOPS / Mini-CEX.',
      createdBy: s.id,
      createdAt: dateOffset(-(idx % 14)),
    })

    add({
      studentId: s.id,
      category: 'Milestone Tracking',
      competencyCode: `MS-${year.replace(/\s/g, '')}-${String((idx % 3) + 1).padStart(2, '0')}`,
      competencyTitle: `${year} milestone — ${['Foundation', 'Intermediate', 'Advanced'][idx % 3]}`,
      milestoneYear: year,
      milestonePeriod: ['Semester 1', 'Semester 2', 'Annual'][idx % 3]!,
      milestoneTarget: ['Complete core rotations', 'Clear formative exam', 'Thesis protocol approval'][idx % 3]!,
      department: dept,
      achievementLevel: idx % 4 === 0 ? 'Not Started' : idx % 4 === 1 ? 'In Progress' : 'Achieved',
      status: idx % 4 === 0 ? 'Draft' : idx % 4 === 1 ? 'In Progress' : idx % 4 === 2 ? 'Achieved' : 'Verified',
      achievedAt: idx % 4 >= 2 ? dateOffset(-(idx % 20)) : undefined,
      verifiedBy: idx % 4 === 3 ? 'Dr. HOD' : undefined,
      verifiedAt: idx % 4 === 3 ? dateOffset(-1) : undefined,
      createdBy: s.id,
      createdAt: dateOffset(-45),
    })
  })

  return out
}

export function migrateLegacyCompetencyRecord(row: PgCompetencyRecord): PgCompetencyRecord {
  if (!row.category) {
    row.category = 'Competency Mapping'
  }
  if (!row.status) {
    row.status = row.verifiedBy ? 'Verified' : row.achievedAt ? 'Achieved' : 'In Progress'
  }
  return row
}
