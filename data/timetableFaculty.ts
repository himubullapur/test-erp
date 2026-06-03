import type { TimetableSlot } from '@/types'

/** Compare faculty names ignoring "Dr." and extra spaces. */
export function normalizePersonName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/^dr\.?\s*/i, '')
    .replace(/\s+/g, ' ')
}

/** Whether a timetable slot is taught by the given faculty row (id or display name). */
export function slotTaughtByPerson(
  slot: TimetableSlot,
  person: { id?: string; name?: string }
): boolean {
  if (person.id && slot.facultyId && slot.facultyId === person.id) return true
  const slotN = normalizePersonName(slot.faculty || '')
  const personN = normalizePersonName(person.name || '')
  if (slotN && personN && slotN === personN) return true
  return false
}
