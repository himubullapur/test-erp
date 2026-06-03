import type { Student } from '@/types'
import type {
  PgAttendanceRecord,
  PgAttendanceSessionType,
  PgAttendanceStatus,
  PgBiometricDevice,
  PgLeaveAdjustment,
} from '@/types/pg'
import { isPgStudent } from '@/data/pgStudents'

export function canPgAttendanceCrud(role: string | undefined): boolean {
  return role === 'admin' || role === 'pgcoordinator' || role === 'principal'
}

export function pgAttendanceCountsAsPresent(status: PgAttendanceStatus): boolean {
  return status === 'Present' || status === 'On Duty'
}

export function calcPgAttendancePercentage(records: PgAttendanceRecord[]): number {
  if (!records.length) return 0
  const attended = records.filter((r) => pgAttendanceCountsAsPresent(r.status)).length
  return Math.round((attended / records.length) * 1000) / 10
}

export function calcPgAttendanceSummary(records: PgAttendanceRecord[]) {
  const total = records.length
  const present = records.filter((r) => r.status === 'Present').length
  const onDuty = records.filter((r) => r.status === 'On Duty').length
  const absent = records.filter((r) => r.status === 'Absent').length
  const leave = records.filter((r) => r.status === 'Leave').length
  const percentage = calcPgAttendancePercentage(records)
  return { total, present, onDuty, absent, leave, percentage }
}

export function daysBetweenInclusive(from: string, to: string): number {
  const a = new Date(from)
  const b = new Date(to)
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 1
  return Math.max(1, Math.round((b.getTime() - a.getTime()) / 86400000) + 1)
}

export function isoToday(): string {
  return new Date().toISOString().slice(0, 10)
}

export function dateMinusDays(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString().slice(0, 10)
}

export function nextPgAttendanceId(prefix: string, existing: { id: string }[]): string {
  const nums = existing.map((r) => parseInt(r.id.replace(/\D/g, ''), 10)).filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `${prefix}${String(next).padStart(5, '0')}`
}

export function nextPgLeaveId(existing: { id: string }[]): string {
  const nums = existing.map((r) => parseInt(r.id.replace(/\D/g, ''), 10)).filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `PGLEA${String(next).padStart(4, '0')}`
}

export function buildPgAttendanceDemo(students: Student[]): {
  pgAttendance: PgAttendanceRecord[]
  pgLeaveAdjustments: PgLeaveAdjustment[]
  pgBiometricDevices: PgBiometricDevice[]
} {
  const pg = students.filter(isPgStudent)
  const pgAttendance: PgAttendanceRecord[] = []
  const pgLeaveAdjustments: PgLeaveAdjustment[] = []
  const statuses: PgAttendanceStatus[] = ['Present', 'Present', 'Present', 'Absent', 'Leave', 'On Duty']

  pg.forEach((s, idx) => {
    for (let d = 0; d < 14; d++) {
      const date = dateMinusDays(d)
      const status = statuses[(idx + d) % statuses.length]!
      pgAttendance.push({
        id: `PGATT${String(pgAttendance.length + 1).padStart(5, '0')}`,
        studentId: s.id,
        date,
        status,
        sessionType: 'Daily',
        source: d % 3 === 0 ? 'Biometric' : 'Manual',
        department: s.department,
        timeIn: status === 'Present' || status === 'On Duty' ? '08:05' : undefined,
        timeOut: status === 'Present' ? '17:30' : status === 'On Duty' ? '20:00' : undefined,
        markedBy: 'pgcoordinator',
        markedAt: date,
        biometricDeviceId: d % 3 === 0 ? 'BIO001' : undefined,
      })
    }

    if (idx % 5 === 0) {
      pgAttendance.push({
        id: `PGATT${String(pgAttendance.length + 1).padStart(5, '0')}`,
        studentId: s.id,
        date: isoToday(),
        status: 'On Duty',
        sessionType: 'Duty',
        source: 'Manual',
        department: s.department,
        dutyType: idx % 2 === 0 ? 'Night Duty' : 'Emergency Cover',
        timeIn: '20:00',
        timeOut: '08:00',
        markedBy: 'pgcoordinator',
        markedAt: isoToday(),
      })
    }

    if (idx % 7 === 0) {
      pgLeaveAdjustments.push({
        id: `PGLEA${String(pgLeaveAdjustments.length + 1).padStart(4, '0')}`,
        studentId: s.id,
        fromDate: dateMinusDays(10),
        toDate: dateMinusDays(8),
        leaveType: 'Casual Leave',
        days: 3,
        reason: 'Family function',
        status: idx % 14 === 0 ? 'Pending' : 'Approved',
        adjustedBy: 'pgcoordinator',
        adjustedAt: dateMinusDays(11),
      })
    }
  })

  const pgBiometricDevices: PgBiometricDevice[] = [
    {
      id: 'BIO001',
      name: 'PG Resident Block — Main Gate',
      location: 'PG Hostel Entrance',
      department: 'General Medicine',
      status: 'Online',
      lastSyncAt: `${isoToday()}T08:15:00`,
    },
    {
      id: 'BIO002',
      name: 'Hospital OPD Wing',
      location: 'OPD Building, Ground Floor',
      department: 'General Surgery',
      status: 'Online',
      lastSyncAt: `${isoToday()}T07:55:00`,
    },
    {
      id: 'BIO003',
      name: 'Emergency Department',
      location: 'Casualty Block',
      status: 'Maintenance',
      lastSyncAt: dateMinusDays(2),
    },
  ]

  return { pgAttendance, pgLeaveAdjustments, pgBiometricDevices }
}

export function applyApprovedLeaveToAttendance(
  attendance: PgAttendanceRecord[],
  leave: PgLeaveAdjustment,
  markedBy: string
): PgAttendanceRecord[] {
  if (leave.status !== 'Approved') return attendance

  const out = [...attendance]
  const start = new Date(leave.fromDate)
  const end = new Date(leave.toDate)
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const date = d.toISOString().slice(0, 10)
    const idx = out.findIndex(
      (r) => r.studentId === leave.studentId && r.date === date && r.sessionType === 'Daily'
    )
    if (idx >= 0) {
      out[idx] = {
        ...out[idx]!,
        status: 'Leave',
        remarks: leave.reason,
        markedBy,
        markedAt: isoToday(),
      }
    } else {
      out.push({
        id: nextPgAttendanceId('PGATT', out),
        studentId: leave.studentId,
        date,
        status: 'Leave',
        sessionType: 'Daily',
        source: 'Manual',
        remarks: leave.reason,
        markedBy,
        markedAt: isoToday(),
      })
    }
  }
  return out
}

export function simulateBiometricSync(
  devices: PgBiometricDevice[],
  students: Student[],
  existing: PgAttendanceRecord[],
  markedBy: string
): { attendance: PgAttendanceRecord[]; devices: PgBiometricDevice[] } {
  const online = devices.filter((d) => d.status === 'Online')
  const pg = students.filter(isPgStudent)
  const out = [...existing]
  const today = isoToday()
  const now = new Date().toISOString()

  online.forEach((device, di) => {
    pg.slice(0, 8).forEach((s, si) => {
      if ((si + di) % 4 === 0) return
      const exists = out.some(
        (r) =>
          r.studentId === s.id &&
          r.date === today &&
          r.sessionType === 'Daily' &&
          r.source === 'Biometric'
      )
      if (exists) return
      out.push({
        id: nextPgAttendanceId('PGATT', out),
        studentId: s.id,
        date: today,
        status: 'Present',
        sessionType: 'Daily',
        source: 'Biometric',
        department: s.department,
        timeIn: '08:0' + (si % 5),
        timeOut: '17:30',
        biometricDeviceId: device.id,
        markedBy,
        markedAt: today,
      })
    })
  })

  const updatedDevices = devices.map((d) =>
    d.status === 'Online' ? { ...d, lastSyncAt: now } : d
  )

  return { attendance: out, devices: updatedDevices }
}

export function filterPgAttendance(
  records: PgAttendanceRecord[],
  opts: {
    sessionType?: PgAttendanceSessionType
    studentId?: string
    fromDate?: string
    toDate?: string
    department?: string
  }
) {
  return records.filter((r) => {
    if (opts.sessionType && r.sessionType !== opts.sessionType) return false
    if (opts.studentId && r.studentId !== opts.studentId) return false
    if (opts.department && opts.department !== 'All' && r.department !== opts.department) return false
    if (opts.fromDate && r.date < opts.fromDate) return false
    if (opts.toDate && r.date > opts.toDate) return false
    return true
  })
}
