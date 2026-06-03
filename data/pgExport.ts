import * as XLSX from 'xlsx'
import type { Faculty, Student } from '@/types'
import { TEMPLATE_HEADERS, studentToTemplateValues } from '@/data/studentImport'
import { pgCourseLabel, pgYearLabel } from '@/data/pgStudents'

export type ExportFormat = 'csv' | 'xlsx'

export type PgCredentialExportRow = {
  name: string
  email: string
  loginId: string
  password: string
  department: string
  designation?: string
}

function saveBlob(blob: Blob, filename: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}

function quoteCsvCell(v: string) {
  return `"${String(v).replace(/"/g, '""')}"`
}

export function exportTable(
  filename: string,
  sheetName: string,
  headers: string[],
  rows: string[][],
  format: ExportFormat
) {
  const stamp = new Date().toISOString().slice(0, 10)
  const base = filename.replace(/\.(csv|xlsx)$/i, '')
  const outName = `${base}-${stamp}.${format === 'csv' ? 'csv' : 'xlsx'}`

  if (format === 'csv') {
    const csv = [headers.join(','), ...rows.map((r) => r.map(quoteCsvCell).join(','))].join('\n')
    saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), outName)
    return
  }

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows])
  ws['!cols'] = headers.map((h) => ({ wch: Math.min(32, Math.max(h.length + 2, 12)) }))
  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' })
  saveBlob(new Blob([out], { type: 'application/octet-stream' }), outName)
}

/** Full PG student roster (same columns as UG bulk template + reg no, program, PG year). */
export function exportPgStudentsData(students: Student[], format: ExportFormat): boolean {
  if (!students.length) {
    alert('No PG students to export with the current filter.')
    return false
  }
  const headers = ['Reg. No', 'Program', 'PG Year', ...TEMPLATE_HEADERS]
  const rows = students.map((s) => [
    s.rollNo,
    pgCourseLabel(s),
    pgYearLabel(s),
    ...studentToTemplateValues(s),
  ])
  exportTable('pg-students', 'PG Students', headers, rows, format)
  return true
}

/** Login credentials for PG students. */
export function exportPgStudentCredentials(rows: PgCredentialExportRow[], format: ExportFormat): boolean {
  const withPwd = rows.filter((r) => r.password)
  if (!withPwd.length) {
    alert('No login passwords found. Use “Generate missing logins” first, or add students with auto-password.')
    return false
  }
  const loginUrl = typeof window !== 'undefined' ? `${window.location.origin}/login` : ''
  const headers = ['Reg. No', 'Name', 'Email (Username)', 'Password', 'Department', 'Login URL']
  const data = withPwd.map((r) => [r.loginId, r.name, r.email, r.password, r.department, loginUrl])
  exportTable('pg-students-credentials', 'Credentials', headers, data, format)
  return true
}

/** PG faculty directory export. */
export function exportPgFacultyData(
  faculty: Faculty[],
  passwordsByEmpId: Record<string, string>,
  format: ExportFormat,
  withPasswords: boolean
): boolean {
  if (!faculty.length) {
    alert('No faculty to export with the current filter.')
    return false
  }
  const loginUrl = typeof window !== 'undefined' ? `${window.location.origin}/login` : ''
  const headers = [
    'Employee ID',
    'Name',
    'Department',
    'Designation',
    'Qualification',
    'Experience (yrs)',
    'Mobile',
    'Email',
    'Gender',
    'DOB',
    'Join Date',
    'Status',
    ...(withPasswords ? ['Password', 'Login URL'] : []),
  ]
  const rows = faculty.map((f) => {
    const base = [
      f.empId,
      f.name,
      f.department,
      f.designation,
      f.qualification,
      String(f.experience),
      f.phone,
      f.email,
      f.gender,
      f.dob,
      f.joinDate,
      f.status,
    ]
    if (withPasswords) {
      base.push(passwordsByEmpId[f.empId] || passwordsByEmpId[f.id] || '', loginUrl)
    }
    return base
  })
  exportTable(withPasswords ? 'pg-faculty-credentials-full' : 'pg-faculty', 'PG Faculty', headers, rows, format)
  return true
}

/** Login credentials only (PG faculty). */
export function exportPgFacultyCredentials(rows: PgCredentialExportRow[], format: ExportFormat): boolean {
  const withPwd = rows.filter((r) => r.password)
  if (!withPwd.length) {
    alert('No login passwords found. Use “Generate missing logins” first.')
    return false
  }
  const loginUrl = typeof window !== 'undefined' ? `${window.location.origin}/login` : ''
  const headers = ['Emp ID', 'Name', 'Email', 'Password', 'Department', 'Designation', 'Login URL']
  const data = withPwd.map((r) => [
    r.loginId,
    r.name,
    r.email,
    r.password,
    r.department,
    r.designation ?? '',
    loginUrl,
  ])
  exportTable('pg-faculty-credentials', 'Credentials', headers, data, format)
  return true
}

/** Bulk-upload template (CSV or Excel). */
export function downloadPgBulkTemplate(
  basename: string,
  headers: string[],
  sampleRows: string[][],
  format: ExportFormat
) {
  exportTable(basename, 'Template', headers, sampleRows, format)
}
