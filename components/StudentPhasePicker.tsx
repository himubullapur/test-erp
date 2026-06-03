import {
  getPhaseSubjectPickerOptions,
  phaseLabelForYear,
  STUDENTS_DIRECTORY_YEAR_LEVELS,
} from '@/data/academic'
import type { YearLevel } from '@/types'
import { GraduationCap } from 'lucide-react'

export default function StudentPhasePicker({
  value,
  onChange,
  depts,
  compact = false,
}: {
  value: YearLevel
  onChange: (year: YearLevel) => void
  depts: string[]
  compact?: boolean
}) {
  function handleChange(next: YearLevel) {
    onChange(next)
  }

  if (compact) {
    return (
      <select
        className="input !py-1.5 !w-full sm:!w-56"
        value={value}
        onChange={(e) => handleChange(e.target.value as YearLevel)}
      >
        {STUDENTS_DIRECTORY_YEAR_LEVELS.map((y) => (
          <option key={y} value={y}>
            {phaseLabelForYear(y)}
          </option>
        ))}
      </select>
    )
  }

  return (
    <div className="mb-4 p-4 rounded-xl border border-brand-200 bg-brand-50/60 dark:bg-brand-950/20 dark:border-brand-800 sticky top-0 z-10">
      <div className="flex flex-col sm:flex-row sm:items-end gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <label className="label flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5" />
            MBBS Phase *
          </label>
          <select
            className="input !py-1.5 !w-full sm:!w-64"
            value={value}
            onChange={(e) => handleChange(e.target.value as YearLevel)}
          >
            {STUDENTS_DIRECTORY_YEAR_LEVELS.map((y) => (
              <option key={y} value={y}>
                {phaseLabelForYear(y)}
              </option>
            ))}
          </select>
        </div>
        <div className="text-xs text-brand-900/80 dark:text-brand-100/80 pb-1">
          Department options update for{' '}
          <strong>{phaseLabelForYear(value)}</strong>
          {getPhaseSubjectPickerOptions(value, depts).length > 0 && (
            <> — {getPhaseSubjectPickerOptions(value, depts).join(', ')}</>
          )}
        </div>
      </div>
    </div>
  )
}

export function applyPhaseChange(
  prev: { year: YearLevel; department: string; subjectAlloted: string },
  newYear: YearLevel,
  depts: string[]
): { year: YearLevel; department: string; subjectAlloted: string } {
  const choices = getPhaseSubjectPickerOptions(newYear, depts)
  const first = choices[0] || ''
  return {
    year: newYear,
    department: choices.includes(prev.department) ? prev.department : first,
    subjectAlloted: '',
  }
}
