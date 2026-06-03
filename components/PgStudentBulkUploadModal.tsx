import { useRef, useState } from 'react'
import * as XLSX from 'xlsx'
import Modal from '@/components/Modal'
import { setData } from '@/data/store'
import { generatePassword } from '@/data/password'
import {
  PG_PROGRAMS,
  PG_YEAR_OPTIONS,
  buildPgStudentRecord,
  createPgStudentUser,
  parseCsvMatrix,
  type CreatedPgCredential,
} from '@/data/pgUserManagement'
import type { Student } from '@/types'
import { downloadPgBulkTemplate, exportPgStudentCredentials } from '@/data/pgExport'
import { Download, KeyRound, UploadCloud } from 'lucide-react'

const TEMPLATE_HEADERS = ['name', 'email', 'phone', 'department', 'courseType', 'pgYear', 'batch']
const SAMPLE = [
  ['Dr. Priya Menon', 'priya.menon@jjmmc.edu.in', '+91 9845012345', 'General Medicine', 'MD', 'PG Year 1', 'PG MD 2025'],
  ['Dr. Arjun Nair', '', '+91 9845098765', 'General Surgery', 'MS', 'PG Year 2', 'PG MS 2024'],
]

type Step = 'upload' | 'preview' | 'done'

export default function PgStudentBulkUploadModal({
  open,
  onClose,
  departments,
}: {
  open: boolean
  onClose: () => void
  departments: string[]
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState<Step>('upload')
  const [rows, setRows] = useState<string[][]>([])
  const [credentials, setCredentials] = useState<CreatedPgCredential[]>([])
  const [skipped, setSkipped] = useState(0)

  function reset() {
    setStep('upload')
    setRows([])
    setCredentials([])
    setSkipped(0)
    if (fileRef.current) fileRef.current.value = ''
  }

  function downloadTemplate(format: 'csv' | 'xlsx') {
    downloadPgBulkTemplate('pg-students-template', TEMPLATE_HEADERS, SAMPLE, format)
  }

  function downloadImportedCredentials(format: 'csv' | 'xlsx') {
    exportPgStudentCredentials(
      credentials.map((c) => ({
        name: c.name,
        email: c.email,
        loginId: c.loginId,
        password: c.password,
        department: c.department,
      })),
      format
    )
  }

  async function handleFile(file: File) {
    const ext = file.name.split('.').pop()?.toLowerCase()
    let matrix: string[][] = []
    if (ext === 'csv' || ext === 'txt') {
      matrix = parseCsvMatrix(await file.text())
    } else if (ext === 'xlsx' || ext === 'xls') {
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' })
      const sheet = wb.Sheets[wb.SheetNames[0]!]!
      matrix = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1, defval: '' }).map((r) =>
        r.map((v) => String(v ?? ''))
      )
    } else {
      alert('Upload .csv or .xlsx')
      return
    }
    if (matrix.length < 2) {
      alert('File has no data rows')
      return
    }
    setRows(matrix)
    setStep('preview')
  }

  function parseRows(): { valid: Record<string, string>[]; invalid: number } {
    const headers = matrixHeaders(rows[0] ?? [])
    const valid: Record<string, string>[] = []
    let invalid = 0
    for (const row of rows.slice(1)) {
      if (!row.some((c) => c.trim())) continue
      const obj: Record<string, string> = {}
      headers.forEach((h, i) => {
        obj[h] = (row[i] ?? '').trim()
      })
      if (!obj.name) {
        invalid++
        continue
      }
      obj.department = obj.department || departments[0] || 'General Medicine'
      obj.courseType = obj.coursetype || obj.courseType || 'MD'
      obj.pgYear = obj.pgyear || obj.pgYear || 'PG Year 1'
      valid.push(obj)
    }
    return { valid, invalid }
  }

  function matrixHeaders(headerRow: string[]): string[] {
    return headerRow.map((h) => h.trim().toLowerCase().replace(/\s+/g, ''))
  }

  function doImport() {
    const { valid, invalid } = parseRows()
    const creds: CreatedPgCredential[] = []
    setData((d) => {
      for (const row of valid) {
        const password = generatePassword()
        const { student, email } = buildPgStudentRecord(d.students, {
          name: row.name!,
          email: row.email,
          phone: row.phone,
          department: row.department!,
          courseType: row.courseType!.toUpperCase(),
          pgYear: row.pgYear!,
          batch: row.batch,
        })
        if (d.students.some((s) => s.email.toLowerCase() === email.toLowerCase())) continue
        d.students.push(student)
        const user = createPgStudentUser(student, password, d.users)
        if (d.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) continue
        d.users.push(user)
        creds.push({
          name: student.name,
          email,
          loginId: student.rollNo,
          password,
          department: student.department,
          role: 'student',
        })
      }
    })
    setCredentials(creds)
    setSkipped(invalid)
    setStep('done')
  }

  const preview = step === 'preview' ? parseRows() : { valid: [], invalid: 0 }

  return (
    <Modal
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      title="Bulk Upload PG Students"
      size="lg"
    >
      {step === 'upload' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Upload CSV/Excel with columns: <b>name</b>, email, phone, department, courseType (MD/MS/DM/MCh), pgYear, batch.
            A unique password is auto-generated for each row.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={() => downloadTemplate('csv')}>
              <Download className="w-4 h-4" /> Template (CSV)
            </button>
            <button type="button" className="btn-secondary" onClick={() => downloadTemplate('xlsx')}>
              <Download className="w-4 h-4" /> Template (Excel)
            </button>
          </div>
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-8 cursor-pointer hover:border-indigo-400">
            <UploadCloud className="w-10 h-10 text-slate-400 mb-2" />
            <span className="text-sm font-medium">Choose CSV or Excel file</span>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void handleFile(f)
              }}
            />
          </label>
        </div>
      )}

      {step === 'preview' && (
        <div className="space-y-4">
          <p className="text-sm">
            Ready to import <b>{preview.valid.length}</b> student(s)
            {preview.invalid > 0 && ` · ${preview.invalid} row(s) skipped (missing name)`}
          </p>
          <div className="max-h-48 overflow-auto text-xs border rounded-lg">
            <table className="w-full">
              <thead className="bg-slate-50 sticky top-0">
                <tr>
                  <th className="p-2 text-left">Name</th>
                  <th className="p-2 text-left">Department</th>
                  <th className="p-2 text-left">Course</th>
                </tr>
              </thead>
              <tbody>
                {preview.valid.slice(0, 20).map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="p-2">{r.name}</td>
                    <td className="p-2">{r.department}</td>
                    <td className="p-2">{r.courseType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setStep('upload')}>
              Back
            </button>
            <button type="button" className="btn-primary" onClick={doImport}>
              <KeyRound className="w-4 h-4" /> Import & generate passwords
            </button>
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="space-y-4">
          <p className="text-sm text-emerald-700 font-medium">
            Imported {credentials.length} PG student(s) with login accounts.
            {skipped > 0 && ` ${skipped} row(s) skipped.`}
          </p>
          <div className="max-h-56 overflow-auto text-xs border rounded-lg">
            <table className="w-full">
              <thead className="bg-slate-50 sticky top-0">
                <tr>
                  <th className="p-2 text-left">Name</th>
                  <th className="p-2 text-left">Email</th>
                  <th className="p-2 text-left">Password</th>
                </tr>
              </thead>
              <tbody>
                {credentials.map((c) => (
                  <tr key={c.email} className="border-t">
                    <td className="p-2">{c.name}</td>
                    <td className="p-2 font-mono">{c.email}</td>
                    <td className="p-2 font-mono">{c.password}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={() => downloadImportedCredentials('csv')}>
              <Download className="w-4 h-4" /> Credentials (CSV)
            </button>
            <button type="button" className="btn-secondary" onClick={() => downloadImportedCredentials('xlsx')}>
              <Download className="w-4 h-4" /> Credentials (Excel)
            </button>
            <button
              type="button"
              className="btn-primary flex-1 min-w-[8rem]"
              onClick={() => {
                reset()
                onClose()
              }}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
