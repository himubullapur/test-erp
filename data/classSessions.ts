import { phaseLabelForYear, slotSubjectVisibleForDepartment } from '@/data/academic'
import { slotBatchDisplay, studentsForTimetableSlot } from '@/data/batches'
import type {
  AcademicUnit,
  AttendanceRecord,
  AttendanceStatus,
  PracticalBatch,
  Student,
  TimetableSlot,
  YearLevel,
} from '@/types'

export type ClassSessionSource = 'timetable' | 'attendance-only'

export interface ClassSessionOverview {
  id: string
  source: ClassSessionSource
  date: string
  day: TimetableSlot['day'] | '—'
  sessionTime: string
  subject: string
  faculty: string
  facultyId?: string
  room: string
  year: YearLevel
  type: TimetableSlot['type'] | 'Session'
  batchLabel: string
  slot?: TimetableSlot
  rosterSize: number
  present: number
  absent: number
  late: number
  leave: number
  marked: number
  unmarked: number
  /** Students who attended (Present + Late). */
  attended: number
}

export interface ClassSessionStudentRow {
  student: Student
  record?: AttendanceRecord
  status: AttendanceStatus | 'Unmarked'
}

const WEEKDAY_FROM_DATE: TimetableSlot['day'][] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function timetableDayFromDate(isoDate: string): TimetableSlot['day'] | null {
  const dayIndex = new Date(`${isoDate}T12:00:00`).getDay()
  if (dayIndex === 0) return null
  return WEEKDAY_FROM_DATE[dayIndex - 1] ?? null
}

function sessionTimeKey(slot: TimetableSlot): string {
  return `${slot.startTime}–${slot.endTime}`
}

function matchAttendance(
  records: AttendanceRecord[],
  date: string,
  subject: string,
  sessionTime: string
): AttendanceRecord[] {
  const st = sessionTime.trim()
  return records.filter(
    (a) =>
      a.date === date &&
      a.subject === subject &&
      (a.sessionTime || '').trim() === st
  )
}

function countsFromRoster(
  roster: Student[],
  records: AttendanceRecord[]
): Pick<
  ClassSessionOverview,
  'present' | 'absent' | 'late' | 'leave' | 'marked' | 'unmarked' | 'attended'
> {
  const byStudent = new Map(records.map((r) => [r.studentId, r]))
  let present = 0
  let absent = 0
  let late = 0
  let leave = 0
  let marked = 0
  for (const s of roster) {
    const rec = byStudent.get(s.id)
    if (!rec) continue
    marked++
    if (rec.status === 'Present') present++
    else if (rec.status === 'Absent') absent++
    else if (rec.status === 'Late') late++
    else if (rec.status === 'Leave') leave++
  }
  return {
    present,
    absent,
    late,
    leave,
    marked,
    unmarked: roster.length - marked,
    attended: present + late,
  }
}

export function buildClassSessionsForDate(
  date: string,
  timetable: TimetableSlot[],
  attendance: AttendanceRecord[],
  students: Student[],
  academicUnits: AcademicUnit[] = [],
  practicalBatches: PracticalBatch[] = [],
  options?: {
    yearFilter?: YearLevel | 'All'
    department?: string | null
    allowedYears?: YearLevel[]
  }
): ClassSessionOverview[] {
  const day = timetableDayFromDate(date)
  const yearFilter = options?.yearFilter ?? 'All'
  const allowedYears = options?.allowedYears
  const department = options?.department

  const sessions: ClassSessionOverview[] = []
  const seen = new Set<string>()

  const daySlots = day
    ? timetable.filter((slot) => {
        if (slot.day !== day) return false
        if (yearFilter !== 'All' && slot.year !== yearFilter) return false
        if (allowedYears?.length && !allowedYears.includes(slot.year)) return false
        if (department && !slotSubjectVisibleForDepartment(slot.subject, department)) return false
        return true
      })
    : []

  for (const slot of daySlots) {
    const sessionTime = sessionTimeKey(slot)
    const id = `slot:${slot.id}:${date}`
    if (seen.has(id)) continue
    seen.add(id)

    const roster = studentsForTimetableSlot(slot, students, academicUnits, practicalBatches)
    const records = matchAttendance(attendance, date, slot.subject, sessionTime)
    const counts = countsFromRoster(roster, records)

    sessions.push({
      id,
      source: 'timetable',
      date,
      day: slot.day,
      sessionTime,
      subject: slot.subject,
      faculty: slot.faculty,
      facultyId: slot.facultyId,
      room: slot.room,
      year: slot.year,
      type: slot.type,
      batchLabel: slotBatchDisplay(slot) || phaseLabelForYear(slot.year),
      slot,
      rosterSize: roster.length,
      ...counts,
    })
  }

  // Sessions marked in attendance but not on timetable for this weekday
  const orphanGroups = new Map<string, AttendanceRecord[]>()
  for (const a of attendance) {
    if (a.date !== date) continue
    const st = (a.sessionTime || '').trim()
    if (!st) continue
    const key = `${a.subject}|${st}`
    const hasSlot = daySlots.some(
      (slot) => slot.subject === a.subject && sessionTimeKey(slot) === st
    )
    if (hasSlot) continue
    const list = orphanGroups.get(key) ?? []
    list.push(a)
    orphanGroups.set(key, list)
  }

  for (const [key, records] of orphanGroups) {
    const [subject, sessionTime] = key.split('|')
    const studentIds = [...new Set(records.map((r) => r.studentId))]
    const roster = students.filter((s) => studentIds.includes(s.id) && s.status === 'Active')
    if (!roster.length) continue

    const year = roster[0]!.year
    if (yearFilter !== 'All' && year !== yearFilter) continue
    if (allowedYears?.length && !allowedYears.includes(year)) continue
    if (department && !slotSubjectVisibleForDepartment(subject, department)) continue

    const id = `orphan:${key}:${date}`
    if (seen.has(id)) continue
    seen.add(id)

    const facultyGuess = records[0]?.markedBy ?? '—'
    const counts = countsFromRoster(roster, records)

    sessions.push({
      id,
      source: 'attendance-only',
      date,
      day: day ?? '—',
      sessionTime,
      subject,
      faculty: facultyGuess,
      room: '—',
      year,
      type: 'Session',
      batchLabel: phaseLabelForYear(year),
      rosterSize: roster.length,
      ...counts,
    })
  }

  return sessions.sort((a, b) => {
    const ta = a.sessionTime.localeCompare(b.sessionTime)
    if (ta !== 0) return ta
    return a.subject.localeCompare(b.subject)
  })
}

export function getClassSessionStudentRows(
  session: ClassSessionOverview,
  students: Student[],
  attendance: AttendanceRecord[],
  academicUnits: AcademicUnit[] = [],
  practicalBatches: PracticalBatch[] = []
): ClassSessionStudentRow[] {
  const roster = session.slot
    ? studentsForTimetableSlot(session.slot, students, academicUnits, practicalBatches)
    : students.filter((s) => {
        if (s.year !== session.year || s.status !== 'Active') return false
        return attendance.some(
          (a) =>
            a.studentId === s.id &&
            a.date === session.date &&
            a.subject === session.subject &&
            (a.sessionTime || '').trim() === session.sessionTime.trim()
        )
      })

  const records = matchAttendance(attendance, session.date, session.subject, session.sessionTime)
  const byStudent = new Map(records.map((r) => [r.studentId, r]))

  return roster
    .map((student): ClassSessionStudentRow => {
      const record = byStudent.get(student.id)
      const status: AttendanceStatus | 'Unmarked' = record?.status ?? 'Unmarked'
      return { student, record, status }
    })
    .sort((a, b) => a.student.name.localeCompare(b.student.name))
}
