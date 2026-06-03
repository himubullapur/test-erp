import { useEffect, useMemo, useRef, useState } from 'react'
import {
  buildClassSessionsForDate,
  getClassSessionStudentRows,
  timetableDayFromDate,
  type ClassSessionOverview,
} from '@/data/classSessions'
import { phaseLabelForYear } from '@/data/academic'
import { useData } from '@/data/store'
import { useAuth } from '@/auth/AuthContext'
import type { YearLevel } from '@/types'
import {
  CalendarDays,
  ChevronRight,
  Clock,
  MapPin,
  Search,
  User,
  Users,
  UserCheck,
} from 'lucide-react'
import { StatusBadge } from '@/components/StatusBadge'
import TimetableAttendanceModal from '@/components/TimetableAttendanceModal'

type StudentFilter = 'all' | 'present' | 'absent' | 'unmarked'

export default function ClassSessionOverviewPanel({
  years,
  allowedYears,
  canMark,
}: {
  years: YearLevel[]
  allowedYears: YearLevel[]
  canMark: boolean
}) {
  const { user } = useAuth()
  const timetable = useData((d) => d.timetable)
  const attendance = useData((d) => d.attendance)
  const students = useData((d) => d.students)
  const academicUnits = useData((d) => d.academicUnits ?? [])
  const practicalBatches = useData((d) => d.practicalBatches ?? [])
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [localYear, setLocalYear] = useState<YearLevel | 'All'>('All')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [studentFilter, setStudentFilter] = useState<StudentFilter>('all')
  const [markSlot, setMarkSlot] = useState<ClassSessionOverview['slot'] | null>(null)
  const detailRef = useRef<HTMLDivElement>(null)

  const effectiveYear = localYear

  useEffect(() => {
    if (!selectedId || !detailRef.current) return
    if (window.matchMedia('(min-width: 1024px)').matches) return
    detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [selectedId])

  const sessions = useMemo(
    () =>
      buildClassSessionsForDate(
        date,
        timetable,
        attendance,
        students,
        academicUnits,
        practicalBatches,
        {
          yearFilter: effectiveYear,
          department: user?.role === 'hod' || user?.role === 'faculty' ? user.department : undefined,
          allowedYears,
        }
      ),
    [
      date,
      timetable,
      attendance,
      students,
      academicUnits,
      practicalBatches,
      effectiveYear,
      user?.department,
      user?.role,
      allowedYears,
    ]
  )

  const filteredSessions = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return sessions
    return sessions.filter((s) => {
      const hay = [s.subject, s.faculty, s.room, s.sessionTime, s.batchLabel, phaseLabelForYear(s.year)]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [sessions, search])

  const selected = useMemo(
    () => sessions.find((s) => s.id === selectedId) ?? null,
    [sessions, selectedId]
  )

  const studentRows = useMemo(() => {
    if (!selected) return []
    return getClassSessionStudentRows(selected, students, attendance, academicUnits, practicalBatches)
  }, [selected, students, attendance, academicUnits, practicalBatches])

  const visibleStudents = useMemo(() => {
    if (studentFilter === 'present') {
      return studentRows.filter((r) => r.status === 'Present' || r.status === 'Late')
    }
    if (studentFilter === 'absent') {
      return studentRows.filter((r) => r.status === 'Absent' || r.status === 'Leave')
    }
    if (studentFilter === 'unmarked') {
      return studentRows.filter((r) => r.status === 'Unmarked')
    }
    return studentRows
  }, [studentRows, studentFilter])

  const timetableDay = timetableDayFromDate(date)

  return (
    <div className="space-y-4">
      <div className="card p-3 sm:p-4 page-toolbar">
        <label className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-sm w-full sm:w-auto">
          <span className="flex items-center gap-2 text-slate-500 shrink-0">
            <CalendarDays className="w-4 h-4 text-slate-400" />
            Date
          </span>
          <input
            type="date"
            className="input !py-1.5 sm:!w-auto"
            value={date}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => {
              setDate(e.target.value)
              setSelectedId(null)
            }}
          />
        </label>
        <select
          className="input"
          value={effectiveYear}
          onChange={(e) => {
            setLocalYear(e.target.value as YearLevel | 'All')
            setSelectedId(null)
          }}
        >
          <option value="All">All phases</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {phaseLabelForYear(y)}
            </option>
          ))}
        </select>
        <div className="w-full sm:flex-1 sm:min-w-[200px] sm:max-w-sm flex items-center gap-2 border border-slate-200 dark:border-surface-700 rounded-lg px-2 py-1 bg-white dark:bg-surface-900">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="search"
            className="flex-1 min-w-0 border-0 bg-transparent text-sm py-1.5 focus:ring-0 focus:outline-none"
            placeholder="Search class, lecturer, room…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <p className="text-sm text-slate-500 w-full sm:w-auto">
          {timetableDay ? (
            <>
              <b className="text-slate-800 dark:text-slate-200">{filteredSessions.length}</b> class
              {filteredSessions.length !== 1 ? 'es' : ''} on {timetableDay}
            </>
          ) : (
            <span className="text-amber-700">No timetable classes on Sundays</span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:items-start">
        <div className="lg:col-span-2 flex flex-col min-h-0 max-h-[min(45vh,420px)] sm:max-h-[min(55vh,560px)] lg:max-h-[min(70vh,720px)]">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 px-1 shrink-0 mb-3">
            Classes on {date}
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-3 pr-1 -mr-1">
          {filteredSessions.length === 0 ? (
            <div className="card p-8 text-center text-sm text-slate-500">
              {timetableDay
                ? 'No classes scheduled for this day with the current filters.'
                : 'Pick a weekday to see scheduled classes from the timetable.'}
            </div>
          ) : (
            filteredSessions.map((session) => (
              <button
                key={session.id}
                type="button"
                onClick={() => {
                  setSelectedId(session.id)
                  setStudentFilter('all')
                }}
                className={`card p-4 w-full text-left transition hover:shadow-md ${
                  selectedId === session.id ? 'ring-2 ring-brand-500 border-brand-300' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {session.subject}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-x-2">
                      <span>{session.type}</span>
                      <span>{phaseLabelForYear(session.year)}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                </div>
                <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span className="truncate">{session.faculty}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {session.sessionTime}
                  </div>
                  {session.room !== '—' && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {session.room}
                    </div>
                  )}
                </div>
                <div className="mt-3 flex items-center gap-3 text-xs">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    <UserCheck className="w-3.5 h-3.5 inline mr-0.5" />
                    {session.attended} attended
                  </span>
                  <span className="text-slate-500">
                    of {session.rosterSize} · {session.marked} marked
                  </span>
                </div>
              </button>
            ))
          )}
          </div>
        </div>

        <div className="lg:col-span-3 min-w-0" ref={detailRef}>
          {!selected ? (
            <div className="card p-6 sm:p-10 text-center text-slate-500 text-sm min-h-[200px] sm:min-h-[280px] flex flex-col items-center justify-center">
              <Users className="w-10 h-10 text-slate-300 mb-3" />
              Select a class to view lecturer details and students present on this day.
            </div>
          ) : (
            <div className="card p-4 sm:p-5 flex flex-col min-h-0 lg:max-h-[min(70vh,720px)]">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 break-words">
                    {selected.subject}
                  </h3>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {selected.day} {selected.sessionTime} · {date}
                  </p>
                </div>
                {selected.slot && canMark && (
                  <button
                    type="button"
                    className="btn-primary !py-2 text-xs w-full sm:w-auto shrink-0"
                    onClick={() => setMarkSlot(selected.slot!)}
                  >
                    Mark / edit attendance
                  </button>
                )}
              </div>

              <dl className="grid sm:grid-cols-2 gap-3 text-sm mb-4 p-3 rounded-lg bg-slate-50 dark:bg-surface-800/80">
                <div>
                  <dt className="text-xs text-slate-500">Lecturer</dt>
                  <dd className="font-medium">{selected.faculty}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Class / phase</dt>
                  <dd className="font-medium">
                    {phaseLabelForYear(selected.year)}
                    {selected.batchLabel ? ` · ${selected.batchLabel}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Room</dt>
                  <dd className="font-medium">{selected.room}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Session type</dt>
                  <dd className="font-medium">{selected.type}</dd>
                </div>
              </dl>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                <StatPill label="Attended" value={selected.attended} tone="emerald" />
                <StatPill label="Absent" value={selected.absent} tone="rose" />
                <StatPill label="Late" value={selected.late} tone="amber" />
                <StatPill label="Unmarked" value={selected.unmarked} tone="slate" />
              </div>

              <div className="flex gap-1 flex-wrap mb-3">
                {(
                  [
                    { id: 'all', label: `All (${studentRows.length})` },
                    {
                      id: 'present',
                      label: `Present (${studentRows.filter((r) => r.status === 'Present' || r.status === 'Late').length})`,
                    },
                    {
                      id: 'absent',
                      label: `Absent (${studentRows.filter((r) => r.status === 'Absent' || r.status === 'Leave').length})`,
                    },
                    {
                      id: 'unmarked',
                      label: `Unmarked (${studentRows.filter((r) => r.status === 'Unmarked').length})`,
                    },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStudentFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                      studentFilter === f.id
                        ? 'bg-brand-700 text-white border-brand-700'
                        : 'bg-white dark:bg-surface-900 border-slate-200 dark:border-surface-700 text-slate-600'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="table-scroll border border-slate-200 dark:border-surface-700 rounded-xl flex-1 min-h-[200px] max-h-[min(45vh,400px)] sm:max-h-[min(50vh,480px)] overflow-y-auto overscroll-contain">
                <table className="table-base text-sm">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-surface-800 z-10">
                    <tr>
                      <th>Roll No</th>
                      <th>Student</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleStudents.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="text-center text-slate-500 py-8">
                          No students in this filter.
                        </td>
                      </tr>
                    ) : (
                      visibleStudents.map(({ student, status }) => (
                        <tr key={student.id}>
                          <td className="font-mono text-xs">{student.rollNo}</td>
                          <td className="font-medium">{student.name}</td>
                          <td>
                            {status === 'Unmarked' ? (
                              <span className="text-xs text-slate-400">Not marked</span>
                            ) : (
                              <StatusBadge status={status} />
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {markSlot && (
        <TimetableAttendanceModal slot={markSlot} onClose={() => setMarkSlot(null)} />
      )}
    </div>
  )
}

function StatPill({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone: 'emerald' | 'rose' | 'amber' | 'slate'
}) {
  const cls =
    tone === 'emerald'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : tone === 'rose'
        ? 'bg-rose-50 text-rose-800 border-rose-200'
        : tone === 'amber'
          ? 'bg-amber-50 text-amber-800 border-amber-200'
          : 'bg-slate-50 text-slate-700 border-slate-200'
  return (
    <div className={`rounded-lg border px-3 py-2 text-center ${cls}`}>
      <div className="text-lg font-bold">{value}</div>
      <div className="text-[10px] uppercase tracking-wide opacity-80">{label}</div>
    </div>
  )
}
