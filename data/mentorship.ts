import {
  departmentsMatch,
  phaseUsesSubjectAllotmentLock,
  resolvePhaseSubjectForPromotion,
} from '@/data/academic'
import type { Faculty, Student } from '@/types'

export type ResolvedMentor = {
  facultyId: string
  name: string
  phone?: string
  email?: string
  department?: string
  designation?: string
}

function findFacultyByMentorRef(
  faculty: Faculty[],
  id?: string,
  name?: string
): Faculty | undefined {
  if (id?.trim()) {
    const key = id.trim()
    const byId = faculty.find((f) => f.id === key || f.empId === key)
    if (byId) return byId
  }
  if (name?.trim()) {
    const n = name.trim()
    return faculty.find((f) => f.id === n || f.empId === n || f.name === n)
  }
  return undefined
}

function toResolvedMentor(f: Faculty): ResolvedMentor {
  return {
    facultyId: f.id,
    name: f.name,
    phone: f.phone,
    email: f.email,
    department: f.department,
    designation: f.designation,
  }
}

/** Primary mentor for a student (faculty mentorFor list, then student.mentorId / mentor). */
export function resolveStudentMentor(student: Student, faculty: Faculty[]): ResolvedMentor | null {
  for (const f of faculty) {
    if (f.mentorFor?.includes(student.id)) return toResolvedMentor(f)
  }
  if (student.mentorId) {
    const byId = findFacultyByMentorRef(faculty, student.mentorId)
    if (byId) return toResolvedMentor(byId)
  }
  if (student.mentor) {
    const byRef = findFacultyByMentorRef(faculty, student.mentor, student.mentor)
    if (byRef) return toResolvedMentor(byRef)
  }
  return null
}

/** Students a faculty/HOD may pick as mentees (scoped to their department when set). */
export function studentsForMentorPicker(students: Student[], facultyDepartment?: string): Student[] {
  const active = students.filter((s) => s.status === 'Active' || s.status === 'On Leave')
  const dept = facultyDepartment?.trim()
  if (!dept) return [...active].sort((a, b) => a.name.localeCompare(b.name))

  return active
    .filter((s) => {
      const home = phaseUsesSubjectAllotmentLock(s.year)
        ? resolvePhaseSubjectForPromotion(s) || s.department
        : s.department
      return departmentsMatch(home, dept) || departmentsMatch(s.department, dept)
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

/**
 * Persist mentorship: updates faculty.mentorFor and each selected student's mentorId / mentor name.
 * Mutates `students` and `faculty` in place (call inside setData).
 */
export function syncFacultyMentorAssignments(
  students: Student[],
  faculty: Faculty[],
  facultyId: string,
  selectedStudentIds: string[]
): void {
  const me = faculty.find((f) => f.id === facultyId)
  if (!me) return

  const selected = new Set(selectedStudentIds)
  const previous = new Set(me.mentorFor ?? [])

  me.mentorFor = [...selectedStudentIds]

  for (const sid of previous) {
    if (selected.has(sid)) continue
    const s = students.find((x) => x.id === sid)
    if (!s) continue
    if (s.mentorId === facultyId || s.mentor === me.name || s.mentor === facultyId) {
      s.mentorId = undefined
      s.mentor = undefined
    }
  }

  for (const sid of selected) {
    const s = students.find((x) => x.id === sid)
    if (!s) continue

    for (const f of faculty) {
      if (f.id === facultyId) continue
      if (f.mentorFor?.includes(sid)) {
        f.mentorFor = f.mentorFor.filter((id) => id !== sid)
        const otherStudent = students.find((x) => x.id === sid)
        if (
          otherStudent &&
          (otherStudent.mentorId === f.id ||
            otherStudent.mentor === f.name ||
            otherStudent.mentor === f.id)
        ) {
          otherStudent.mentorId = undefined
          otherStudent.mentor = undefined
        }
      }
    }

    s.mentorId = facultyId
    s.mentor = me.name
  }
}
