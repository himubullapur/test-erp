import Modal from '@/components/Modal'
import { StatusBadge } from '@/components/StatusBadge'
import { assessmentBriefText, assessmentCohortLabel } from '@/data/assessmentBrief'
import { phaseLabelForYear } from '@/data/academic'
import type { Assessment } from '@/types'
import { CalendarDays, ClipboardList, User } from 'lucide-react'

export default function AssessmentBriefModal({
  assessment,
  onClose,
}: {
  assessment: Assessment | null
  onClose: () => void
}) {
  if (!assessment) return null

  const brief = assessmentBriefText(assessment)

  return (
    <Modal
      open
      onClose={onClose}
      title={assessment.title}
      size="lg"
      footer={
        <button type="button" className="btn-secondary" onClick={onClose}>
          Close
        </button>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={assessment.status} />
          <span className="badge-blue">{assessment.activityType || 'Assignment'}</span>
          <span className="text-xs text-slate-500">{assessment.subject}</span>
        </div>

        <dl className="grid sm:grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt className="text-xs text-slate-500 uppercase tracking-wide">Phase</dt>
            <dd className="font-medium">{phaseLabelForYear(assessment.year)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 uppercase tracking-wide">Due date</dt>
            <dd className="font-medium flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
              {assessment.dueDate}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 uppercase tracking-wide">Assigned by</dt>
            <dd className="font-medium flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              {assessment.assignedBy}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 uppercase tracking-wide">Total marks</dt>
            <dd className="font-medium flex items-center gap-1.5">
              <ClipboardList className="w-3.5 h-3.5 text-slate-400" />
              {assessment.totalMarks}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-slate-500 uppercase tracking-wide">Target group</dt>
            <dd>{assessmentCohortLabel(assessment)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 uppercase tracking-wide">Posted on</dt>
            <dd>{assessment.createdOn}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 uppercase tracking-wide">Submissions</dt>
            <dd>
              {assessment.submissions}/{assessment.totalStudents} submitted
            </dd>
          </div>
        </dl>

        {assessment.marksConfig?.length ? (
          <div>
            <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wide mb-2">
              Marking scheme
            </h4>
            <ul className="text-sm space-y-1.5">
              {assessment.marksConfig.map((m) => (
                <li
                  key={m.component}
                  className="flex justify-between gap-3 rounded-lg border border-slate-100 dark:border-surface-700 px-3 py-2"
                >
                  <span>{m.component}</span>
                  <span className="font-medium tabular-nums">{m.maxMarks} marks</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div>
          <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wide mb-2">
            Assignment brief
          </h4>
          <div className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap rounded-lg bg-slate-50 dark:bg-surface-800/80 border border-slate-100 dark:border-surface-700 px-4 py-3 leading-relaxed">
            {brief}
          </div>
        </div>
      </div>
    </Modal>
  )
}
