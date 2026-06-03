import { useEffect, useMemo, useState } from 'react'
import Modal from '@/components/Modal'
import { setData, useData } from '@/data/store'
import { syncPracticalBatchStudentLinks } from '@/data/batches'
import { getPhaseSubjectPickerOptions, phaseLabelForYear } from '@/data/academic'
import type { PracticalBatch, YearLevel } from '@/types'

export default function PracticalBatchModal({
  open,
  onClose,
  editBatch,
  years,
}: {
  open: boolean
  onClose: () => void
  editBatch: PracticalBatch | null
  years: YearLevel[]
}) {
  const depts = useData((d) => d.departments)
  const faculty = useData((d) => d.faculty)
  const students = useData((d) => d.students)
  const units = useData((d) => d.academicUnits ?? [])
  const admissionBatches = useData((d) => d.batches)

  const [name, setName] = useState('')
  const [year, setYear] = useState<YearLevel>('1st Year')
  const [subject, setSubject] = useState('')
  const [batch, setBatch] = useState('Batch A')
  const [capacity, setCapacity] = useState(20)
  const [facultyId, setFacultyId] = useState('')
  const [unitId, setUnitId] = useState('')
  const [studentIds, setStudentIds] = useState<string[]>([])

  useEffect(() => {
    if (!open) return
    if (editBatch) {
      setName(editBatch.name)
      setYear(editBatch.year)
      setSubject(editBatch.subject)
      setBatch(editBatch.batch)
      setCapacity(editBatch.capacity)
      setFacultyId(editBatch.facultyId || '')
      setUnitId(editBatch.unitId || '')
      setStudentIds(editBatch.studentIds ?? [])
    } else {
      setName('')
      setYear(years[0] ?? '1st Year')
      setSubject(getPhaseSubjectPickerOptions(years[0] ?? '1st Year', depts)[0] ?? '')
      setBatch(admissionBatches[0]?.name ?? 'Batch A')
      setCapacity(20)
      setFacultyId('')
      setUnitId('')
      setStudentIds([])
    }
  }, [open, editBatch, years, depts, admissionBatches])

  const subjectOptions = getPhaseSubjectPickerOptions(year, depts)

  const rosterCandidates = useMemo(
    () =>
      students.filter(
        (s) =>
          s.status === 'Active' &&
          s.year === year &&
          (batch ? (s.batch || '') === batch : true)
      ),
    [students, year, batch]
  )

  function toggleStudent(id: string) {
    setStudentIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function save() {
    if (!name.trim() || !subject.trim()) {
      alert('Name and subject are required.')
      return
    }
    const fac = faculty.find((f) => f.id === facultyId)
    const batchId = editBatch?.id ?? `PB${Date.now()}`

    setData((d) => {
      const list = [...(d.practicalBatches ?? [])]
      const row: PracticalBatch = {
        id: batchId,
        name: name.trim(),
        year,
        subject: subject.trim(),
        batch,
        studentCount: studentIds.length,
        capacity,
        facultyId: fac?.id,
        facultyName: fac?.name,
        unitId: unitId || undefined,
        studentIds: studentIds.length ? [...studentIds] : undefined,
      }
      if (editBatch) {
        const idx = list.findIndex((b) => b.id === editBatch.id)
        if (idx >= 0) list[idx] = row
      } else {
        list.push(row)
      }
      d.practicalBatches = list
      syncPracticalBatchStudentLinks(d.students, batchId, studentIds)
      return d
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={editBatch ? 'Edit Practical Batch' : 'Create Practical Batch'} size="lg">
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="label">Group Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Anatomy Practical A" />
        </div>
        <div>
          <label className="label">Phase</label>
          <select className="input" value={year} onChange={(e) => setYear(e.target.value as YearLevel)}>
            {years.map((y) => (
              <option key={y} value={y}>
                {phaseLabelForYear(y)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Subject</label>
          <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {subjectOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Admission Batch</label>
          {admissionBatches.length ? (
            <select className="input" value={batch} onChange={(e) => setBatch(e.target.value)}>
              {admissionBatches.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          ) : (
            <input className="input" value={batch} onChange={(e) => setBatch(e.target.value)} />
          )}
        </div>
        <div>
          <label className="label">Assigned Faculty</label>
          <select className="input" value={facultyId} onChange={(e) => setFacultyId(e.target.value)}>
            <option value="">— Select faculty —</option>
            {faculty.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} · {f.department}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Academic Unit (optional)</label>
          <select className="input" value={unitId} onChange={(e) => setUnitId(e.target.value)}>
            <option value="">— None —</option>
            {units
              .filter((u) => u.year === year)
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.batch})
                </option>
              ))}
          </select>
        </div>
        <div>
          <label className="label">Capacity</label>
          <input className="input" type="number" min={1} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} />
        </div>
        <div>
          <label className="label">Students in group</label>
          <input className="input" readOnly value={String(studentIds.length)} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Assign Students</label>
          <div className="max-h-40 overflow-y-auto border border-slate-200 dark:border-surface-700 rounded-lg p-2 space-y-1">
            {rosterCandidates.length === 0 ? (
              <p className="text-xs text-slate-500 p-2">No active students for this phase/batch.</p>
            ) : (
              rosterCandidates.map((s) => (
                <label key={s.id} className="flex items-center gap-2 text-sm px-2 py-1 rounded hover:bg-slate-50 dark:hover:bg-surface-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={studentIds.includes(s.id)}
                    onChange={() => toggleStudent(s.id)}
                    className="accent-brand-700"
                  />
                  <span className="font-medium">{s.name}</span>
                  <span className="text-xs text-slate-500">{s.rollNo}</span>
                </label>
              ))
            )}
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn-primary" onClick={save}>
          Save Group
        </button>
      </div>
    </Modal>
  )
}
