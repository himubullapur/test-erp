import type { Student } from '@/types'
import {
  emptyStudentFormFields,
  studentFieldsFromForm,
  type StudentFormFields,
} from '@/data/studentForm'
import { nextPgStudentId, nextPgStudentRollNo, slugEmail } from '@/data/pgUserManagement'

export function emptyPgStudentFormFields(defaultDept = 'General Medicine'): StudentFormFields {
  const y = new Date().getFullYear()
  return {
    ...emptyStudentFormFields(),
    year: 'Internship',
    department: defaultDept,
    courseType: 'MD',
    batch: `PG MD ${y}`,
    seatAlloted: 'PG Year 1',
    subjectAlloted: '',
  }
}

export function pgFormToStudentPreview(form: StudentFormFields, existing?: Student | null): Student {
  const effectiveDept = (form.subjectAlloted || form.department).trim() || form.department
  const mapped = studentFieldsFromForm(form, effectiveDept)
  const id = existing?.id ?? 'PREVIEW'
  const email =
    form.email.trim() ||
    (form.name.trim() ? slugEmail(form.name.trim(), id.replace('PG', 'pg')) : '')
  return {
    id,
    rollNo: form.rollNo || existing?.rollNo || '—',
    admissionDate: existing?.admissionDate || new Date().toISOString().slice(0, 10),
    feesDue: existing?.feesDue ?? 0,
    feesPaid: existing?.feesPaid ?? 0,
    documentsVerified: existing?.documentsVerified ?? false,
    mentor: existing?.mentor,
    photo: existing?.photo,
    ...mapped,
    email: email || mapped.email,
    year: 'Internship',
    courseType: form.courseType || 'MD',
    seatAlloted: form.seatAlloted || 'PG Year 1',
    batch: form.batch?.trim() || `PG ${form.courseType || 'MD'} ${new Date().getFullYear()}`,
  }
}

export function buildNewPgStudentFromForm(form: StudentFormFields, students: Student[]): Student {
  const id = nextPgStudentId(students)
  const rollNo = nextPgStudentRollNo(students, form.courseType || 'MD')
  const email = form.email.trim() || slugEmail(form.name.trim(), id.replace('PG', 'pg'))
  const effectiveDept = (form.subjectAlloted || form.department).trim() || form.department
  const mapped = studentFieldsFromForm({ ...form, email }, effectiveDept)
  return {
    id,
    rollNo,
    admissionDate: new Date().toISOString().slice(0, 10),
    feesDue: 0,
    feesPaid: 0,
    documentsVerified: false,
    ...mapped,
    email,
    year: 'Internship',
    courseType: form.courseType || 'MD',
    seatAlloted: form.seatAlloted || 'PG Year 1',
    batch: form.batch?.trim() || `PG ${form.courseType || 'MD'} ${new Date().getFullYear()}`,
  }
}
