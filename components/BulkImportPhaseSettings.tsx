import { phaseLabelForYear, STUDENTS_DIRECTORY_YEAR_LEVELS } from '@/data/academic'
import type { YearLevel } from '@/types'
import { GraduationCap } from 'lucide-react'

const FALLBACK_DEPARTMENTS = [
  'Anatomy',
  'Physiology',
  'Biochemistry',
  'Community Medicine',
  'Pathology',
  'Microbiology',
  'Pharmacology',
  'Medicine',
  'Surgery',
]

export default function BulkImportPhaseSettings({
  defaultYear,
  setDefaultYear,
  defaultDept,
  setDefaultDept,
  showDepartment = true,
  hint,
  departmentOptions,
  lockYear = false,
  lockDept = false,
  yearOptions,
}: {
  defaultYear: YearLevel
  setDefaultYear: (y: YearLevel) => void
  defaultDept: string
  setDefaultDept: (d: string) => void
  showDepartment?: boolean
  hint?: string
  departmentOptions?: string[]
  lockYear?: boolean
  lockDept?: boolean
  yearOptions?: YearLevel[]
}) {
  const years = yearOptions?.length ? yearOptions : [...STUDENTS_DIRECTORY_YEAR_LEVELS]
  const depts = departmentOptions?.length ? departmentOptions : FALLBACK_DEPARTMENTS
  return (
    <div className="mb-4 p-4 rounded-xl border border-brand-200 bg-brand-50/60">
      <div className="flex items-center gap-2 text-sm font-semibold text-brand-900 mb-3">
        <GraduationCap className="w-4 h-4" />
        Select phase for this upload
      </div>
      <div className="flex flex-col sm:flex-row sm:items-end gap-3 flex-wrap">
        <div>
          <label className="label">MBBS Phase *</label>
          <select
            className="input !py-1.5 !w-full sm:!w-56"
            value={defaultYear}
            disabled={lockYear}
            onChange={(e) => setDefaultYear(e.target.value as YearLevel)}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {phaseLabelForYear(y)}
              </option>
            ))}
          </select>
        </div>
        {showDepartment && (
          <div>
            <label className="label">Default department</label>
            <select
              className="input !py-1.5 !w-full sm:!w-44"
              value={defaultDept}
              disabled={lockDept}
              onChange={(e) => setDefaultDept(e.target.value)}
            >
              {depts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      <p className="text-xs text-brand-800/80 mt-2">
        {hint ||
          'All students in this file will be assigned to the selected phase unless the spreadsheet has a Phase column with a value per row.'}
      </p>
    </div>
  )
}

export { FALLBACK_DEPARTMENTS as DEPARTMENTS }
