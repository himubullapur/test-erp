import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRightLeft, ChevronDown, ChevronRight, ExternalLink, Search, Users } from 'lucide-react'
import { setData, useData } from '@/data/store'
import {
  cohortStudentSlices,
  expectedStudentsForBatch,
  moveStudentToAdmissionBatch,
  moveStudentToUnit,
  moveStudentsToAdmissionBatch,
  rebuildAcademicUnitsFromCohortSizes,
  resolveStudentUnit,
  rosterStudentsForBatch,
  sortStudentsByRoll,
} from '@/data/batches'
import { phaseLabelForYear } from '@/data/academic'
import MoveStudentsModal from '@/components/batches/MoveStudentsModal'
import type { AcademicBatch, AcademicUnit, Student, YearLevel } from '@/types'

export default function BatchRosterPanel({
  canEdit,
  allowedYears,
  showAllPhases,
}: {
  canEdit: boolean
  allowedYears: YearLevel[]
  showAllPhases: boolean
}) {
  const admissionBatches = useData((d) => d.batches)
  const students = useData((d) => d.students)
  const units = useData((d) => d.academicUnits ?? [])
  const allYears = useData((d) => d.years)

  const [showMoveModal, setShowMoveModal] = useState(false)
  const [moveModalSource, setMoveModalSource] = useState<string | undefined>()

  const phaseOptions = useMemo(() => {
    const base = (allYears.filter((y) => y !== 'Internship') as YearLevel[]).filter(
      (y) => showAllPhases || allowedYears.includes(y)
    )
    return base.length ? base : allowedYears
  }, [allYears, allowedYears, showAllPhases])

  const [phaseFilter, setPhaseFilter] = useState<YearLevel | 'all'>(() =>
    showAllPhases ? 'all' : (phaseOptions[0] ?? 'all')
  )
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const yearFilter = phaseFilter === 'all' ? allowedYears : [phaseFilter]

  const visibleStudents = useMemo(
    () =>
      sortStudentsByRoll(
        students.filter(
          (s) => s.status === 'Active' && (!yearFilter.length || yearFilter.includes(s.year))
        )
      ),
    [students, yearFilter]
  )

  const unassigned = useMemo(
    () => rosterStudentsForBatch(students, undefined, yearFilter),
    [students, yearFilter]
  )

  const batchSections = useMemo(() => {
    const q = search.trim().toLowerCase()
    const matches = (s: { name: string; rollNo: string }) =>
      !q || s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q)

    return admissionBatches.map((batch) => ({
      batch,
      students: rosterStudentsForBatch(students, batch.name, yearFilter).filter(matches),
    }))
  }, [admissionBatches, students, yearFilter, search])

  const filteredUnassigned = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return unassigned
    return unassigned.filter(
      (s) => s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q)
    )
  }, [unassigned, search])

  function toggleSection(key: string) {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  function applyBatchMove(studentIds: string[], newBatch: string) {
    if (!canEdit || !newBatch || !studentIds.length) return
    const names = studentIds
      .map((id) => students.find((s) => s.id === id))
      .filter((s): s is Student => !!s)
      .map((s) => s.name)
    const preview = names.length <= 3 ? names.join(', ') : `${names.slice(0, 3).join(', ')} +${names.length - 3} more`
    if (
      !window.confirm(
        `Move ${studentIds.length} student(s) to "${newBatch}"?\n\n${preview}\n\nUnit and practical links for the old batch will be cleared.`
      )
    ) {
      return
    }
    setData((d) => {
      moveStudentsToAdmissionBatch(
        studentIds,
        newBatch,
        d.students,
        d.academicUnits ?? [],
        d.practicalBatches ?? []
      )
      d.academicUnits = rebuildAcademicUnitsFromCohortSizes(
        d.students,
        d.batches,
        d.academicUnits ?? []
      )
      return d
    })
  }

  function handleMoveStudent(studentId: string, newBatch: string) {
    applyBatchMove([studentId], newBatch)
  }

  function handleMoveToUnit(studentId: string, unitId: string) {
    if (!canEdit || !unitId) return
    const student = students.find((s) => s.id === studentId)
    const unit = units.find((u) => u.id === unitId)
    if (!student || !unit) return
    if (
      !window.confirm(`Move ${student.name} (${student.rollNo}) to ${unit.name} in ${unit.batch}?`)
    ) {
      return
    }
    setData((d) => {
      moveStudentToUnit(studentId, unitId, d.students, d.academicUnits ?? [])
      return d
    })
  }

  function openMoveModal(sourceBatch?: string) {
    setMoveModalSource(sourceBatch)
    setShowMoveModal(true)
  }

  if (!admissionBatches.length) {
    return (
      <div className="card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        No admission batches yet. Create batches under the <b>Admission Batches</b> tab first.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2 flex-1">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            className="input flex-1"
            placeholder="Search by name or roll number…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {showAllPhases && phaseOptions.length > 1 ? (
          <select
            className="input sm:w-48"
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value as YearLevel | 'all')}
          >
            <option value="all">All phases</option>
            {phaseOptions.map((y) => (
              <option key={y} value={y}>
                {phaseLabelForYear(y)}
              </option>
            ))}
          </select>
        ) : phaseOptions.length === 1 ? (
          <div className="text-xs text-slate-500 dark:text-slate-400 px-2">
            Phase: <span className="font-semibold">{phaseLabelForYear(phaseOptions[0]!)}</span>
          </div>
        ) : null}
        {canEdit ? (
          <button type="button" className="btn-primary shrink-0" onClick={() => openMoveModal()}>
            <ArrowRightLeft className="w-4 h-4" /> Move Students
          </button>
        ) : null}
      </div>

      {!canEdit ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          View-only roster. Contact admin or HOD to move students between batches.
        </p>
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Use <b>Move Students</b> for bulk transfers, the row actions to move one student, or{' '}
          <b>Move all</b> on a batch header to move everyone in that batch.
        </p>
      )}

      {batchSections.map(({ batch, students: roster }) => {
        const slices = cohortStudentSlices(roster, batch.cohortSizes)
        const batchUnits = units.filter((u) => u.batch === batch.name)
        return (
          <BatchSection
            key={batch.id}
            batch={batch}
            roster={roster}
            cohortSlices={slices}
            batchUnits={batchUnits}
            admissionBatches={admissionBatches}
            units={units}
            expanded={expanded[batch.id] ?? false}
            onToggle={() => toggleSection(batch.id)}
            canEdit={canEdit}
            onMove={handleMoveStudent}
            onMoveToUnit={handleMoveToUnit}
            onMoveAll={(target) => applyBatchMove(roster.map((s) => s.id), target)}
            onOpenMoveModal={() => openMoveModal(batch.name)}
          />
        )
      })}

      {filteredUnassigned.length > 0 ? (
        <BatchSection
          batch={{ id: '__unassigned__', name: 'Unassigned', cohortSizes: [] }}
          roster={filteredUnassigned}
          batchUnits={[]}
          admissionBatches={admissionBatches}
          units={units}
          expanded={expanded.__unassigned__ ?? false}
          onToggle={() => toggleSection('__unassigned__')}
          canEdit={canEdit}
          onMove={handleMoveStudent}
          onMoveToUnit={handleMoveToUnit}
          onMoveAll={(target) => applyBatchMove(filteredUnassigned.map((s) => s.id), target)}
          onOpenMoveModal={() => openMoveModal('')}
          isUnassigned
        />
      ) : null}

      <MoveStudentsModal
        open={showMoveModal}
        onClose={() => setShowMoveModal(false)}
        admissionBatches={admissionBatches}
        candidates={visibleStudents}
        defaultSourceBatch={moveModalSource}
        onMove={applyBatchMove}
      />
    </div>
  )
}

function BatchSection({
  batch,
  roster,
  cohortSlices,
  batchUnits,
  admissionBatches,
  units,
  expanded,
  onToggle,
  canEdit,
  onMove,
  onMoveToUnit,
  onMoveAll,
  onOpenMoveModal,
  isUnassigned,
}: {
  batch: Pick<AcademicBatch, 'id' | 'name' | 'cohortSizes'>
  roster: Student[]
  cohortSlices?: Student[][]
  batchUnits: AcademicUnit[]
  admissionBatches: AcademicBatch[]
  units: AcademicUnit[]
  expanded: boolean
  onToggle: () => void
  canEdit: boolean
  onMove: (studentId: string, newBatch: string) => void
  onMoveToUnit: (studentId: string, unitId: string) => void
  onMoveAll: (targetBatch: string) => void
  onOpenMoveModal: () => void
  isUnassigned?: boolean
}) {
  const moveTargets = admissionBatches.filter((b) => b.name !== batch.name || isUnassigned)
  const unitOptions = batchUnits.filter((u) => u.name)

  function renderStudentTable(students: Student[]) {
    return (
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 dark:bg-surface-800/80 text-left">
            <th className="px-3 py-2 text-[11px] uppercase text-slate-500 font-semibold">Roll No</th>
            <th className="px-3 py-2 text-[11px] uppercase text-slate-500 font-semibold">Name</th>
            <th className="px-3 py-2 text-[11px] uppercase text-slate-500 font-semibold">Phase</th>
            <th className="px-3 py-2 text-[11px] uppercase text-slate-500 font-semibold">Unit</th>
            {canEdit ? (
              <>
                <th className="px-3 py-2 text-[11px] uppercase text-slate-500 font-semibold">Move to batch</th>
                {!isUnassigned && unitOptions.length > 1 ? (
                  <th className="px-3 py-2 text-[11px] uppercase text-slate-500 font-semibold">Move to unit</th>
                ) : null}
              </>
            ) : null}
            <th className="px-3 py-2 text-[11px] uppercase text-slate-500 font-semibold w-10" />
          </tr>
        </thead>
        <tbody>
          {students.map((s) => {
            const unit = resolveStudentUnit(s, units)
            const otherUnits = unitOptions.filter((u) => u.id !== unit?.id)
            return (
              <tr
                key={s.id}
                className="border-t border-slate-100 dark:border-surface-700/80 hover:bg-slate-50/80 dark:hover:bg-surface-800/40"
              >
                <td className="px-3 py-2 font-mono text-xs">{s.rollNo}</td>
                <td className="px-3 py-2 font-medium">{s.name}</td>
                <td className="px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
                  {phaseLabelForYear(s.year)}
                </td>
                <td className="px-3 py-2 text-xs text-slate-600 dark:text-slate-300">{unit?.name || '—'}</td>
                {canEdit ? (
                  <>
                    <td className="px-3 py-2">
                      {moveTargets.length ? (
                        <select
                          className="input !py-1.5 !text-xs min-w-[130px]"
                          value=""
                          onChange={(e) => {
                            const target = e.target.value
                            e.target.value = ''
                            if (target) onMove(s.id, target)
                          }}
                        >
                          <option value="">Select batch…</option>
                          {moveTargets.map((b) => (
                            <option key={b.id} value={b.name}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    {!isUnassigned && unitOptions.length > 1 ? (
                      <td className="px-3 py-2">
                        {otherUnits.length ? (
                          <select
                            className="input !py-1.5 !text-xs min-w-[120px]"
                            value=""
                            onChange={(e) => {
                              const target = e.target.value
                              e.target.value = ''
                              if (target) onMoveToUnit(s.id, target)
                            }}
                          >
                            <option value="">Select unit…</option>
                            {otherUnits.map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    ) : null}
                  </>
                ) : null}
                <td className="px-3 py-2">
                  <Link
                    to={`/students/${s.id}`}
                    className="inline-flex text-brand-600 hover:text-brand-700 dark:text-brand-300"
                    title="Open student profile"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-transparent">
        <button
          type="button"
          className="flex flex-1 items-center justify-between gap-3 min-w-0 text-left hover:opacity-80 transition"
          onClick={onToggle}
        >
          <div className="flex items-center gap-2 min-w-0">
            {expanded ? (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <Users className="w-4 h-4 text-brand-600 shrink-0" />
            <span className="font-semibold text-sm truncate">{batch.name}</span>
            {isUnassigned ? (
              <span className="text-[11px] text-amber-700 dark:text-amber-400">No batch assigned</span>
            ) : null}
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
            {isUnassigned
              ? `${roster.length} student${roster.length !== 1 ? 's' : ''}`
              : `${roster.length} / ${expectedStudentsForBatch(batch as AcademicBatch)} student${roster.length !== 1 ? 's' : ''}`}
          </span>
        </button>
        {canEdit && roster.length > 0 ? (
          <div
            className="flex items-center gap-1 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <select
              className="input !py-1.5 !text-xs !w-auto min-w-[120px]"
              value=""
              title="Move all students in this batch"
              onChange={(e) => {
                const target = e.target.value
                e.target.value = ''
                if (target) onMoveAll(target)
              }}
            >
              <option value="">Move all →</option>
              {moveTargets.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-secondary !py-1.5 !px-2 text-xs"
              title="Move selected students from this batch"
              onClick={onOpenMoveModal}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : null}
      </div>

      {expanded ? (
        roster.length === 0 ? (
          <div className="px-4 pb-4 text-xs text-slate-500 dark:text-slate-400">
            No active students in this batch for the selected phase.
          </div>
        ) : cohortSlices?.length && !isUnassigned ? (
          <div className="border-t border-slate-200 dark:border-surface-700 divide-y divide-slate-100 dark:divide-surface-700/80">
            {cohortSlices.map((slice, index) => {
              if (!slice.length && !batch.cohortSizes[index]) return null
              const target = batch.cohortSizes[index]
              const rollFrom = slice[0]?.rollNo
              const rollTo = slice[slice.length - 1]?.rollNo
              return (
                <div key={`${batch.id}-unit-${index}`}>
                  <div className="px-4 py-2 bg-slate-50/80 dark:bg-surface-800/50 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Unit {index + 1}
                      {rollFrom && rollTo ? (
                        <span className="font-normal text-slate-500 dark:text-slate-400 ml-2">
                          Rolls {rollFrom} – {rollTo}
                        </span>
                      ) : null}
                    </span>
                    <span
                      className={
                        target != null && slice.length !== target
                          ? 'text-amber-700 dark:text-amber-400 font-semibold'
                          : 'text-slate-500'
                      }
                    >
                      {slice.length}
                      {target != null ? ` / ${target}` : ''} students
                    </span>
                  </div>
                  {slice.length ? (
                    <div className="overflow-x-auto">{renderStudentTable(slice)}</div>
                  ) : (
                    <div className="px-4 py-3 text-xs text-slate-500">No students in this cohort slot.</div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="overflow-x-auto border-t border-slate-200 dark:border-surface-700">
            {renderStudentTable(roster)}
          </div>
        )
      ) : null}
    </div>
  )
}
