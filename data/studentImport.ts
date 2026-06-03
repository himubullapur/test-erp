import type { Admission, Student, YearLevel } from '@/types'

export interface ImportField {
  key: keyof Student | 'ignore'
  header: string
  aliases: string[]
  required?: boolean
}

export const IMPORT_FIELDS: ImportField[] = [
  { key: 'email', header: 'Username', aliases: ['username', 'user name', 'login', 'email', 'email address', 'student email'], required: true },
  { key: 'gender', header: 'Sex', aliases: ['sex', 'gender'] },
  { key: 'courseType', header: 'Course Type', aliases: ['course type', 'course', 'program'] },
  { key: 'year', header: 'Phase', aliases: ['phase', 'mbbs phase', 'phase level', 'year level'] },
  { key: 'batch', header: 'Batch', aliases: ['batch', 'academic year', 'admission batch'] },
  { key: 'name', header: 'Student Name', aliases: ['student name', 'name', 'full name'], required: true },
  { key: 'seatAlloted', header: 'Seat Alloted', aliases: ['seat alloted', 'seat allotted', 'seat'] },
  { key: 'subjectAlloted', header: 'Subject Alloted', aliases: ['subject alloted', 'subject allotted', 'subject', 'department'] },
  { key: 'dob', header: 'Date of Birth', aliases: ['date of birth', 'dob', 'birth date'] },
  { key: 'bloodGroup', header: 'Blood Group', aliases: ['blood group', 'blood', 'bloodgroup'] },
  { key: 'pucRegNo', header: 'PUC Reg No', aliases: ['puc reg no', 'puc registration', 'puc no'] },
  { key: 'motherTongue', header: 'Mother Tongue', aliases: ['mother tongue', 'mothertongue', 'language'] },
  { key: 'religion', header: 'Religion', aliases: ['religion'] },
  { key: 'address', header: 'Present Address', aliases: ['present address', 'current address', 'address'] },
  { key: 'city', header: 'City', aliases: ['city', 'town'] },
  { key: 'state', header: 'State', aliases: ['state', 'present state'] },
  { key: 'pinCode', header: 'Pin Code', aliases: ['pin code', 'postal code', 'zip'] },
  { key: 'phone', header: 'Student Mobile No', aliases: ['student mobile no', 'student mobile', 'mobile', 'phone', 'contact', 'student phone'] },
  { key: 'aadharNumber', header: 'AADHAR NUMBER', aliases: ['aadhar number', 'aadhar', 'aadhar no', 'aadhaar'] },
  { key: 'panCardNo', header: 'Student Pan Card No', aliases: ['student pan card no', 'pan card', 'pan no', 'pan'] },
  { key: 'permanentAddress', header: 'Permanent Address', aliases: ['permanent address'] },
  { key: 'permanentCity', header: 'Permanent City', aliases: ['city 2', 'permanent city'] },
  { key: 'permanentState', header: 'Permanent State', aliases: ['state 2', 'permanent state'] },
  { key: 'permanentPincode', header: 'Pincode', aliases: ['pincode', 'permanent pincode', 'permanent pin code'] },
  { key: 'fatherName', header: 'Father Name', aliases: ['father name', "father's name"] },
  { key: 'fatherMobile', header: 'Father Mobile No', aliases: ['father mobile no', 'father mobile', 'father phone'] },
  { key: 'fatherAadhar', header: 'Father Aadhar No', aliases: ['father aadhar no', 'father aadhar', 'father aadhaar'] },
  { key: 'fatherPanCard', header: 'Father Pan Card No', aliases: ['father pan card no', 'father pan'] },
  { key: 'fatherEmail', header: 'Father Email ID', aliases: ['father email id', 'father email'] },
  { key: 'motherName', header: 'Mother Name', aliases: ['mother name', "mother's name"] },
  { key: 'motherMobile', header: 'Mother Mobile No', aliases: ['mother mobile no', 'mother mobile', 'mother phone'] },
  { key: 'motherEmail', header: 'Mother Email', aliases: ['mother email'] },
  { key: 'studentWhatsapp', header: 'Student WhatsApp No', aliases: ['student whatsapp no', 'student whatsapp'] },
  { key: 'fatherWhatsapp', header: 'Father WhatsApp No', aliases: ['father whatsapp no', 'father whatsapp'] },
  { key: 'motherWhatsapp', header: 'Mother WhatsApp No', aliases: ['mother whatsapp no', 'mother whatsapp'] },
  { key: 'applicationNo', header: 'JJMMC Application No', aliases: ['jjmmc application no', 'application no', 'application number'] },
  { key: 'feesReceiptNo', header: 'JJMMC Fees Paid Receipt No', aliases: ['jjmmc fees paid receipt no', 'fees receipt no', 'receipt no'] },
]

/** Official JJMMC bulk-upload columns (36 fields — same order as college Excel sheet). */
export const TEMPLATE_HEADERS = [
  'Timestamp',
  'Username',
  'Sex',
  'Course Type',
  'Batch',
  'Student Name',
  'Seat Alloted',
  'Subject Alloted',
  'Date of Birth',
  'PUC Reg No',
  'Mother Tongue',
  'Religion',
  'Present Address',
  'City',
  'State',
  'Pin Code',
  'Student Mobile No',
  'AADHAR NUMBER',
  'Student Pan Card No.',
  'Permanent Address',
  'City',
  'State',
  'Pincode',
  'Father Name',
  'Father Mobile No',
  'Father Aadhar No',
  'Father Pan Card No.',
  'Father Email ID',
  'Mother Name',
  'Mother Mobile No',
  'Mother Email',
  'Student WhatsApp No',
  'Father WhatsApp No',
  'Mother WhatsApp No',
  'JJMMC Application No',
  'JJMMC Fees Paid Receipt No.',
]

export const TEMPLATE_SAMPLE: string[][] = [
  [
    '2025-08-01 10:30:00',
    'himanshu.ba@example.com',
    'Male',
    'MBBS',
    '2025-26',
    'Himanshu B A',
    '11',
    'Anatomy',
    '01/01/2005',
    'PUC2023145678',
    'Kannada',
    'Hindu',
    '#12, 5th Main, MG Road',
    'Bangalore',
    'Karnataka',
    '560001',
    '9845012345',
    '1234 5678 9012',
    'ABCDE1234F',
    '#12, 5th Main, MG Road',
    'Bangalore',
    'Karnataka',
    '560001',
    'Rajesh Sharma',
    '9845011111',
    '2345 6789 0123',
    'ABCDE2345G',
    'rajesh@example.com',
    'Priya Sharma',
    '9845022222',
    'priya@example.com',
    '9845012345',
    '9845011111',
    '9845022222',
    'JJMMC2025001',
    'RCPT123456',
  ],
]

/** Field keys in the same order as {@link TEMPLATE_HEADERS}. Use `ignore` for columns not stored on Student. */
export const OFFICIAL_TEMPLATE_KEYS: (keyof Student | 'ignore')[] = [
  'ignore', // Timestamp
  'email', // Username (login / email)
  'gender',
  'courseType',
  'batch',
  'name',
  'seatAlloted',
  'subjectAlloted',
  'dob',
  'pucRegNo',
  'motherTongue',
  'religion',
  'address',
  'city',
  'state',
  'pinCode',
  'phone',
  'aadharNumber',
  'panCardNo',
  'permanentAddress',
  'permanentCity',
  'permanentState',
  'permanentPincode',
  'fatherName',
  'fatherMobile',
  'fatherAadhar',
  'fatherPanCard',
  'fatherEmail',
  'motherName',
  'motherMobile',
  'motherEmail',
  'studentWhatsapp',
  'fatherWhatsapp',
  'motherWhatsapp',
  'applicationNo',
  'feesReceiptNo',
]

const NORMALIZED_TEMPLATE_HEADERS = TEMPLATE_HEADERS.map(normalizeHeader)

export function templateMatchScore(headers: string[]): number {
  if (!headers.length) return 0
  let hits = 0
  headers.forEach((h, i) => {
    const norm = normalizeHeader(h)
    if (!norm) return
    if (NORMALIZED_TEMPLATE_HEADERS[i] === norm) hits += 1
    else if (NORMALIZED_TEMPLATE_HEADERS.includes(norm)) hits += 0.5
  })
  return hits / TEMPLATE_HEADERS.length
}

/** True when the uploaded sheet uses the standard JJMMC 36-column layout. */
export function isOfficialStudentTemplate(headers: string[]): boolean {
  if (headers.length < TEMPLATE_HEADERS.length - 2) return false
  return templateMatchScore(headers) >= 0.85
}

/** Map columns by fixed template position (Timestamp → Username → Sex → …). */
export function mapOfficialTemplate(headers: string[]): Record<number, string> {
  const map: Record<number, string> = {}
  headers.forEach((_, i) => {
    const key = i < OFFICIAL_TEMPLATE_KEYS.length ? OFFICIAL_TEMPLATE_KEYS[i] : 'ignore'
    map[i] = key === 'ignore' ? 'ignore' : (key as string)
  })
  return map
}

/** Scan the first rows to find the header line (some sheets have a title row above). */
export function findTemplateHeaderRow(rows: string[][]): {
  headerRowIndex: number
  headers: string[]
  dataRows: string[][]
} {
  let bestIdx = 0
  let bestScore = 0
  const scan = Math.min(rows.length, 12)
  for (let i = 0; i < scan; i++) {
    const score = templateMatchScore(rows[i] ?? [])
    if (score > bestScore) {
      bestScore = score
      bestIdx = i
    }
  }
  if (bestScore >= 0.5) {
    return {
      headerRowIndex: bestIdx,
      headers: sanitizeHeaderRow(rows[bestIdx] ?? []),
      dataRows: rows.slice(bestIdx + 1),
    }
  }
  return {
    headerRowIndex: 0,
    headers: sanitizeHeaderRow(rows[0] ?? []),
    dataRows: rows.slice(1),
  }
}

export function buildColumnMap(headers: string[]): {
  colMap: Record<number, string>
  isOfficialTemplate: boolean
} {
  if (isOfficialStudentTemplate(headers)) {
    return { colMap: mapOfficialTemplate(headers), isOfficialTemplate: true }
  }
  return { colMap: autoMap(headers), isOfficialTemplate: false }
}

export function parseSpreadsheetRows(cleaned: string[][]): {
  headers: string[]
  rows: string[][]
  colMap: Record<number, string>
  isOfficialTemplate: boolean
  headerRowIndex: number
} {
  if (cleaned.length < 1) throw new Error('Sheet appears empty')
  const { headerRowIndex, headers, dataRows } = findTemplateHeaderRow(cleaned)
  if (dataRows.length < 1) throw new Error('No data rows found below the header row')
  const { colMap, isOfficialTemplate } = buildColumnMap(headers)
  return { headers, rows: dataRows, colMap, isOfficialTemplate, headerRowIndex }
}

/** Remove UTF-8 BOM from exported Excel/Sheets CSV files. */
export function stripCsvBom(text: string): string {
  return text.replace(/^\uFEFF/, '')
}

export function normalizeHeader(h: string) {
  return String(h || '')
    .trim()
    .replace(/^\uFEFF/, '')
    .toLowerCase()
    .replace(/[_\-]+/g, ' ')
    .replace(/\.+$/g, '')
    .replace(/\s+/g, ' ')
}

/** Trim cells and strip BOM from the first header cell. */
export function sanitizeHeaderRow(row: string[]): string[] {
  return row.map((cell, i) => {
    let s = String(cell ?? '').trim()
    if (i === 0) s = s.replace(/^\uFEFF/, '')
    return s
  })
}

/** Pick comma, semicolon, or tab based on the first non-empty line (Excel regional exports). */
export function detectCsvDelimiter(sampleLine: string): ',' | ';' | '\t' {
  const line = stripCsvBom(sampleLine)
  const commas = (line.match(/,/g) || []).length
  const semis = (line.match(/;/g) || []).length
  const tabs = (line.match(/\t/g) || []).length
  if (tabs > 0 && tabs >= commas && tabs >= semis) return '\t'
  if (semis > commas) return ';'
  return ','
}

export function parseDelimitedRows(text: string, delimiter: ',' | ';' | '\t'): string[][] {
  const rows: string[][] = []
  let i = 0
  const src = stripCsvBom(text)
  let cur = ''
  let row: string[] = []
  let inQuotes = false
  while (i < src.length) {
    const c = src[i]
    if (inQuotes) {
      if (c === '"' && src[i + 1] === '"') {
        cur += '"'
        i += 2
        continue
      }
      if (c === '"') {
        inQuotes = false
        i++
        continue
      }
      cur += c
      i++
    } else {
      if (c === '"') {
        inQuotes = true
        i++
        continue
      }
      if (c === delimiter) {
        row.push(cur)
        cur = ''
        i++
        continue
      }
      if (c === '\r') {
        i++
        continue
      }
      if (c === '\n') {
        row.push(cur)
        rows.push(row)
        row = []
        cur = ''
        i++
        continue
      }
      cur += c
      i++
    }
  }
  if (cur.length > 0 || row.length > 0) {
    row.push(cur)
    rows.push(row)
  }
  return rows.filter((r) => r.some((cell) => String(cell).trim() !== ''))
}

export function autoMap(headers: string[]): Record<number, string> {
  const map: Record<number, string> = {}
  let stateCount = 0
  let cityCount = 0
  headers.forEach((h, i) => {
    const norm = normalizeHeader(h)
    if (!norm) {
      map[i] = 'ignore'
      return
    }
    if (norm === 'timestamp') {
      map[i] = 'ignore'
      return
    }
    if (norm === 'username') {
      map[i] = 'email'
      return
    }
    const templateIdx = NORMALIZED_TEMPLATE_HEADERS.indexOf(norm)
    if (templateIdx >= 0 && templateIdx < OFFICIAL_TEMPLATE_KEYS.length) {
      const key = OFFICIAL_TEMPLATE_KEYS[templateIdx]
      map[i] = key === 'ignore' ? 'ignore' : (key as string)
      return
    }
    if (norm === 'state') {
      stateCount += 1
      map[i] = stateCount === 1 ? 'state' : 'permanentState'
      return
    }
    if (norm === 'city' || norm === 'city 2') {
      cityCount += 1
      map[i] = cityCount === 1 ? 'city' : 'permanentCity'
      return
    }
    const hit = IMPORT_FIELDS.find((f) => f.aliases.some((a) => a === norm))
    map[i] = hit ? (hit.key as string) : 'ignore'
  })
  return map
}

export function parseCSV(text: string): string[][] {
  const cleaned = stripCsvBom(text)
  const firstLine = cleaned.split(/\r?\n/).find((l) => l.trim()) ?? ''
  const delimiter = detectCsvDelimiter(firstLine)
  return parseDelimitedRows(cleaned, delimiter)
}

export function parseDateString(val: string): string {
  if (!val) return ''
  const s = String(val).trim()
  const iso = /^\d{4}-\d{2}-\d{2}/
  if (iso.test(s)) return s.slice(0, 10)
  const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/)
  if (dmy) {
    let [, d, m, y] = dmy
    if (y.length === 2) y = (parseInt(y) > 40 ? '19' : '20') + y
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  }
  const dt = new Date(s)
  if (!isNaN(dt.getTime())) return dt.toISOString().slice(0, 10)
  return s
}

export function coerceGender(v: string): Student['gender'] {
  const s = String(v || '').trim().toLowerCase()
  if (['m', 'male', 'boy'].includes(s)) return 'Male'
  if (['f', 'female', 'girl'].includes(s)) return 'Female'
  return 'Other'
}

export function coerceYear(batch: string | undefined, courseType: string | undefined): YearLevel {
  const s = (batch || courseType || '').toLowerCase()
  if (s.includes('intern')) return 'Internship'
  // Phase wording (Arabic or Roman) — check before loose digit matching.
  if (/phase\s*3\s*(?:\(|,|\s)*part\s*2|phase\s*iii\s*(?:\(|,|\s)*part\s*2|phase\s*iv\b|phase\s*4\b/.test(s)) {
    return '4th Year'
  }
  if (/phase\s*3\s*(?:\(|,|\s)*part\s*1|phase\s*iii\s*(?:\(|,|\s)*part\s*1/.test(s)) {
    return '3rd Year'
  }
  if (/\bphase\s*3\b/.test(s) && !/part\s*2/.test(s)) return '3rd Year'
  if (/\bphase\s*2\b|phase\s*ii\b/.test(s)) return '2nd Year'
  if (/\bphase\s*1\b|phase\s*i\b/.test(s)) return '1st Year'
  // `Final Year` is an alias of `4th Year` (Phase 3 Part 2 — clinicals).
  if (s.includes('final')) return '4th Year'
  if (s.includes('4')) return '4th Year'
  if (s.includes('3')) return '3rd Year'
  if (s.includes('2')) return '2nd Year'
  return '1st Year'
}

export function resolveStudentYear(
  data: Partial<Student>,
  defaultYear: YearLevel = '1st Year'
): YearLevel {
  if (data.year) return data.year
  if (data.batch) return coerceYear(data.batch, data.courseType)
  return defaultYear
}

/** Resolve phase for bulk import — uses selected phase when file has no Phase column. */
export function resolveStudentYearForImport(
  data: Partial<Student>,
  selectedPhase: YearLevel,
  phaseColumnMapped: boolean
): YearLevel {
  if (data.year) return data.year
  if (phaseColumnMapped && data.batch) return coerceYear(data.batch, data.courseType)
  return selectedPhase
}

export function importHasPhaseColumn(colMap: Record<number, string>): boolean {
  return Object.values(colMap).includes('year')
}

export interface MappedRow {
  data: Partial<Student>
  errors: string[]
  raw: Record<string, string>
}

export function mapRow(
  headers: string[],
  colMap: Record<number, string>,
  row: string[]
): MappedRow {
  const raw: Record<string, string> = {}
  const data: Partial<Student> = {}
  const errors: string[] = []

  headers.forEach((h, i) => {
    const val = String(row[i] ?? '').trim()
    raw[h || `col${i}`] = val
    const key = colMap[i]
    if (!key || key === 'ignore') return
    if (val === '') return

    switch (key) {
      case 'gender':
        data.gender = coerceGender(val)
        break
      case 'dob':
        data.dob = parseDateString(val)
        break
      case 'year':
        data.year = coerceYear(val, data.courseType)
        break
      default:
        ;(data as any)[key] = val
    }
  })

  if (!data.name) errors.push('Missing Student Name')
  if (!data.email) errors.push('Missing Username')

  return { data, errors, raw }
}

export function findStudentForAdmission(admission: Admission, students: Student[]): Student | undefined {
  return students.find(
    (s) =>
      (admission.applicationNo && s.applicationNo === admission.applicationNo) ||
      s.email.trim().toLowerCase() === admission.email.trim().toLowerCase()
  )
}

/** Export row for an admission — uses linked student record when available. */
export function exportValuesForAdmission(admission: Admission, students: Student[]): string[] {
  const linked = findStudentForAdmission(admission, students)
  if (linked) return studentToTemplateValues(linked)
  return studentToTemplateValues({
    id: '',
    rollNo: '',
    name: admission.name,
    email: admission.email,
    phone: admission.phone,
    year: '1st Year',
    department: '',
    admissionDate: admission.appliedOn,
    dob: '',
    gender: 'Other',
    bloodGroup: '',
    address: '',
    parentName: '',
    parentPhone: admission.phone,
    status: 'Active',
    feesDue: 0,
    feesPaid: 0,
    documentsVerified: false,
    courseType: 'MBBS',
    applicationNo: admission.applicationNo,
  })
}

/** Map a student record to the official 36-column template (same order as TEMPLATE_HEADERS). */
export function studentToTemplateValues(s: Student, _phaseLabel?: string): string[] {
  return [
    s.admissionDate || '',
    s.email,
    s.gender,
    s.courseType || 'MBBS',
    s.batch || '',
    s.name,
    s.seatAlloted || '',
    s.subjectAlloted || s.department,
    s.dob,
    s.pucRegNo || '',
    s.motherTongue || '',
    s.religion || '',
    s.address,
    s.city || '',
    s.state || '',
    s.pinCode || '',
    s.phone,
    s.aadharNumber || '',
    s.panCardNo || '',
    s.permanentAddress || '',
    s.permanentCity || '',
    s.permanentState || '',
    s.permanentPincode || '',
    s.fatherName || s.parentName || '',
    s.fatherMobile || s.parentPhone || '',
    s.fatherAadhar || '',
    s.fatherPanCard || '',
    s.fatherEmail || '',
    s.motherName || '',
    s.motherMobile || '',
    s.motherEmail || '',
    s.studentWhatsapp || '',
    s.fatherWhatsapp || '',
    s.motherWhatsapp || '',
    s.applicationNo || '',
    s.feesReceiptNo || '',
  ]
}
