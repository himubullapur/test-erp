import { useMemo } from 'react'
import type { AcademicUnit, PracticalBatch, YearLevel } from '@/types'
import { useData } from '@/data/store'

export default function GroupFilterSelect({
  year,
  value,
  onChange,
  className = 'input !w-auto',
  units: unitsProp,
  practicalBatches: practicalProp,
  admissionBatches: batchesProp,
}: {
  year?: YearLevel | 'All'
  value: string
  onChange: (v: string) => void
  className?: string
  units?: AcademicUnit[]
  practicalBatches?: PracticalBatch[]
  admissionBatches?: { id: string; name: string }[]
}) {
  const dataUnits = useData((d) => d.academicUnits ?? [])
  const dataPractical = useData((d) => d.practicalBatches ?? [])
  const dataBatches = useData((d) => d.batches)

  const units = unitsProp ?? dataUnits
  const practicalBatches = practicalProp ?? dataPractical
  const admissionBatches = batchesProp ?? dataBatches

  const options = useMemo(() => {
    const rows: { value: string; label: string }[] = [{ value: 'all', label: 'All groups' }]
    const y = year && year !== 'All' ? year : undefined

    for (const b of admissionBatches) {
      rows.push({ value: `batch:${b.name}`, label: `Batch: ${b.name}` })
    }
    for (const u of units) {
      if (y && u.year !== y) continue
      rows.push({ value: `unit:${u.id}`, label: `Unit: ${u.name} (${u.batch})` })
    }
    for (const p of practicalBatches) {
      if (y && p.year !== y) continue
      rows.push({
        value: `practical:${p.id}`,
        label: `Practical: ${p.name}${p.facultyName ? ` · ${p.facultyName}` : ''}`,
      })
    }
    return rows
  }, [admissionBatches, units, practicalBatches, year])

  return (
    <select className={className} value={value} onChange={(e) => onChange(e.target.value)} title="Filter by batch / unit / practical group">
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
