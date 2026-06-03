import type { Faculty, Student, User } from '@/types'
import { generatePassword } from '@/data/password'
import { isPgStudent } from '@/data/pgStudents'
import { exportPgStudentCredentials } from '@/data/pgExport'

export const PG_PROGRAMS = ['MD', 'MS', 'DM', 'MCh', 'DNB', 'PhD'] as const
export const PG_YEAR_OPTIONS = ['PG Year 1', 'PG Year 2', 'PG Year 3'] as const

export const PG_FACULTY_DESIGNATIONS = [
  'Professor & HOD',
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Senior Resident',
  'Tutor',
] as const

export function canPgUserManagementCrud(role: string | undefined): boolean {
  return role === 'admin' || role === 'pgcoordinator' || role === 'principal'
}

export function isoToday(): string {
  return new Date().toISOString().slice(0, 10)
}

export function slugEmail(name: string, suffix?: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '')
  return `${base}${suffix ? `.${suffix}` : ''}@jjmmc.edu.in`
}

export function nextPgStudentId(students: Student[]): string {
  const nums = students
    .filter((s) => s.id.startsWith('PG'))
    .map((s) => parseInt(s.id.replace(/\D/g, ''), 10))
    .filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `PG${String(next).padStart(4, '0')}`
}

export function nextPgStudentRollNo(students: Student[], courseType: string): string {
  const pg = students.filter(isPgStudent)
  const next = pg.length + 1
  return `PG${courseType}${String(next).padStart(3, '0')}`
}

export function nextPgFacultyEmpId(faculty: Faculty[]): string {
  const nums = faculty
    .map((f) => parseInt(f.empId.replace(/\D/g, ''), 10))
    .filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `FAC${String(next).padStart(4, '0')}`
}

export function nextUserId(prefix: string, users: User[]): string {
  const nums = users
    .filter((u) => u.id.startsWith(prefix))
    .map((u) => parseInt(u.id.replace(/\D/g, ''), 10))
    .filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `${prefix}${String(next).padStart(4, '0')}`
}

export interface CreatedPgCredential {
  name: string
  email: string
  loginId: string
  password: string
  department: string
  role: string
}

export function findUserForStudent(users: User[], student: Student): User | undefined {
  const email = student.email.toLowerCase()
  return users.find(
    (u) =>
      u.role === 'student' &&
      (u.linkedId === student.id ||
        u.linkedId === student.rollNo ||
        u.email.toLowerCase() === email)
  )
}

export function findUserForFaculty(users: User[], fac: Faculty): User | undefined {
  const email = fac.email.toLowerCase()
  return users.find(
    (u) =>
      (u.role === 'faculty' || u.role === 'hod' || u.role === 'principal') &&
      (u.linkedId === fac.id ||
        u.linkedId === fac.empId ||
        u.email.toLowerCase() === email)
  )
}

export function passwordForStudent(users: User[], student: Student): string | undefined {
  return findUserForStudent(users, student)?.password
}

export function passwordForFaculty(users: User[], fac: Faculty): string | undefined {
  return findUserForFaculty(users, fac)?.password
}

/** Create login + password for every PG student missing an account. */
export function ensurePgStudentLogins(students: Student[], users: User[]): { users: User[]; created: number } {
  const out = [...users]
  let created = 0

  for (const s of students.filter(isPgStudent)) {
    const existing = findUserForStudent(out, s)
    if (!existing) {
      const password = generatePassword()
      const nu = createPgStudentUser(s, password, out)
      if (!out.some((u) => u.email.toLowerCase() === nu.email.toLowerCase())) {
        out.push(nu)
        created++
      }
      continue
    }
    const idx = out.findIndex((u) => u.id === existing.id)
    if (idx < 0) continue
    let updated = { ...existing }
    let changed = false
    if (!updated.password) {
      updated.password = generatePassword()
      updated.passwordIssued = isoToday()
      changed = true
      created++
    }
    if (updated.linkedId !== s.id) {
      updated.linkedId = s.id
      changed = true
    }
    if (updated.email.toLowerCase() !== s.email.toLowerCase()) {
      updated.email = s.email
      changed = true
    }
    if (changed) out[idx] = updated
  }

  return { users: out, created }
}

/** Create login + password for every faculty member missing an account. */
export function ensurePgFacultyLogins(faculty: Faculty[], users: User[]): { users: User[]; created: number } {
  const out = [...users]
  let created = 0

  for (const f of faculty) {
    const existing = findUserForFaculty(out, f)
    if (!existing) {
      const password = generatePassword()
      const baseId = `U-${f.empId}`
      const id = out.some((u) => u.id === baseId) ? nextUserId('U-PG-FAC-', out) : baseId
      if (!out.some((u) => u.email.toLowerCase() === f.email.toLowerCase())) {
        out.push({
          id,
          name: f.name,
          email: f.email,
          role: 'faculty',
          phone: f.phone,
          department: f.department,
          linkedId: f.id,
          password,
          passwordIssued: isoToday(),
          mustChangePassword: true,
        })
        created++
      }
      continue
    }
    const idx = out.findIndex((u) => u.id === existing.id)
    if (idx < 0) continue
    let updated = { ...existing }
    let changed = false
    if (!updated.password) {
      updated.password = generatePassword()
      updated.passwordIssued = isoToday()
      changed = true
      created++
    }
    if (!updated.linkedId || (updated.linkedId !== f.id && updated.linkedId !== f.empId)) {
      updated.linkedId = f.id
      changed = true
    }
    if (changed) out[idx] = updated
  }

  return { users: out, created }
}

export function studentCredentialRows(students: Student[], users: User[]) {
  return students
    .filter(isPgStudent)
    .map((s) => ({
      studentId: s.id,
      name: s.name,
      email: s.email,
      loginId: s.rollNo,
      password: passwordForStudent(users, s) ?? '',
      department: s.department,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function facultyCredentialRows(faculty: Faculty[], users: User[]) {
  return faculty
    .map((f) => ({
      facultyId: f.id,
      name: f.name,
      email: f.email,
      loginId: f.empId,
      password: passwordForFaculty(users, f) ?? '',
      department: f.department,
      designation: f.designation,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function downloadCredentialsCsv(
  _filename: string,
  rows: { name: string; email: string; loginId: string; password: string; department: string }[]
) {
  exportPgStudentCredentials(rows, 'csv')
}

export function copyCredentialsText(
  rows: { name: string; email: string; password: string }[]
) {
  const text =
    'Name\tEmail\tPassword\n' + rows.map((r) => `${r.name}\t${r.email}\t${r.password}`).join('\n')
  void navigator.clipboard.writeText(text)
}

export function buildPgStudentRecord(
  students: Student[],
  input: {
    name: string
    email?: string
    phone?: string
    department: string
    courseType: string
    pgYear: string
    batch?: string
  }
): { student: Student; email: string } {
  const id = nextPgStudentId(students)
  const email =
    input.email?.trim() ||
    slugEmail(input.name, id.replace('PG', 'pg'))
  const student: Student = {
    id,
    rollNo: nextPgStudentRollNo(students, input.courseType),
    name: input.name.trim(),
    email,
    phone: input.phone?.trim() || '',
    year: 'Internship',
    department: input.department,
    admissionDate: isoToday(),
    dob: '1995-01-01',
    gender: 'Male',
    bloodGroup: 'O+',
    address: '',
    parentName: '',
    parentPhone: '',
    status: 'Active',
    feesDue: 0,
    feesPaid: 0,
    documentsVerified: false,
    courseType: input.courseType,
    batch: input.batch || `PG ${input.courseType} ${new Date().getFullYear()}`,
    seatAlloted: input.pgYear,
  }
  return { student, email }
}

export function buildPgFacultyRecord(
  faculty: Faculty[],
  input: {
    name: string
    email?: string
    phone?: string
    department: string
    designation: string
    qualification?: string
  }
): { faculty: Faculty; email: string; empId: string } {
  const empId = nextPgFacultyEmpId(faculty)
  const email = input.email?.trim() || slugEmail(input.name, empId.toLowerCase())
  const fac: Faculty = {
    id: empId,
    empId,
    name: input.name.trim(),
    email,
    phone: input.phone?.trim() || '',
    department: input.department,
    designation: input.designation,
    qualification: input.qualification || 'MD',
    experience: 0,
    joinDate: isoToday(),
    dob: '1980-01-01',
    gender: 'Male',
    address: '',
    bankAccount: '',
    ifsc: '',
    pan: '',
    salary: 0,
    status: 'Active',
    assignedYears: [],
    mentorFor: [],
    publications: 0,
  }
  return { faculty: fac, email, empId }
}

export function createPgStudentUser(student: Student, password: string, users: User[]): User {
  const baseId = `U-${student.id}`
  const id = users.some((u) => u.id === baseId) ? nextUserId('U-PG-STU-', users) : baseId
  return {
    id,
    name: student.name,
    email: student.email,
    role: 'student',
    phone: student.phone,
    department: student.department,
    linkedId: student.id,
    password,
    passwordIssued: isoToday(),
    mustChangePassword: true,
  }
}

export function createPgFacultyUser(fac: Faculty, password: string, users: User[]): User {
  return {
    id: `U-${fac.empId}`,
    name: fac.name,
    email: fac.email,
    role: 'faculty',
    phone: fac.phone,
    department: fac.department,
    linkedId: fac.id,
    password,
    passwordIssued: isoToday(),
    mustChangePassword: true,
  }
}

export function parseCsvMatrix(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  return lines.map((line) => {
    const out: string[] = []
    let cur = ''
    let inQ = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]!
      if (ch === '"') {
        inQ = !inQ
        continue
      }
      if (ch === ',' && !inQ) {
        out.push(cur.trim())
        cur = ''
        continue
      }
      cur += ch
    }
    out.push(cur.trim())
    return out
  })
}
