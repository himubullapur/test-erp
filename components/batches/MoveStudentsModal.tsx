import { useEffect, useMemo, useState } from 'react'
import Modal from '@/components/Modal'
import { phaseLabelForYear } from '@/data/academic'
import type { AcademicBatch, Student, YearLevel } from '@/types'

export default function MoveStudentsModal({
  open,
  onClose,
  admissionBatches,
  candidates,
  defaultSourceBatch,
  onMove,
}: {
  open: boolean
  onClose: () => void
  admissionBatches: AcademicBatch[]
  candidates: Student[]
  defaultSourceBatch?: string
  onMove: (studentIds: string[], targetBatch: string) => void
}) {
  const [sourceBatch, setSourceBatch] = useState<string>('all')
  const [targetBatch, setTargetBatch] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!open) return
    setSourceBatch(
      defaultSourceBatch === '' ? '__unassigned__' : defaultSourceBatch ?? 'all'
    )
    setTargetBatch('')
    setSelected(new Set())
    setSearch('')
  }, [open, defaultSourceBatch])

  const filtered = useMemo(() => {
    let list = candidates
    if (sourceBatch === '__unassigned__') {
      list = list.filter((s) => !(s.batch || '').trim())
    } else if (sourceBatch !== 'all') {
      list = list.filter((s) => (s.batch || '') === sourceBatch)
    }
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (s) => s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q)
      )
    }
    return list
  }, [candidates, sourceBatch, search])

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectAllVisible() {
    setSelected(new Set(filtered.map((s) => s.id)))
  }

  function clearSelection() {
    setSelected(new Set())
  }

  function submit() {
    if (!targetBatch) {
      alert('Select a target batch.')
      return
    }
    const ids = [...selected]
    if (!ids.length) {
      alert('Select at least one student to move.')
      return
    }
    onMove(ids, targetBatch)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Move Students Between Batches" size="lg">
      <div className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">From batch</label>
            <select
              className="input"
              value={sourceBatch}
              onChange={(e) => {
                setSourceBatch(e.target.value)
                setSelected(new Set())
                if (e.target.value === targetBatch) setTargetBatch('')
              }}
            >
              <option value="all">All visible students</option>
              {admissionBatches.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
              <option value="__unassigned__">Unassigned</option>
            </select>
          </div>
          <div>
            <label className="label">To batch *</label>
            <select className="input" value={targetBatch} onChange={(e) => setTargetBatch(e.target.value)}>
              <option value="">— Select target batch —</option>
              {admissionBatches
                .filter(
                  (b) =>
                    sourceBatch === 'all' ||
                    sourceBatch === '__unassigned__' ||
                    b.name !== sourceBatch
                )
                .map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Search students</label>
          <input
            className="input"
            placeholder="Name or roll number…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button type="button" className="btn-secondary !py-1 !px-2" onClick={selectAllVisible}>
            Select all ({filtered.length})
          </button>
          <button type="button" className="btn-secondary !py-1 !px-2" onClick={clearSelection}>
            Clear selection
          </button>
          <span className="text-slate-500 dark:text-slate-400 ml-auto">
            {selected.size} selected
          </span>
        </div>

        <div className="max-h-64 overflow-y-auto border border-slate-200 dark:border-surface-700 rounded-lg divide-y divide-slate-100 dark:divide-surface-700/80">
          {filtered.length === 0 ? (
            <p className="text-xs text-slate-500 p-4">No students match the current filters.</p>
          ) : (
            filtered.map((s) => (
              <label
                key={s.id}
                className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50 dark:hover:bg-surface-800/50 cursor-pointer text-sm"
              >
                <input
                  type="checkbox"
                  checked={selected.has(s.id)}
                  onChange={() => toggle(s.id)}
                  className="accent-brand-700"
                />
                <span className="font-mono text-xs text-slate-500 w-28 shrink-0">{s.rollNo}</span>
                <span className="font-medium flex-1 min-w-0 truncate">{s.name}</span>
                <span className="text-xs text-slate-500 shrink-0">{s.batch || 'Unassigned'}</span>
                <span className="text-xs text-slate-400 shrink-0">{phaseLabelForYear(s.year as YearLevel)}</span>
              </label>
            ))
          )}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Unit and practical group links for the old batch are cleared. Units are rebuilt from roll-number order
          after the move.
        </p>
      </div>

      <div className="flex justify-end gap-2 mt-5">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn-primary" onClick={submit} disabled={!selected.size || !targetBatch}>
          Move {selected.size || ''} student{selected.size !== 1 ? 's' : ''}
        </button>
      </div>
    </Modal>
  )
}
