import { useEffect, useState } from 'react'
import Modal from '@/components/Modal'
import { setData } from '@/data/store'
import { realignStudentsToCohortSizes } from '@/data/batches'
import { repairStudentsPhaseDepartments } from '@/data/academic'
import type { AcademicBatch } from '@/types'

export default function AcademicBatchModal({
  open,
  onClose,
  editBatch,
}: {
  open: boolean
  onClose: () => void
  editBatch: AcademicBatch | null
}) {
  const [name, setName] = useState('')
  const [academicYearLabel, setAcademicYearLabel] = useState('')
  const [cohortSizesText, setCohortSizesText] = useState('60,60,60,60')

  useEffect(() => {
    if (!open) return
    if (editBatch) {
      setName(editBatch.name)
      setAcademicYearLabel(editBatch.academicYearLabel ?? '')
      setCohortSizesText(editBatch.cohortSizes.join(','))
    } else {
      setName('')
      setAcademicYearLabel('')
      setCohortSizesText('60,60,60,60')
    }
  }, [open, editBatch])

  function save() {
    if (!name.trim()) {
      alert('Batch name is required.')
      return
    }
    const cohortSizes = cohortSizesText
      .split(/[,;\s]+/)
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n) && n > 0)
    if (!cohortSizes.length) {
      alert('Enter at least one cohort size (e.g. 60,60,60,60).')
      return
    }

    setData((d) => {
      const list = [...d.batches]
      if (editBatch) {
        const idx = list.findIndex((b) => b.id === editBatch.id)
        if (idx >= 0) {
          list[idx] = {
            ...editBatch,
            name: name.trim(),
            academicYearLabel: academicYearLabel.trim() || undefined,
            cohortSizes,
          }
        }
      } else {
        list.push({
          id: `BATCH-${Date.now()}`,
          name: name.trim(),
          academicYearLabel: academicYearLabel.trim() || undefined,
          cohortSizes,
        })
      }
      d.batches = list
      d.academicUnits = realignStudentsToCohortSizes(d.students, list)
      repairStudentsPhaseDepartments(d.students)
      return d
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={editBatch ? 'Edit Admission Batch' : 'Create Admission Batch'}>
      <div className="space-y-3">
        <div>
          <label className="label">Batch Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Batch 1" />
        </div>
        <div>
          <label className="label">Academic Year Label</label>
          <input
            className="input"
            value={academicYearLabel}
            onChange={(e) => setAcademicYearLabel(e.target.value)}
            placeholder="2024–28"
          />
        </div>
        <div>
          <label className="label">Cohort Sizes</label>
          <input
            className="input"
            value={cohortSizesText}
            onChange={(e) => setCohortSizesText(e.target.value)}
            placeholder="60,60,60,60"
          />
          <p className="text-xs text-slate-500 mt-1">Comma-separated sub-group sizes within this batch.</p>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn-primary" onClick={save}>
          Save
        </button>
      </div>
    </Modal>
  )
}
