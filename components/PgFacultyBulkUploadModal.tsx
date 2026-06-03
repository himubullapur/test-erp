import { useRef, useState } from 'react'
import * as XLSX from 'xlsx'
import Modal from '@/components/Modal'
import { setData } from '@/data/store'
import { generatePassword } from '@/data/password'
import {
  buildPgFacultyRecord,
  createPgFacultyUser,
  parseCsvMatrix,
  type CreatedPgCredential,
} from '@/data/pgUserManagement'
import { downloadPgBulkTemplate, exportPgFacultyCredentials } from '@/data/pgExport'
import { Download, KeyRound, UploadCloud } from 'lucide-react'

const TEMPLATE_HEADERS = ['name', 'email', 'phone', 'department', 'designation', 'qualification']
const SAMPLE = [
  ['Dr. Kavitha Rao', 'kavitha.rao@jjmmc.edu.in', '+91 9845011122', 'General Medicine', 'Professor', 'MD'],
  ['Dr. Suresh Kumar', '', '+91 9845033344', 'General Surgery', 'Associate Professor', 'MS'],
]

type Step = 'upload' | 'preview' | 'done'

export default function PgFacultyBulkUploadModal({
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
    downloadPgBulkTemplate('pg-faculty-template', TEMPLATE_HEADERS, SAMPLE, format)
  }

  function downloadImportedCredentials(format: 'csv' | 'xlsx') {
    exportPgFacultyCredentials(
      credentials.map((c) => ({
        name: c.name,
        email: c.email,
        loginId: c.loginId,
        password: c.password,
        department: c.department,
        designation: c.role,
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

  function matrixHeaders(headerRow: string[]): string[] {
    return headerRow.map((h) => h.trim().toLowerCase().replace(/\s+/g, ''))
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
      obj.designation = obj.designation || 'Assistant Professor'
      valid.push(obj)
    }
    return { valid, invalid }
  }

  function doImport() {
    const { valid, invalid } = parseRows()
    const creds: CreatedPgCredential[] = []
    setData((d) => {
      for (const row of valid) {
        const password = generatePassword()
        const { faculty: fac, email, empId } = buildPgFacultyRecord(d.faculty, {
          name: row.name!,
          email: row.email,
          phone: row.phone,
          department: row.department!,
          designation: row.designation!,
          qualification: row.qualification,
        })
        if (d.faculty.some((f) => f.email.toLowerCase() === email.toLowerCase())) continue
        if (d.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) continue
        d.faculty.push(fac)
        d.users.push(createPgFacultyUser(fac, password, d.users))
        creds.push({
          name: fac.name,
          email,
          loginId: empId,
          password,
          department: fac.department,
          role: 'faculty',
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
      title="Bulk Upload PG Faculty"
      size="lg"
    >
      {step === 'upload' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Upload CSV/Excel with columns: <b>name</b>, email, phone, department, designation, qualification.
            A unique password is auto-generated for each faculty member.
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
            Ready to import <b>{preview.valid.length}</b> faculty member(s)
            {preview.invalid > 0 && ` · ${preview.invalid} row(s) skipped`}
          </p>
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
          <p className="text-sm text-emerald-700 font-medium">Imported {credentials.length} faculty with login accounts.</p>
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
