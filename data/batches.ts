import type { AcademicBatch, AcademicUnit, Assessment, Faculty, PracticalBatch, Student, TimetableSlot, YearLevel } from '@/types'

export type GroupFilterValue = string

/** Total active-student capacity for an admission batch (sum of cohort sizes). */
export function expectedStudentsForBatch(batch: AcademicBatch): number {
  return batch.cohortSizes.reduce((sum, n) => sum + n, 0)
}

export function compareRollNumbers(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
}

export function sortStudentsByRoll(students: Student[]): Student[] {
  return [...students].sort((a, b) => compareRollNumbers(a.rollNo, b.rollNo) || a.name.localeCompare(b.name))
}

/** Split batch students into sub-cohorts using roll-number order and cohort sizes. */
export function cohortStudentSlices(batchStudents: Student[], cohortSizes: number[]): Student[][] {
  const sorted = sortStudentsByRoll(batchStudents.filter((s) => s.status === 'Active'))
  const slices: Student[][] = []
  let offset = 0
  for (const size of cohortSizes) {
    slices.push(sorted.slice(offset, offset + size))
    offset += size
  }
  return slices
}

const DEFAULT_BATCH_YEARS: YearLevel[] = ['1st Year', '2nd Year', '3rd Year', '4th Year']

/**
 * Assign students to admission batches in roll-number order until each batch
 * reaches its cohort capacity. Rebuild academic units from cohort sizes.
 */
export function realignStudentsToCohortSizes(
  students: Student[],
  batches: AcademicBatch[],
  yearByBatchIndex: YearLevel[] = DEFAULT_BATCH_YEARS
): AcademicUnit[] {
  const active = sortStudentsByRoll(students.filter((s) => s.status === 'Active'))
  let cursor = 0

  for (let bi = 0; bi < batches.length; bi++) {
    const batch = batches[bi]!
    const capacity = expectedStudentsForBatch(batch)
    const year = yearByBatchIndex[bi] ?? yearByBatchIndex[yearByBatchIndex.length - 1] ?? '1st Year'

    for (let i = 0; i < capacity && cursor < active.length; i++, cursor++) {
      const student = active[cursor]!
      if (student.batch !== batch.name) {
        student.batch = batch.name
      }
      if (student.year !== year) {
        student.year = year
      }
    }
  }

  for (; cursor < active.length; cursor++) {
    const student = active[cursor]!
    if (student.batch) {
      student.batch = undefined
      student.academicUnitId = undefined
    }
  }

  const units = rebuildAcademicUnitsFromCohortSizes(students, batches)
  return units
}

/** Build academic units from admission-batch cohort sizes and roll-number ranges. */
export function rebuildAcademicUnitsFromCohortSizes(
  students: Student[],
  batches: AcademicBatch[],
  existingUnits: AcademicUnit[] = []
): AcademicUnit[] {
  const units: AcademicUnit[] = []
  let unitSeq = 1

  for (const batch of batches) {
    const batchStudents = sortStudentsByRoll(
      students.filter((s) => s.batch === batch.name && s.status === 'Active')
    )
    const slices = cohortStudentSlices(batchStudents, batch.cohortSizes)

    for (let ci = 0; ci < slices.length; ci++) {
      const slice = slices[ci]!
      if (!slice.length) continue

      const unitName = `Unit ${ci + 1}`
      const existing = existingUnits.find(
        (u) => u.batch === batch.name && u.name === unitName && u.year === slice[0]!.year
      )
      const unitId = existing?.id ?? `AU${String(unitSeq++).padStart(4, '0')}`
      const studentIds = slice.map((s) => s.id)

      units.push({
        id: unitId,
        name: unitName,
        year: slice[0]!.year,
        batch: batch.name,
        studentCount: slice.length,
        rollFrom: slice[0]!.rollNo,
        rollTo: slice[slice.length - 1]!.rollNo,
        facultyId: existing?.facultyId,
        facultyName: existing?.facultyName,
        studentIds,
      })

      for (const student of slice) {
        student.academicUnitId = unitId
      }
    }
  }

  const assignedIds = new Set(units.flatMap((u) => u.studentIds ?? []))
  for (const student of students) {
    if (student.academicUnitId && !assignedIds.has(student.id)) {
      student.academicUnitId = undefined
    }
  }

  return units
}

export function parseGroupFilter(value: GroupFilterValue): {
  kind: 'all' | 'admissionBatch' | 'unit' | 'practical'
  id?: string
  label?: string
} {
  if (!value || value === 'all') return { kind: 'all' }
  if (value.startsWith('batch:')) return { kind: 'admissionBatch', label: value.slice(6) }
  if (value.startsWith('unit:')) return { kind: 'unit', id: value.slice(5) }
  if (value.startsWith('practical:')) return { kind: 'practical', id: value.slice(10) }
  return { kind: 'all' }
}

export function resolveStudentUnit(student: Student, units: AcademicUnit[]): AcademicUnit | undefined {
  if (student.academicUnitId) {
    const byId = units.find((u) => u.id === student.academicUnitId)
    if (byId) return byId
  }
  const inList = units.find((u) => u.studentIds?.includes(student.id))
  if (inList) return inList
  const sameBatch = units.filter(
    (u) => u.year === student.year && admissionBatchLabelsMatch(student.batch, u.batch)
  )
  if (!sameBatch.length) {
    return units.find(
      (u) => u.year === student.year && admissionBatchLabelsMatch(student.batch, u.batch)
    )
  }
  const byRoll = sameBatch.find((u) => {
    if (!u.rollFrom || !u.rollTo || !student.rollNo) return false
    return (
      compareRollNumbers(student.rollNo, u.rollFrom) >= 0 &&
      compareRollNumbers(student.rollNo, u.rollTo) <= 0
    )
  })
  return byRoll ?? sameBatch[0]
}

export function resolveStudentPracticalBatches(
  student: Student,
  batches: PracticalBatch[],
  unit?: AcademicUnit
): PracticalBatch[] {
  const byId = (student.practicalBatchIds ?? [])
    .map((id) => batches.find((b) => b.id === id))
    .filter((b): b is PracticalBatch => !!b)
  if (byId.length) return byId

  const labels = new Set<string>()
  if (student.batch) labels.add(student.batch)
  if (unit?.name) labels.add(unit.name)
  return batches.filter(
    (b) =>
      b.year === student.year &&
      (labels.has(b.batch) || b.batch === student.batch || b.batch === unit?.name)
  )
}

export function admissionBatchLabelsMatch(
  studentBatch: string | undefined,
  slotBatch: string | undefined
): boolean {
  const normalize = (s: string) => s.trim().toLowerCase().replace(/^batch\s*/i, '').replace(/\s+/g, '')
  const slot = normalize(slotBatch || '')
  if (!slot) return true
  const st = normalize(studentBatch || '')
  return st === slot
}

/** Derive admission batch name from roll numbers like `Batch1-0042` → `Batch 1`. */
export function inferAdmissionBatchFromRollNo(
  rollNo: string,
  batches: AcademicBatch[] = []
): string | undefined {
  const m = rollNo.trim().match(/^Batch\s*(\d+)/i)
  if (!m) return undefined
  const canonical = `Batch ${m[1]}`
  if (batches.length) {
    const hit = batches.find((b) => admissionBatchLabelsMatch(b.name, canonical))
    if (hit) return hit.name
  }
  return canonical
}

/** Map MBBS phase year to default admission batch index (Batch 1 / 2 / 3). */
export function inferAdmissionBatchFromYear(
  year: YearLevel,
  batches: AcademicBatch[]
): string | undefined {
  const order: YearLevel[] = ['1st Year', '2nd Year', '3rd Year', '4th Year']
  const idx = order.indexOf(year)
  if (idx < 0 || idx >= batches.length) return undefined
  return batches[idx]?.name
}

export function expectedStudentsForBatchName(
  batchName: string | undefined,
  batches: AcademicBatch[]
): number | undefined {
  if (!batchName) return undefined
  const batch = batches.find((b) => admissionBatchLabelsMatch(b.name, batchName))
  return batch ? expectedStudentsForBatch(batch) : undefined
}

export type StudentBatchContext = {
  batchName?: string
  admissionBatch?: AcademicBatch
  unit?: AcademicUnit
  practicalGroups: PracticalBatch[]
  groupLabel: string
}

/** Resolve admission batch, unit, and practical groups with fallbacks for legacy data. */
export function resolveStudentBatchContext(
  student: Student,
  batches: AcademicBatch[],
  units: AcademicUnit[],
  practicalBatches: PracticalBatch[],
  fallbackBatches: AcademicBatch[] = []
): StudentBatchContext {
  const catalog = batches.length ? batches : fallbackBatches

  let batchName =
    student.batch?.trim() ||
    inferAdmissionBatchFromRollNo(student.rollNo, catalog) ||
    inferAdmissionBatchFromYear(student.year, catalog) ||
    undefined

  const studentForLookup =
    batchName && !student.batch?.trim() ? { ...student, batch: batchName } : student

  let unit = resolveStudentUnit(studentForLookup, units)
  if (!batchName && unit?.batch) batchName = unit.batch

  let admissionBatch = catalog.find((b) => admissionBatchLabelsMatch(batchName, b.name))
  const practicalGroups = resolveStudentPracticalBatches(studentForLookup, practicalBatches, unit)
  const groupLabel = groupLabelForStudent(studentForLookup, units, practicalBatches)

  if (!admissionBatch && batchName && fallbackBatches.length) {
    admissionBatch = fallbackBatches.find((b) => admissionBatchLabelsMatch(batchName, b.name))
  }

  return {
    batchName: batchName || admissionBatch?.name,
    admissionBatch,
    unit,
    practicalGroups,
    groupLabel: groupLabel === '—' && batchName ? batchName : groupLabel,
  }
}

export function studentsSharingAdmissionBatch(
  student: Student,
  students: Student[],
  batchName: string | undefined,
  units: AcademicUnit[]
): Student[] {
  if (!batchName) {
    const unit = resolveStudentUnit(student, units)
    if (!unit) return [student]
    const ids = new Set(unit.studentIds ?? [])
    return students.filter(
      (s) => s.status === 'Active' && s.year === student.year && (ids.has(s.id) || s.academicUnitId === unit.id)
    )
  }
  return students.filter(
    (s) =>
      s.status === 'Active' &&
      s.year === student.year &&
      (admissionBatchLabelsMatch(s.batch, batchName) ||
        admissionBatchLabelsMatch(resolveStudentUnit(s, units)?.batch, batchName))
  )
}

/** Back-fill missing batch master rows and academic units in cached datasets. */
export function repairStudentBatchData(
  students: Student[],
  batches: AcademicBatch[],
  academicUnits: AcademicUnit[],
  defaultBatches: () => AcademicBatch[]
): { batches: AcademicBatch[]; academicUnits: AcademicUnit[]; changed: boolean } {
  let changed = false
  let nextBatches = batches
  let nextUnits = academicUnits

  if (!nextBatches.length && students.some((s) => s.status === 'Active')) {
    nextBatches = defaultBatches()
    changed = true
  }

  for (const s of students) {
    if (s.status !== 'Active') continue
    if (s.batch?.trim()) continue
    const inferred =
      inferAdmissionBatchFromRollNo(s.rollNo, nextBatches) ||
      inferAdmissionBatchFromYear(s.year, nextBatches)
    if (inferred) {
      s.batch = inferred
      changed = true
    }
  }

  const hasBatchStudents = students.some((s) => s.batch && s.status === 'Active')
  const unitsIncomplete =
    !nextUnits.length ||
    students.some((s) => s.batch && s.status === 'Active' && !resolveStudentUnit(s, nextUnits))

  if (hasBatchStudents && nextBatches.length && unitsIncomplete) {
    nextUnits = rebuildAcademicUnitsFromCohortSizes(students, nextBatches, nextUnits)
    changed = true
  }

  for (const s of students) {
    if (s.batch?.trim()) continue
    const unit = resolveStudentUnit(s, nextUnits)
    if (unit?.batch) {
      s.batch = unit.batch
      changed = true
    }
  }

  return { batches: nextBatches, academicUnits: nextUnits, changed }
}

export function groupFilterFromSlot(slot: TimetableSlot): GroupFilterValue {
  if (slot.practicalBatchId) return `practical:${slot.practicalBatchId}`
  if (slot.unitId) return `unit:${slot.unitId}`
  if (slot.admissionBatch) return `batch:${slot.admissionBatch}`
  return 'all'
}

export function studentsForTimetableSlot(
  slot: TimetableSlot,
  students: Student[],
  units: AcademicUnit[] = [],
  practicalBatches: PracticalBatch[] = []
): Student[] {
  const inYear = students.filter((s) => s.year === slot.year && s.status === 'Active')

  if (slot.practicalBatchId) {
    const pb = practicalBatches.find((b) => b.id === slot.practicalBatchId)
    if (pb) {
      const list = studentsInPracticalBatch(pb, inYear)
      if (list.length) return list
    }
  }

  if (slot.unitId) {
    const unit = units.find((u) => u.id === slot.unitId)
    if (unit) {
      const list = studentsInUnit(unit, inYear)
      if (list.length) return list
    }
  }

  const filter = groupFilterFromSlot(slot)
  if (filter !== 'all') {
    const filtered = inYear.filter((s) =>
      studentMatchesGroupFilter(s, filter, units, practicalBatches)
    )
    if (filtered.length) return filtered
  }

  // Fallback: whole phase cohort (same year) — all students attend shared lecture subjects
  return inYear
}

export function studentMatchesGroupFilter(
  student: Student,
  filter: GroupFilterValue,
  units: AcademicUnit[] = [],
  practicalBatches: PracticalBatch[] = []
): boolean {
  const parsed = parseGroupFilter(filter)
  if (parsed.kind === 'all') return true
  if (parsed.kind === 'admissionBatch') {
    const label = parsed.label || ''
    if (admissionBatchLabelsMatch(student.batch, label)) return true
    if (student.academicUnitId) {
      const unit = units.find((u) => u.id === student.academicUnitId)
      if (unit && admissionBatchLabelsMatch(unit.batch, label)) return true
    }
    return false
  }
  if (parsed.kind === 'unit') return student.academicUnitId === parsed.id
  if (parsed.kind === 'practical') return (student.practicalBatchIds ?? []).includes(parsed.id || '')
  return true
}

export function slotMatchesGroupFilter(slot: TimetableSlot, filter: GroupFilterValue): boolean {
  const parsed = parseGroupFilter(filter)
  if (parsed.kind === 'all') return true
  const unscoped = !slot.admissionBatch && !slot.unitId && !slot.practicalBatchId
  if (unscoped) return true
  if (parsed.kind === 'admissionBatch') return slot.admissionBatch === parsed.label
  if (parsed.kind === 'unit') return slot.unitId === parsed.id
  if (parsed.kind === 'practical') return slot.practicalBatchId === parsed.id
  return true
}

export function slotBatchDisplay(slot: TimetableSlot): string {
  const parts: string[] = []
  if (slot.admissionBatch) parts.push(slot.admissionBatch)
  if (slot.groupLabel && slot.groupLabel !== slot.admissionBatch) parts.push(slot.groupLabel)
  return parts.join(' · ')
}

export function studentsInUnit(unit: AcademicUnit, students: Student[]): Student[] {
  if (unit.studentIds?.length) {
    const set = new Set(unit.studentIds)
    return students.filter((s) => set.has(s.id))
  }
  return students.filter((s) => {
    if (s.academicUnitId === unit.id) return true
    if (s.year !== unit.year || (s.batch || '') !== unit.batch) return false
    if (unit.rollFrom && unit.rollTo && s.rollNo) {
      return (
        compareRollNumbers(s.rollNo, unit.rollFrom) >= 0 &&
        compareRollNumbers(s.rollNo, unit.rollTo) <= 0
      )
    }
    return false
  })
}

export function studentsInPracticalBatch(batch: PracticalBatch, students: Student[]): Student[] {
  if (batch.studentIds?.length) {
    const set = new Set(batch.studentIds)
    return students.filter((s) => set.has(s.id))
  }
  return students.filter((s) => (s.practicalBatchIds ?? []).includes(batch.id))
}

export function syncUnitStudentLinks(
  students: Student[],
  unitId: string,
  studentIds: string[]
): void {
  const set = new Set(studentIds)
  for (const s of students) {
    if (set.has(s.id)) s.academicUnitId = unitId
    else if (s.academicUnitId === unitId) s.academicUnitId = undefined
  }
}

export function syncPracticalBatchStudentLinks(
  students: Student[],
  batchId: string,
  studentIds: string[]
): void {
  const set = new Set(studentIds)
  for (const s of students) {
    const ids = new Set(s.practicalBatchIds ?? [])
    if (set.has(s.id)) ids.add(batchId)
    else ids.delete(batchId)
    s.practicalBatchIds = ids.size ? Array.from(ids) : undefined
  }
}

/** Move a student to another admission batch and unlink units/groups tied to the old batch. */
export function moveStudentToAdmissionBatch(
  studentId: string,
  newBatch: string,
  students: Student[],
  units: AcademicUnit[],
  practicalBatches: PracticalBatch[]
): boolean {
  const student = students.find((s) => s.id === studentId)
  if (!student || (student.batch || '') === newBatch) return false

  student.batch = newBatch

  if (student.academicUnitId) {
    const unit = units.find((u) => u.id === student.academicUnitId)
    if (unit && unit.batch !== newBatch) {
      if (unit.studentIds?.length) {
        unit.studentIds = unit.studentIds.filter((id) => id !== studentId)
        unit.studentCount = unit.studentIds.length
      }
      student.academicUnitId = undefined
    }
  }

  if (student.practicalBatchIds?.length) {
    const kept: string[] = []
    for (const pbId of student.practicalBatchIds) {
      const pb = practicalBatches.find((b) => b.id === pbId)
      if (pb && pb.batch !== newBatch) {
        if (pb.studentIds?.length) {
          pb.studentIds = pb.studentIds.filter((id) => id !== studentId)
          pb.studentCount = pb.studentIds.length
        }
        continue
      }
      if (pb) kept.push(pbId)
    }
    student.practicalBatchIds = kept.length ? kept : undefined
  }

  return true
}

/** Bulk-move students to another admission batch. Returns count moved. */
export function moveStudentsToAdmissionBatch(
  studentIds: string[],
  newBatch: string,
  students: Student[],
  units: AcademicUnit[],
  practicalBatches: PracticalBatch[]
): number {
  let moved = 0
  for (const id of studentIds) {
    if (moveStudentToAdmissionBatch(id, newBatch, students, units, practicalBatches)) moved++
  }
  return moved
}

/** Move a student to another unit within the same admission batch. */
export function moveStudentToUnit(
  studentId: string,
  targetUnitId: string,
  students: Student[],
  units: AcademicUnit[]
): boolean {
  const student = students.find((s) => s.id === studentId)
  const target = units.find((u) => u.id === targetUnitId)
  if (!student || !target) return false
  if ((student.batch || '') !== target.batch) return false
  if (student.academicUnitId === targetUnitId) return false

  if (student.academicUnitId) {
    const prev = units.find((u) => u.id === student.academicUnitId)
    if (prev?.studentIds) {
      prev.studentIds = prev.studentIds.filter((id) => id !== studentId)
      prev.studentCount = prev.studentIds.length
    }
  }

  student.academicUnitId = targetUnitId
  if (!target.studentIds) target.studentIds = []
  if (!target.studentIds.includes(studentId)) {
    target.studentIds.push(studentId)
    target.studentCount = target.studentIds.length
  }

  const batchUnits = units.filter((u) => u.batch === target.batch && u.year === target.year)
  for (const unit of batchUnits) {
    const rolls = (unit.studentIds ?? [])
      .map((id) => students.find((s) => s.id === id))
      .filter((s): s is Student => !!s)
    const sorted = sortStudentsByRoll(rolls)
    unit.studentCount = sorted.length
    unit.rollFrom = sorted[0]?.rollNo
    unit.rollTo = sorted[sorted.length - 1]?.rollNo
  }

  return true
}

export function rosterStudentsForBatch(
  students: Student[],
  batchName: string | undefined,
  allowedYears: YearLevel[] = []
): Student[] {
  return students
    .filter((s) => {
      if (s.status !== 'Active') return false
      if (allowedYears.length && !allowedYears.includes(s.year)) return false
      if (batchName === undefined) return !(s.batch || '').trim()
      return (s.batch || '') === batchName
    })
    .sort((a, b) => compareRollNumbers(a.rollNo, b.rollNo) || a.name.localeCompare(b.name))
}

export function isStudentLinkedToFaculty(
  student: Student,
  facultyId: string | undefined,
  facultyName: string | undefined,
  mentorFor: string[],
  units: AcademicUnit[],
  practicalBatches: PracticalBatch[]
): boolean {
  if (!facultyId && !facultyName) return false
  if (mentorFor.includes(student.id)) return true
  if (student.mentorId === facultyId) return true
  if (student.mentor === facultyId) return true
  if (facultyName && student.mentor === facultyName) return true
  if (facultyId && units.some((u) => u.facultyId === facultyId && u.studentIds?.includes(student.id))) {
    return true
  }
  if (
    facultyId &&
    practicalBatches.some((b) => b.facultyId === facultyId && b.studentIds?.includes(student.id))
  ) {
    return true
  }
  if (student.academicUnitId) {
    const u = units.find((x) => x.id === student.academicUnitId)
    if (u?.facultyId === facultyId) return true
  }
  if ((student.practicalBatchIds ?? []).some((id) => practicalBatches.find((b) => b.id === id)?.facultyId === facultyId)) {
    return true
  }
  return false
}

export type StudentFacultyAssignment = {
  facultyId: string
  facultyName: string
  department?: string
  designation?: string
  roles: string[]
}

function findFacultyByRef(faculty: Faculty[], id?: string, name?: string): Faculty | undefined {
  if (id) {
    const byId = faculty.find((f) => f.id === id)
    if (byId) return byId
  }
  if (!name?.trim()) return undefined
  const n = name.trim()
  return faculty.find((f) => f.name === n || f.id === n)
}

/** All faculty linked to a student via mentor, academic unit, or practical batch. */
export function assignedFacultyForStudent(
  student: Student,
  faculty: Faculty[],
  units: AcademicUnit[],
  practicalBatches: PracticalBatch[]
): StudentFacultyAssignment[] {
  const byKey = new Map<string, StudentFacultyAssignment>()

  function add(role: string, id?: string, name?: string) {
    const fac = findFacultyByRef(faculty, id, name)
    const key = fac?.id || id || name?.trim()
    if (!key) return
    const existing = byKey.get(key)
    if (existing) {
      if (!existing.roles.includes(role)) existing.roles.push(role)
      return
    }
    byKey.set(key, {
      facultyId: fac?.id || id || '',
      facultyName: fac?.name || name || id || '—',
      department: fac?.department,
      designation: fac?.designation,
      roles: [role],
    })
  }

  if (student.mentorId || student.mentor) add('Mentor', student.mentorId, student.mentor)

  for (const f of faculty) {
    if (f.mentorFor?.includes(student.id)) add('Mentor', f.id, f.name)
  }

  const unitIds = new Set<string>()
  if (student.academicUnitId) unitIds.add(student.academicUnitId)
  for (const u of units) {
    if (u.studentIds?.includes(student.id)) unitIds.add(u.id)
  }
  for (const unitId of unitIds) {
    const u = units.find((x) => x.id === unitId)
    if (!u) continue
    add(`Academic unit · ${u.name}`, u.facultyId, u.facultyName)
  }

  const practicalIds = new Set<string>(student.practicalBatchIds ?? [])
  for (const b of practicalBatches) {
    if (b.studentIds?.includes(student.id)) practicalIds.add(b.id)
  }
  for (const batchId of practicalIds) {
    const b = practicalBatches.find((x) => x.id === batchId)
    if (!b) continue
    add(`Practical · ${b.name}`, b.facultyId, b.facultyName)
  }

  return Array.from(byKey.values()).sort((a, b) => a.facultyName.localeCompare(b.facultyName))
}

export function cohortStudentsForAssessment(
  students: Student[],
  year: Student['year'],
  scope: AssessmentGroupScope,
  units: AcademicUnit[],
  practicalBatches: PracticalBatch[]
): Student[] {
  const inYear = students.filter((s) => s.year === year && s.status === 'Active')
  if (scope.kind === 'year') return inYear
  if (scope.kind === 'admissionBatch') {
    return inYear.filter((s) => (s.batch || '') === scope.batch)
  }
  if (scope.kind === 'unit') {
    const unit = units.find((u) => u.id === scope.unitId)
    return unit ? studentsInUnit(unit, inYear) : inYear
  }
  if (scope.kind === 'practical') {
    const pb = practicalBatches.find((b) => b.id === scope.practicalBatchId)
    return pb ? studentsInPracticalBatch(pb, inYear) : inYear
  }
  return inYear
}

export type AssessmentGroupScope =
  | { kind: 'year' }
  | { kind: 'admissionBatch'; batch: string }
  | { kind: 'unit'; unitId: string; label: string }
  | { kind: 'practical'; practicalBatchId: string; label: string }

export function groupLabelForStudent(
  student: Student,
  units: AcademicUnit[],
  practicalBatches: PracticalBatch[]
): string {
  const unit = resolveStudentUnit(student, units)
  const prac = resolveStudentPracticalBatches(student, practicalBatches, unit)
  const parts = [student.batch, unit?.name, ...prac.map((p) => p.name)].filter(Boolean)
  return parts.join(' · ') || '—'
}

export function assessmentGroupScopeFromAssessment(a: Assessment): AssessmentGroupScope {
  if (a.groupScope === 'admissionBatch' && a.admissionBatch) {
    return { kind: 'admissionBatch', batch: a.admissionBatch }
  }
  if (a.groupScope === 'unit' && a.unitId) {
    return { kind: 'unit', unitId: a.unitId, label: a.groupLabel || a.unitId }
  }
  if (a.groupScope === 'practical' && a.practicalBatchId) {
    return { kind: 'practical', practicalBatchId: a.practicalBatchId, label: a.groupLabel || a.practicalBatchId }
  }
  return { kind: 'year' }
}
