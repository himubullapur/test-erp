import { useEffect, useMemo, useRef, useState } from 'react'
import * as XLSX from 'xlsx'
import Modal from '@/components/Modal'
import { useDataMutation } from '@/hooks/useAppData'
import {
  ATTENDANCE_IMPORT_FIELDS,
  ATTENDANCE_TEMPLATE_HEADERS,
  ATTENDANCE_TEMPLATE_SAMPLE,
  buildAttendanceColumnMap,
  mapAttendanceRow,
  type AttendanceImportDefaults,
  type AttendanceImportFieldKey,
  type AttendanceImportRow,
} from '@/data/attendanceImport'
import { allowedAttendanceStatusesForRole } from '@/data/attendance'
import { findAttendanceHeaderRow } from '@/data/attendanceImport'
import { parseCSV } from '@/data/studentImport'
import type { AttendanceRecord, Role, Student } from '@/types'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileUp,
  RefreshCcw,
  UploadCloud,
  X,
} from 'lucide-react'

type Step = 'upload' | 'map' | 'preview' | 'done'

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export default function AttendanceBulkUploadModal({
  open,
  onClose,
  students,
  markedBy,
  defaults,
  userRole,
}: {
  open: boolean
  onClose: () => void
  students: Student[]
  markedBy: string
  defaults: AttendanceImportDefaults
  userRole?: Role
}) {
  const mutate = useDataMutation()
  const fileRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState<Step>('upload')
  const [fileName, setFileName] = useState('')
  const [rows, setRows] = useState<string[][]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [colMap, setColMap] = useState<Record<number, AttendanceImportFieldKey>>({})
  const [isOfficialTemplate, setIsOfficialTemplate] = useState(false)
  const [importDefaults, setImportDefaults] = useState<AttendanceImportDefaults>(defaults)
  const [imported, setImported] = useState(0)
  const [skipped, setSkipped] = useState(0)

  const allowedStatuses = useMemo(() => allowedAttendanceStatusesForRole(userRole), [userRole])

  const mapped: AttendanceImportRow[] = useMemo(() => {
    if (!rows.length) return []
    return rows.map((r) =>
      mapAttendanceRow(headers, colMap, r, importDefaults, students, allowedStatuses)
    )
  }, [rows, headers, colMap, importDefaults, students, allowedStatuses])

  const validCount = mapped.filter((m) => m.errors.length === 0).length
  const invalidCount = mapped.length - validCount

  useEffect(() => {
    if (open) setImportDefaults(defaults)
  }, [open, defaults.date, defaults.subject, defaults.sessionTime])

  function reset() {
    setStep('upload')
    setFileName('')
    setRows([])
    setHeaders([])
    setColMap({})
    setIsOfficialTemplate(false)
    setImportDefaults(defaults)
    setImported(0)
    setSkipped(0)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleFile(file: File) {
    setFileName(file.name)
    const ext = file.name.split('.').pop()?.toLowerCase()
    try {
      if (ext === 'csv' || ext === 'txt') {
        const text = await file.text()
        const parsed = parseCSV(text)
        if (parsed.length < 2) throw new Error('CSV appears empty or has no data rows')
        const { headers: hdrs, dataRows } = findAttendanceHeaderRow(parsed)
        if (dataRows.length < 1) throw new Error('No data rows found below the header row')
        const { colMap: mapping, isOfficialTemplate: official } = buildAttendanceColumnMap(hdrs)
        setHeaders(hdrs)
        setRows(dataRows)
        setColMap(mapping)
        setIsOfficialTemplate(official)
        setStep(official ? 'preview' : 'map')
      } else if (ext === 'xlsx' || ext === 'xls') {
        const buf = await file.arrayBuffer()
        const wb = XLSX.read(buf, { type: 'array', cellDates: true })
        const sheet = wb.Sheets[wb.SheetNames[0]]
        const arr = XLSX.utils.sheet_to_json<string[]>(sheet, {
          header: 1,
          defval: '',
          raw: false,
        })
        const cleaned = arr
          .map((r) => r.map((v) => (v == null ? '' : String(v))))
          .filter((r) => r.some((c) => String(c).trim() !== ''))
        if (cleaned.length < 2) throw new Error('Sheet appears empty or has no data rows')
        const { headers: hdrs, dataRows } = findAttendanceHeaderRow(cleaned)
        if (dataRows.length < 1) throw new Error('No data rows found below the header row')
        const { colMap: mapping, isOfficialTemplate: official } = buildAttendanceColumnMap(hdrs)
        setHeaders(hdrs)
        setRows(dataRows)
        setColMap(mapping)
        setIsOfficialTemplate(official)
        setStep(official ? 'preview' : 'map')
      } else {
        throw new Error('Unsupported file type. Please upload .csv, .xlsx, or .xls')
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to read file'
      alert(msg)
    }
  }

  function downloadTemplate(format: 'csv' | 'xlsx') {
    if (format === 'csv') {
      const csv = [
        ATTENDANCE_TEMPLATE_HEADERS.join(','),
        ...ATTENDANCE_TEMPLATE_SAMPLE.map((r) =>
          r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')
        ),
      ].join('\n')
      saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'jjmmc-attendance-template.csv')
    } else {
      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.aoa_to_sheet([ATTENDANCE_TEMPLATE_HEADERS, ...ATTENDANCE_TEMPLATE_SAMPLE])
      ws['!cols'] = ATTENDANCE_TEMPLATE_HEADERS.map(() => ({ wch: 18 }))
      XLSX.utils.book_append_sheet(wb, ws, 'Attendance')
      const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' })
      saveBlob(new Blob([out], { type: 'application/octet-stream' }), 'jjmmc-attendance-template.xlsx')
    }
  }

  function doImport() {
    const valid = mapped.filter((m) => m.errors.length === 0 && m.studentId)
    const invalid = mapped.length - valid.length

    mutate((d) => {
      const att = [...d.attendance]
      for (const m of valid) {
        const studentId = m.studentId!
        const sessionTime = (m.sessionTime || '').trim()
        const existing = att.findIndex(
          (a) =>
            a.studentId === studentId &&
            a.date === m.date &&
            a.subject === m.subject &&
            (a.sessionTime || '').trim() === sessionTime
        )
        const record: AttendanceRecord = {
          id: existing >= 0 ? att[existing]!.id : `ATT${Date.now()}-${studentId}-${Math.random().toString(36).slice(2, 6)}`,
          studentId,
          studentName: m.studentName || m.name,
          date: m.date,
          sessionTime: sessionTime || undefined,
          subject: m.subject,
          status: m.status,
          markedBy,
          markedVia: 'Manual',
        }
        if (existing >= 0) att[existing] = record
        else att.unshift(record)
      }
      d.attendance = att
    })

    setImported(valid.length)
    setSkipped(invalid)
    setStep('done')
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      title="Bulk Upload Attendance"
      size="xl"
      footer={
        step === 'upload' ? (
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
        ) : step === 'map' ? (
          <>
            <button type="button" className="btn-secondary" onClick={reset}>
              <RefreshCcw className="w-4 h-4" /> Start Over
            </button>
            <button type="button" className="btn-primary" onClick={() => setStep('preview')} disabled={!mapped.length}>
              Preview ({mapped.length} rows)
            </button>
          </>
        ) : step === 'preview' ? (
          <>
            {!isOfficialTemplate && (
              <button type="button" className="btn-secondary" onClick={() => setStep('map')}>
                Back
              </button>
            )}
            {isOfficialTemplate && (
              <button type="button" className="btn-secondary" onClick={reset}>
                <RefreshCcw className="w-4 h-4" /> Start Over
              </button>
            )}
            <button type="button" className="btn-primary" onClick={doImport} disabled={validCount === 0}>
              <UploadCloud className="w-4 h-4" /> Import {validCount} records
            </button>
          </>
        ) : (
          <button type="button" className="btn-primary" onClick={() => { reset(); onClose() }}>
            Done
          </button>
        )
      }
    >
      {step === 'upload' && (
        <UploadStep
          fileRef={fileRef}
          onSelect={handleFile}
          onTemplate={downloadTemplate}
          defaults={importDefaults}
          setDefaults={setImportDefaults}
          allowedStatuses={allowedStatuses}
        />
      )}

      {step === 'map' && !isOfficialTemplate && (
        <MapStep
          headers={headers}
          colMap={colMap}
          setColMap={setColMap}
          fileName={fileName}
          rowCount={rows.length}
          sampleRow={rows[0] ?? []}
          defaults={importDefaults}
          setDefaults={setImportDefaults}
        />
      )}

      {step === 'preview' && (
        <>
          {isOfficialTemplate && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <strong>Attendance template detected.</strong> Columns matched automatically.
              </div>
            </div>
          )}
          <PreviewStep mapped={mapped} validCount={validCount} invalidCount={invalidCount} />
        </>
      )}

      {step === 'done' && <DoneStep imported={imported} skipped={skipped} />}
    </Modal>
  )
}

function UploadStep({
  fileRef,
  onSelect,
  onTemplate,
  defaults,
  setDefaults,
  allowedStatuses,
}: {
  fileRef: React.RefObject<HTMLInputElement>
  onSelect: (f: File) => void
  onTemplate: (fmt: 'csv' | 'xlsx') => void
  defaults: AttendanceImportDefaults
  setDefaults: (d: AttendanceImportDefaults) => void
  allowedStatuses: string[]
}) {
  const [dragging, setDragging] = useState(false)
  return (
    <div>
      <div className="mb-4 p-4 rounded-xl border border-brand-200 bg-brand-50/60">
        <div className="text-sm font-semibold text-brand-900 mb-3">Defaults for rows without Date / Subject / Session</div>
        <div className="flex flex-wrap gap-3">
          <label className="text-sm">
            <span className="label">Date</span>
            <input
              type="date"
              className="input !py-1.5 !w-auto"
              value={defaults.date}
              onChange={(e) => setDefaults({ ...defaults, date: e.target.value })}
            />
          </label>
          <label className="text-sm flex-1 min-w-[140px]">
            <span className="label">Subject</span>
            <input
              className="input !py-1.5"
              value={defaults.subject}
              onChange={(e) => setDefaults({ ...defaults, subject: e.target.value })}
            />
          </label>
          <label className="text-sm flex-1 min-w-[140px]">
            <span className="label">Session time</span>
            <input
              className="input !py-1.5"
              placeholder="08:30–09:30"
              value={defaults.sessionTime}
              onChange={(e) => setDefaults({ ...defaults, sessionTime: e.target.value })}
            />
          </label>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            const f = e.dataTransfer.files?.[0]
            if (f) onSelect(f)
          }}
          className={`border-2 border-dashed rounded-xl p-8 text-center transition ${
            dragging ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <FileUp className="w-8 h-8 mx-auto text-brand-700 mb-3" />
          <div className="font-semibold text-slate-800">Drop Excel or CSV here</div>
          <button type="button" className="btn-primary mt-4" onClick={() => fileRef.current?.click()}>
            <UploadCloud className="w-4 h-4" /> Select File
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls,.txt"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) onSelect(f)
            }}
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <FileSpreadsheet className="w-4 h-4 text-brand-700" /> Template
          </div>
          <p className="text-xs text-slate-500 mt-1 mb-3">
            Columns: Roll No, Student Name, Date, Subject, Session Time, Status. Status can be{' '}
            {allowedStatuses.length === 2
              ? 'Present or Absent (or P/A).'
              : 'Present, Absent, Late, Leave (or P/A/L/V).'}
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => onTemplate('xlsx')}>
              <Download className="w-4 h-4" /> Excel
            </button>
            <button type="button" className="btn-secondary flex-1" onClick={() => onTemplate('csv')}>
              <Download className="w-4 h-4" /> CSV
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-brand-50 border border-brand-200 rounded-lg text-xs text-brand-900 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
        <div>
          Tip: export the current session from Mark Attendance, fill in the Status column, and re-upload.
        </div>
      </div>
    </div>
  )
}

function MapStep({
  headers,
  colMap,
  setColMap,
  fileName,
  rowCount,
  sampleRow,
  defaults,
  setDefaults,
}: {
  headers: string[]
  colMap: Record<number, AttendanceImportFieldKey>
  setColMap: (m: Record<number, AttendanceImportFieldKey>) => void
  fileName: string
  rowCount: number
  sampleRow: string[]
  defaults: AttendanceImportDefaults
  setDefaults: (d: AttendanceImportDefaults) => void
}) {
  return (
    <div>
      <div className="text-sm font-semibold mb-1">{fileName}</div>
      <div className="text-xs text-slate-500 mb-4">{rowCount} rows</div>
      <div className="flex flex-wrap gap-3 mb-4">
        <label className="text-sm">
          <span className="label">Default date</span>
          <input type="date" className="input !py-1.5" value={defaults.date} onChange={(e) => setDefaults({ ...defaults, date: e.target.value })} />
        </label>
        <label className="text-sm">
          <span className="label">Default subject</span>
          <input className="input !py-1.5" value={defaults.subject} onChange={(e) => setDefaults({ ...defaults, subject: e.target.value })} />
        </label>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto max-h-[45vh]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 sticky top-0">
              <tr>
                <th className="px-3 py-2 text-left text-[11px] uppercase text-slate-500">Column</th>
                <th className="px-3 py-2 text-left text-[11px] uppercase text-slate-500">Sample</th>
                <th className="px-3 py-2 text-left text-[11px] uppercase text-slate-500">Maps to</th>
              </tr>
            </thead>
            <tbody>
              {headers.map((h, i) => (
                <tr key={i} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-medium">{h || '(empty)'}</td>
                  <td className="px-3 py-2 text-xs text-slate-500">{sampleRow[i] || '—'}</td>
                  <td className="px-3 py-2">
                    <select
                      className="input !py-1 !text-sm"
                      value={colMap[i] || 'ignore'}
                      onChange={(e) => setColMap({ ...colMap, [i]: e.target.value as AttendanceImportFieldKey })}
                    >
                      <option value="ignore">— Ignore —</option>
                      {ATTENDANCE_IMPORT_FIELDS.map((f) => (
                        <option key={f.key} value={f.key}>
                          {f.header}
                          {f.required ? ' *' : ''}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function PreviewStep({
  mapped,
  validCount,
  invalidCount,
}: {
  mapped: AttendanceImportRow[]
  validCount: number
  invalidCount: number
}) {
  return (
    <div>
      <div className="grid sm:grid-cols-3 gap-3 mb-4">
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
          <div className="text-xs text-slate-500">Total rows</div>
          <div className="text-2xl font-bold">{mapped.length}</div>
        </div>
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
          <div className="text-xs text-emerald-700">Ready</div>
          <div className="text-2xl font-bold text-emerald-700">{validCount}</div>
        </div>
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200">
          <div className="text-xs text-rose-700">Skipped</div>
          <div className="text-2xl font-bold text-rose-700">{invalidCount}</div>
        </div>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto max-h-[45vh]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 sticky top-0">
              <tr>
                <th className="px-3 py-2 text-left text-[11px] uppercase text-slate-500">Roll</th>
                <th className="px-3 py-2 text-left text-[11px] uppercase text-slate-500">Name</th>
                <th className="px-3 py-2 text-left text-[11px] uppercase text-slate-500">Date</th>
                <th className="px-3 py-2 text-left text-[11px] uppercase text-slate-500">Subject</th>
                <th className="px-3 py-2 text-left text-[11px] uppercase text-slate-500">Status</th>
                <th className="px-3 py-2 text-left text-[11px] uppercase text-slate-500">Result</th>
              </tr>
            </thead>
            <tbody>
              {mapped.slice(0, 200).map((m, i) => (
                <tr key={i} className={`border-t border-slate-100 ${m.errors.length ? 'bg-rose-50/40' : ''}`}>
                  <td className="px-3 py-2 text-xs">{m.rollNo || '—'}</td>
                  <td className="px-3 py-2">{m.studentName || m.name || '—'}</td>
                  <td className="px-3 py-2 text-xs">{m.date}</td>
                  <td className="px-3 py-2 text-xs">{m.subject}</td>
                  <td className="px-3 py-2 text-xs">{m.status}</td>
                  <td className="px-3 py-2">
                    {m.errors.length ? (
                      <span className="text-rose-600 text-xs inline-flex items-center gap-1">
                        <X className="w-3 h-3" /> {m.errors.join(', ')}
                      </span>
                    ) : (
                      <span className="text-emerald-600 text-xs inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> OK
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function DoneStep({ imported, skipped }: { imported: number; skipped: number }) {
  return (
    <div className="text-center py-8">
      <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
      <h3 className="text-lg font-bold">Import complete</h3>
      <p className="text-sm text-slate-500 mt-1">
        Imported <b className="text-emerald-600">{imported}</b> attendance record{imported !== 1 ? 's' : ''}.
        {skipped > 0 && <> Skipped <b className="text-rose-600">{skipped}</b> row{skipped !== 1 ? 's' : ''}.</>}
      </p>
    </div>
  )
}
