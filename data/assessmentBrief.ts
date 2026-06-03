import { phaseLabelForYear } from '@/data/academic'
import type { Assessment } from '@/types'

/** Fallback instructions when no custom brief was saved on the assessment. */
export function defaultAssessmentBrief(a: Assessment): string {
  const type = (a.activityType || 'Assignment').toLowerCase()
  const unitTestNote =
    a.activityType === 'Unit Test'
      ? 'Conduct after each class on the topics covered in that session.'
      : null
  return [
    unitTestNote,
    `Complete this ${type} for ${a.subject} (${phaseLabelForYear(a.year)}).`,
    `Submit your work before ${a.dueDate}. Total marks: ${a.totalMarks}.`,
    a.marksConfig?.length
      ? `Marking is split across: ${a.marksConfig.map((m) => `${m.component} (${m.maxMarks})`).join(', ')}.`
      : null,
    `Contact ${a.assignedBy} if you need clarification before the deadline.`,
  ]
    .filter(Boolean)
    .join('\n\n')
}

export function assessmentBriefText(a: Assessment): string {
  const custom = a.brief?.trim()
  return custom || defaultAssessmentBrief(a)
}

export function assessmentCohortLabel(a: Assessment): string {
  if (a.groupScope === 'admissionBatch' && a.admissionBatch) return `Admission batch · ${a.admissionBatch}`
  if (a.groupScope === 'unit' && a.groupLabel) return `Unit · ${a.groupLabel}`
  if (a.groupScope === 'practical' && a.groupLabel) return `Practical group · ${a.groupLabel}`
  return `All students in ${phaseLabelForYear(a.year)}`
}
