import type { Assessment, User } from '@/types'

/** `react-router` location.state for deep-linking into Assessments modals. */
export type AssessmentsLocationState = {
  openNew?: boolean
  editAssessmentId?: string
}

/** Who may add/edit/delete an assessment row (matches Assessments page rules). */
export function canManageAssessment(user: User | null | undefined, a: Assessment): boolean {
  if (!user) return false
  if (user.role === 'admin' || user.role === 'principal' || user.role === 'hod') return true
  if (user.role === 'faculty') {
    const n = user.name?.trim().toLowerCase()
    if (!n) return false
    const by = a.assignedBy.trim().toLowerCase()
    return by === n || a.assignedBy === 'You'
  }
  return false
}
