import type { AttendanceStatus, Student } from '@/types'
import {
  findTemplateHeaderRow,
  normalizeHeader,
  parseCSV,
  parseDateString,
  sanitizeHeaderRow,
} from '@/data/studentImport'

export type AttendanceImportFieldKey =
  | 'rollNo'
  | 'name'
  | 'date'
  | 'subject'
  | 'sessionTime'
  | 'status'
  | 'ignore'

export interface AttendanceImportField {
  key: AttendanceImportFieldKey
  header: string
  aliases: string[]
  required?: boolean
}

export const ATTENDANCE_IMPORT_FIELDS: AttendanceImportField[] = [
  { key: 'rollNo', header: 'Roll No', aliases: ['roll no', 'rollno', 'roll number', 'roll'], required: true },
  { key: 'name', header: 'Student Name', aliases: ['name', 'student name', 'student'] },
  { key: 'date', header: 'Date', aliases: ['date', 'attendance date', 'class date'] },
  { key: 'subject', header: 'Subject', aliases: ['subject', 'course', 'class'] },
  {
    key: 'sessionTime',
    header: 'Session Time',
    aliases: ['session time', 'session', 'time slot', 'time', 'period'],
  },
  { key: 'status', header: 'Status', aliases: ['status', 'attendance', 'attendance status'], required: true },
]

export const ATTENDANCE_TEMPLATE_HEADERS = [
  'Roll No',
  'Student Name',
  'Date',
  'Subject',
  'Session Time',
  'Status',
]

export const ATTENDANCE_TEMPLATE_SAMPLE: string[][] = [
  ['MBBS2001', 'Aarav Sharma', '2026-05-30', 'Microbiology', '08:30–09:30', 'Present'],
  ['MBBS2002', 'Priya Nair', '2026-05-30', 'Microbiology', '08:30–09:30', 'Absent'],
  ['MBBS2003', 'Rahul Verma', '2026-05-30', 'Microbiology', '08:30–09:30', 'Late'],
]

const OFFICIAL_KEYS: AttendanceImportFieldKey[] = [
  'rollNo',
  'name',
  'date',
  'subject',
  'sessionTime',
  'status',
]

const NORMALIZED_OFFICIAL = ATTENDANCE_TEMPLATE_HEADERS.map(normalizeHeader)

export function isOfficialAttendanceTemplate(headers: string[]): boolean {
  const norms = headers.map(normalizeHeader)
  const hits = NORMALIZED_OFFICIAL.filter((h) => norms.includes(h)).length
  return hits >= 4
}

function attendanceTemplateMatchScore(headers: string[]): number {
  if (!headers.length) return 0
  const norms = headers.map(normalizeHeader).filter(Boolean)
  const hits = NORMALIZED_OFFICIAL.filter((h) => norms.includes(h)).length
  return hits / NORMALIZED_OFFICIAL.length
}

/** Locate the attendance header row (do not use the 36-column student template scorer). */
export function findAttendanceHeaderRow(rows: string[][]): {
  headerRowIndex: number
  headers: string[]
  dataRows: string[][]
} {
  let bestIdx = 0
  let bestScore = 0
  const scan = Math.min(rows.length, 12)
  for (let i = 0; i < scan; i++) {
    const score = attendanceTemplateMatchScore(rows[i] ?? [])
    if (score > bestScore) {
      bestScore = score
      bestIdx = i
    }
  }
  if (bestScore >= 0.34) {
    return {
      headerRowIndex: bestIdx,
      headers: sanitizeHeaderRow(rows[bestIdx] ?? []),
      dataRows: rows.slice(bestIdx + 1),
    }
  }
  return findTemplateHeaderRow(rows)
}

export function buildAttendanceColumnMap(headers: string[]): {
  colMap: Record<number, AttendanceImportFieldKey>
  isOfficialTemplate: boolean
} {
  if (isOfficialAttendanceTemplate(headers)) {
    const colMap: Record<number, AttendanceImportFieldKey> = {}
    headers.forEach((h, i) => {
      const norm = normalizeHeader(h)
      const idx = NORMALIZED_OFFICIAL.indexOf(norm)
      colMap[i] = idx >= 0 ? OFFICIAL_KEYS[idx]! : 'ignore'
    })
    return { colMap, isOfficialTemplate: true }
  }

  const colMap: Record<number, AttendanceImportFieldKey> = {}
  headers.forEach((h, i) => {
    const norm = normalizeHeader(h)
    if (!norm) {
      colMap[i] = 'ignore'
      return
    }
    const hit = ATTENDANCE_IMPORT_FIELDS.find((f) => f.aliases.some((a) => a === norm) || normalizeHeader(f.header) === norm)
    colMap[i] = hit?.key ?? 'ignore'
  })
  return { colMap, isOfficialTemplate: false }
}

export function coerceAttendanceStatus(raw: string): AttendanceStatus | null {
  const s = raw.trim().toLowerCase()
  if (!s) return null
  if (s === 'p' || s.startsWith('present')) return 'Present'
  if (s === 'a' || s.startsWith('absent')) return 'Absent'
  if (s === 'l' || s.startsWith('late')) return 'Late'
  if (s === 'v' || s.startsWith('leave')) return 'Leave'
  const title = raw.trim()
  if (['Present', 'Absent', 'Late', 'Leave'].includes(title)) return title as AttendanceStatus
  return null
}

export interface AttendanceImportRow {
  rollNo: string
  name: string
  date: string
  subject: string
  sessionTime: string
  status: AttendanceStatus
  studentId?: string
  studentName?: string
  errors: string[]
}

export interface AttendanceImportDefaults {
  date: string
  subject: string
  sessionTime: string
}

export function mapAttendanceRow(
  headers: string[],
  colMap: Record<number, AttendanceImportFieldKey>,
  row: string[],
  defaults: AttendanceImportDefaults,
  students: Student[],
  allowedStatuses?: AttendanceStatus[]
): AttendanceImportRow {
  const raw: Record<string, string> = {}
  headers.forEach((h, i) => {
    raw[h || `col${i}`] = String(row[i] ?? '').trim()
  })

  let rollNo = ''
  let name = ''
  let date = defaults.date
  let subject = defaults.subject
  let sessionTime = defaults.sessionTime
  let statusRaw = ''

  headers.forEach((_, i) => {
    const key = colMap[i]
    const val = String(row[i] ?? '').trim()
    if (!key || key === 'ignore' || !val) return
    switch (key) {
      case 'rollNo':
        rollNo = val
        break
      case 'name':
        name = val
        break
      case 'date':
        date = parseDateString(val) || val
        break
      case 'subject':
        subject = val
        break
      case 'sessionTime':
        sessionTime = val.replace(/\s*-\s*/g, '–')
        break
      case 'status':
        statusRaw = val
        break
      default:
        break
    }
  })

  const errors: string[] = []
  if (!rollNo && !name) errors.push('Missing Roll No or Student Name')

  let status = coerceAttendanceStatus(statusRaw)
  if (!status) {
    errors.push(
      allowedStatuses && allowedStatuses.length === 2
        ? 'Invalid status (use Present or Absent, or P/A)'
        : 'Invalid status (use Present, Absent, Late, Leave or P/A/L/V)'
    )
  } else if (allowedStatuses && !allowedStatuses.includes(status)) {
    if (status === 'Late') status = 'Present'
    else if (status === 'Leave') status = 'Absent'
    else {
      errors.push('Status not allowed for your role — use Present or Absent')
    }
  }

  if (!date) errors.push('Missing date')
  if (!subject) errors.push('Missing subject')

  let student: Student | undefined
  if (rollNo) {
    student = students.find((s) => s.rollNo.trim().toLowerCase() === rollNo.trim().toLowerCase())
  }
  if (!student && name) {
    const n = name.toLowerCase()
    student = students.find((s) => s.name.trim().toLowerCase() === n)
  }
  if (!student && rollNo) errors.push(`Student not found for roll ${rollNo}`)
  else if (!student && name) errors.push(`Student not found: ${name}`)
  if (student && student.status !== 'Active') errors.push('Student is not active')

  return {
    rollNo,
    name: student?.name || name,
    date,
    subject,
    sessionTime,
    status: status || 'Present',
    studentId: student?.id,
    studentName: student?.name,
    errors,
  }
}
