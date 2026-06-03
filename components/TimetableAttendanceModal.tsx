import { useMemo, useState } from 'react'
import Modal from '@/components/Modal'
import { useData } from '@/data/store'
import { useDataMutation } from '@/hooks/useAppData'
import { useAuth } from '@/auth/AuthContext'
import { slotBatchDisplay, groupLabelForStudent, studentsForTimetableSlot } from '@/data/batches'
import { phaseLabelForYear } from '@/data/academic'
import {
  attendanceMarkOptionsForRole,
  canMarkAttendanceStatus,
} from '@/data/attendance'
import type { AttendanceStatus, TimetableSlot } from '@/types'
import { Check, ClipboardCheck, Search } from 'lucide-react'

function sessionLabel(slot: TimetableSlot): string {
  return `${slot.startTime}–${slot.endTime}`
}

export default function TimetableAttendanceModal({
  slot,
  onClose,
}: {
  slot: TimetableSlot
  onClose: () => void
}) {
  const { user } = useAuth()
  const mutate = useDataMutation()
  const students = useData((d) => d.students)
  const attendance = useData((d) => d.attendance)
  const academicUnits = useData((d) => d.academicUnits ?? [])
  const practicalBatches = useData((d) => d.practicalBatches ?? [])

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [search, setSearch] = useState('')
  const [recentlySaved, setRecentlySaved] = useState<Record<string, number>>({})

  const sessionTime = sessionLabel(slot)
  const markedBy = user?.linkedId || user?.id || 'STAFF'
  const statusButtons = attendanceMarkOptionsForRole(user?.role)

  const roster = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = studentsForTimetableSlot(slot, students, academicUnits, practicalBatches)
    return base
      .filter((s) => {
        if (!q) return true
        return (
          s.name.toLowerCase().includes(q) ||
          s.rollNo.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [students, slot, academicUnits, practicalBatches, search])

  const markingsByStudent = useMemo(() => {
    const map: Record<string, (typeof attendance)[number]> = {}
    for (const a of attendance) {
      if (a.date !== date) continue
      if (a.subject !== slot.subject) continue
      if ((a.sessionTime || '').trim() !== sessionTime.trim()) continue
      map[a.studentId] = a
    }
    return map
  }, [attendance, date, slot.subject, sessionTime])

  const counts = useMemo(() => {
    const present = roster.filter((s) => markingsByStudent[s.id]?.status === 'Present').length
    const absent = roster.filter((s) => markingsByStudent[s.id]?.status === 'Absent').length
    const late = roster.filter((s) => markingsByStudent[s.id]?.status === 'Late').length
    const leave = roster.filter((s) => markingsByStudent[s.id]?.status === 'Leave').length
    const marked = present + absent + late + leave
    return { present, absent, late, leave, marked, unmarked: roster.length - marked }
  }, [roster, markingsByStudent])

  function markStudent(studentId: string, status: AttendanceStatus) {
    if (!canMarkAttendanceStatus(user?.role, status)) return
    const student = students.find((s) => s.id === studentId)
    if (!student) return

    mutate((d) => {
      const att = [...d.attendance]
      const existing = att.findIndex(
        (a) =>
          a.studentId === studentId &&
          a.date === date &&
          a.subject === slot.subject &&
          (a.sessionTime || '').trim() === sessionTime.trim()
      )
      if (existing >= 0) {
        if (att[existing]!.status === status) {
          att.splice(existing, 1)
        } else {
          att[existing] = {
            ...att[existing]!,
            status,
            markedBy,
            markedVia: 'Manual',
            sessionTime,
          }
        }
      } else {
        att.unshift({
          id: `ATT${Date.now()}-${studentId}`,
          studentId,
          studentName: student.name,
          date,
          sessionTime,
          subject: slot.subject,
          status,
          markedBy,
          markedVia: 'Manual',
        })
      }
      d.attendance = att
    })
    setRecentlySaved((prev) => ({ ...prev, [studentId]: Date.now() }))
  }

  function markAll(status: AttendanceStatus) {
    if (!window.confirm(`Mark all ${counts.unmarked} unmarked students as ${status}?`)) return
    roster.forEach((s) => {
      if (!markingsByStudent[s.id]) markStudent(s.id, status)
    })
  }

  const batchLabel = slotBatchDisplay(slot)

  return (
    <Modal
      open
      onClose={onClose}
      title="Mark Attendance"
      size="xl"
      footer={
        <>
          <div className="text-xs text-slate-500 sm:mr-auto text-center sm:text-left">
            {counts.marked}/{roster.length} marked · {counts.present} present
          </div>
          <button type="button" className="btn-secondary w-full sm:w-auto" onClick={onClose}>
            Done
          </button>
        </>
      }
    >
      <div className="mb-4 p-3 rounded-lg bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800 text-sm">
        <div className="font-semibold text-brand-900 dark:text-brand-100 flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4" />
          {slot.subject} · {slot.type}
        </div>
        <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 flex flex-wrap gap-x-3 gap-y-1">
          <span>{phaseLabelForYear(slot.year)}</span>
          <span>{slot.day} {sessionTime}</span>
          {batchLabel ? <span>Batch: {batchLabel}</span> : null}
          <span>{slot.faculty}</span>
          <span>{slot.room}</span>
        </div>
      </div>

      <div className="page-toolbar mb-4">
        <label className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-sm w-full sm:w-auto">
          <span className="text-slate-500">Date</span>
          <input
            type="date"
            className="input !py-1.5 sm:!w-auto"
            value={date}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <div className="relative w-full sm:flex-1 sm:min-w-[160px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            className="input !pl-8 !py-1.5"
            placeholder="Search student…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="button" className="btn-secondary !py-1.5 !text-xs w-full sm:w-auto" onClick={() => markAll('Present')}>
          All Present
        </button>
      </div>

      {roster.length === 0 ? (
        <div className="text-center text-slate-500 py-8 text-sm space-y-2">
          <p>No active students found for {phaseLabelForYear(slot.year)}.</p>
          <p className="text-xs">Add students under Students, or link them to this batch/group under Batches.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[50vh] overflow-y-auto pr-1">
          {roster.map((s) => {
            const rec = markingsByStudent[s.id]
            const isRecent = recentlySaved[s.id] && Date.now() - recentlySaved[s.id]! < 2000
            return (
              <div
                key={s.id}
                className={`flex items-center justify-between p-3 border rounded-lg text-sm ${
                  rec?.status === 'Present'
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : rec?.status === 'Absent'
                      ? 'border-rose-300 bg-rose-50/50'
                      : rec?.status === 'Late'
                        ? 'border-amber-300 bg-amber-50/50'
                        : 'border-slate-200'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-medium truncate">{s.name}</div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {s.rollNo} · {groupLabelForStudent(s, academicUnits, practicalBatches)}
                  </div>
                  {rec && isRecent ? (
                    <span className="text-[10px] text-emerald-600 flex items-center gap-0.5">
                      <Check className="w-3 h-3" /> saved
                    </span>
                  ) : null}
                </div>
                <div className="flex gap-1 ml-2 shrink-0">
                  {statusButtons.map((b) => (
                    <button
                      key={b.key}
                      type="button"
                      title={b.label}
                      onClick={() => markStudent(s.id, b.key)}
                      className={`w-8 h-8 rounded text-white text-[10px] font-bold ${
                        rec?.status === b.key ? b.cls : 'bg-slate-200 text-slate-500 hover:bg-slate-300'
                      }`}
                    >
                      {b.shortcut}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Modal>
  )
}
