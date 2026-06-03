import { useEffect, useMemo, useState } from 'react'
import Modal from '@/components/Modal'
import { setData, useData } from '@/data/store'
import { syncUnitStudentLinks } from '@/data/batches'
import { phaseLabelForYear } from '@/data/academic'
import type { AcademicUnit, YearLevel } from '@/types'

export default function AcademicUnitModal({
  open,
  onClose,
  editUnit,
  years,
}: {
  open: boolean
  onClose: () => void
  editUnit: AcademicUnit | null
  years: YearLevel[]
}) {
  const batches = useData((d) => d.batches)
  const faculty = useData((d) => d.faculty)
  const students = useData((d) => d.students)

  const [name, setName] = useState('')
  const [year, setYear] = useState<YearLevel>('1st Year')
  const [batch, setBatch] = useState('')
  const [rollFrom, setRollFrom] = useState('')
  const [rollTo, setRollTo] = useState('')
  const [facultyId, setFacultyId] = useState('')
  const [studentIds, setStudentIds] = useState<string[]>([])

  useEffect(() => {
    if (!open) return
    if (editUnit) {
      setName(editUnit.name)
      setYear(editUnit.year)
      setBatch(editUnit.batch)
      setRollFrom(editUnit.rollFrom ?? '')
      setRollTo(editUnit.rollTo ?? '')
      setFacultyId(editUnit.facultyId || '')
      setStudentIds(editUnit.studentIds ?? [])
    } else {
      setName('')
      setYear(years[0] ?? '1st Year')
      setBatch(batches[0]?.name ?? '')
      setRollFrom('')
      setRollTo('')
      setFacultyId('')
      setStudentIds([])
    }
  }, [open, editUnit, years, batches])

  const rosterCandidates = useMemo(
    () =>
      students.filter(
        (s) => s.status === 'Active' && s.year === year && (batch ? (s.batch || '') === batch : true)
      ),
    [students, year, batch]
  )

  function toggleStudent(id: string) {
    setStudentIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function save() {
    if (!name.trim()) {
      alert('Unit name is required.')
      return
    }
    const fac = faculty.find((f) => f.id === facultyId)
    const unitId = editUnit?.id ?? `AU${Date.now()}`

    setData((d) => {
      const list = [...(d.academicUnits ?? [])]
      const row: AcademicUnit = {
        id: unitId,
        name: name.trim(),
        year,
        batch,
        studentCount: studentIds.length,
        rollFrom: rollFrom.trim() || undefined,
        rollTo: rollTo.trim() || undefined,
        facultyId: fac?.id,
        facultyName: fac?.name,
        studentIds: studentIds.length ? [...studentIds] : undefined,
      }
      if (editUnit) {
        const idx = list.findIndex((u) => u.id === editUnit.id)
        if (idx >= 0) list[idx] = row
      } else {
        list.push(row)
      }
      d.academicUnits = list
      syncUnitStudentLinks(d.students, unitId, studentIds)
      return d
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={editUnit ? 'Edit Unit' : 'Create Unit'} size="lg">
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="label">Unit Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Unit A" />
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
          <label className="label">Admission Batch</label>
          {batches.length ? (
            <select className="input" value={batch} onChange={(e) => setBatch(e.target.value)}>
              {batches.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          ) : (
            <input className="input" value={batch} onChange={(e) => setBatch(e.target.value)} placeholder="Batch name" />
          )}
        </div>
        <div>
          <label className="label">In-charge Faculty</label>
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
          <label className="label">Roll From</label>
          <input className="input" value={rollFrom} onChange={(e) => setRollFrom(e.target.value)} />
        </div>
        <div>
          <label className="label">Roll To</label>
          <input className="input" value={rollTo} onChange={(e) => setRollTo(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Assign Students ({studentIds.length})</label>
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
          Save Unit
        </button>
      </div>
    </Modal>
  )
}
