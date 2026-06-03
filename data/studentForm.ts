import type { Student, YearLevel } from '@/types'
import { resolveStudentYear } from './studentImport'

/** All editable student fields used in add/edit forms and bulk import mapping. */
export interface StudentFormFields {
  rollNo: string
  status: Student['status']
  name: string
  email: string
  phone: string
  gender: Student['gender']
  year: YearLevel
  department: string
  courseType: string
  batch: string
  academicUnitId: string
  practicalBatchId: string
  seatAlloted: string
  subjectAlloted: string
  dob: string
  bloodGroup: string
  pucRegNo: string
  motherTongue: string
  religion: string
  address: string
  city: string
  pinCode: string
  aadharNumber: string
  panCardNo: string
  permanentAddress: string
  permanentCity: string
  state: string
  permanentPincode: string
  permanentState: string
  fatherName: string
  fatherMobile: string
  fatherAadhar: string
  fatherPanCard: string
  fatherEmail: string
  motherName: string
  motherMobile: string
  motherEmail: string
  studentWhatsapp: string
  fatherWhatsapp: string
  motherWhatsapp: string
  applicationNo: string
  feesReceiptNo: string
}

export function emptyStudentFormFields(): StudentFormFields {
  return {
    rollNo: '',
    status: 'Active',
    name: '',
    email: '',
    phone: '',
    gender: 'Male',
    year: '1st Year',
    department: 'Anatomy',
    courseType: 'MBBS',
    batch: '2025-26',
    academicUnitId: '',
    practicalBatchId: '',
    seatAlloted: '',
    subjectAlloted: '',
    dob: '',
    bloodGroup: '',
    pucRegNo: '',
    motherTongue: '',
    religion: '',
    address: '',
    city: '',
    pinCode: '',
    aadharNumber: '',
    panCardNo: '',
    permanentAddress: '',
    permanentCity: '',
    state: '',
    permanentPincode: '',
    permanentState: '',
    fatherName: '',
    fatherMobile: '',
    fatherAadhar: '',
    fatherPanCard: '',
    fatherEmail: '',
    motherName: '',
    motherMobile: '',
    motherEmail: '',
    studentWhatsapp: '',
    fatherWhatsapp: '',
    motherWhatsapp: '',
    applicationNo: '',
    feesReceiptNo: '',
  }
}

export function studentToFormFields(s: Student): StudentFormFields {
  return {
    rollNo: s.rollNo,
    status: s.status,
    name: s.name,
    email: s.email,
    phone: s.phone,
    gender: s.gender,
    year: s.year,
    department: s.department,
    courseType: s.courseType || 'MBBS',
    batch: s.batch || '2025-26',
    academicUnitId: s.academicUnitId || '',
    practicalBatchId: s.practicalBatchIds?.[0] || '',
    seatAlloted: s.seatAlloted || '',
    subjectAlloted: s.subjectAlloted || '',
    dob: s.dob,
    bloodGroup: s.bloodGroup,
    pucRegNo: s.pucRegNo || '',
    motherTongue: s.motherTongue || '',
    religion: s.religion || '',
    address: s.address,
    city: s.city || '',
    pinCode: s.pinCode || '',
    aadharNumber: s.aadharNumber || '',
    panCardNo: s.panCardNo || '',
    permanentAddress: s.permanentAddress || '',
    permanentCity: s.permanentCity || '',
    state: s.state || '',
    permanentPincode: s.permanentPincode || '',
    permanentState: s.permanentState || '',
    fatherName: s.fatherName || s.parentName || '',
    fatherMobile: s.fatherMobile || s.parentPhone || '',
    fatherAadhar: s.fatherAadhar || '',
    fatherPanCard: s.fatherPanCard || '',
    fatherEmail: s.fatherEmail || '',
    motherName: s.motherName || '',
    motherMobile: s.motherMobile || '',
    motherEmail: s.motherEmail || '',
    studentWhatsapp: s.studentWhatsapp || '',
    fatherWhatsapp: s.fatherWhatsapp || '',
    motherWhatsapp: s.motherWhatsapp || '',
    applicationNo: s.applicationNo || '',
    feesReceiptNo: s.feesReceiptNo || '',
  }
}

function opt(val: string | undefined): string | undefined {
  const t = val?.trim()
  return t ? t : undefined
}

/** Map form fields → student record fields (shared by create, update, preview). */
export function studentFieldsFromForm(
  form: StudentFormFields,
  effectiveDept: string
): Pick<
  Student,
  | 'name'
  | 'email'
  | 'phone'
  | 'year'
  | 'department'
  | 'gender'
  | 'bloodGroup'
  | 'address'
  | 'parentName'
  | 'parentPhone'
  | 'courseType'
  | 'batch'
  | 'academicUnitId'
  | 'practicalBatchIds'
  | 'seatAlloted'
  | 'subjectAlloted'
  | 'pucRegNo'
  | 'motherTongue'
  | 'religion'
  | 'city'
  | 'pinCode'
  | 'aadharNumber'
  | 'panCardNo'
  | 'permanentAddress'
  | 'permanentCity'
  | 'state'
  | 'permanentPincode'
  | 'permanentState'
  | 'fatherName'
  | 'fatherMobile'
  | 'fatherAadhar'
  | 'fatherPanCard'
  | 'fatherEmail'
  | 'motherName'
  | 'motherMobile'
  | 'motherEmail'
  | 'studentWhatsapp'
  | 'fatherWhatsapp'
  | 'motherWhatsapp'
  | 'applicationNo'
  | 'feesReceiptNo'
  | 'dob'
  | 'status'
> {
  return {
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    year: form.year,
    department: effectiveDept,
    dob: form.dob || '2005-01-01',
    gender: form.gender,
    bloodGroup: form.bloodGroup || 'O+',
    address: form.address.trim() || '—',
    parentName: form.fatherName.trim() || form.motherName.trim() || '',
    parentPhone: form.fatherMobile.trim() || '',
    status: form.status,
    courseType: form.courseType || 'MBBS',
    batch: form.batch,
    academicUnitId: opt(form.academicUnitId),
    practicalBatchIds: form.practicalBatchId ? [form.practicalBatchId] : undefined,
    seatAlloted: opt(form.seatAlloted),
    subjectAlloted: opt(form.subjectAlloted),
    pucRegNo: opt(form.pucRegNo),
    motherTongue: opt(form.motherTongue),
    religion: opt(form.religion),
    city: opt(form.city),
    pinCode: opt(form.pinCode),
    aadharNumber: opt(form.aadharNumber),
    panCardNo: opt(form.panCardNo),
    permanentAddress: opt(form.permanentAddress),
    permanentCity: opt(form.permanentCity),
    state: opt(form.state),
    permanentPincode: opt(form.permanentPincode),
    permanentState: opt(form.permanentState),
    fatherName: opt(form.fatherName),
    fatherMobile: opt(form.fatherMobile),
    fatherAadhar: opt(form.fatherAadhar),
    fatherPanCard: opt(form.fatherPanCard),
    fatherEmail: opt(form.fatherEmail),
    motherName: opt(form.motherName),
    motherMobile: opt(form.motherMobile),
    motherEmail: opt(form.motherEmail),
    studentWhatsapp: opt(form.studentWhatsapp),
    fatherWhatsapp: opt(form.fatherWhatsapp),
    motherWhatsapp: opt(form.motherWhatsapp),
    applicationNo: opt(form.applicationNo),
    feesReceiptNo: opt(form.feesReceiptNo),
  }
}

/** Live preview while filling the add/edit form. */
export function formToStudentPreview(form: StudentFormFields, existing?: Student | null): Student {
  const effectiveDept = (form.subjectAlloted || form.department).trim() || form.department
  const mapped = studentFieldsFromForm(form, effectiveDept)
  return {
    id: existing?.id || 'PREVIEW',
    rollNo: form.rollNo || existing?.rollNo || '—',
    admissionDate: existing?.admissionDate || new Date().toISOString().slice(0, 10),
    feesDue: existing?.feesDue ?? 0,
    feesPaid: existing?.feesPaid ?? 0,
    documentsVerified: existing?.documentsVerified ?? false,
    mentor: existing?.mentor,
    photo: existing?.photo,
    ...mapped,
  }
}

/** Build a student from bulk-import / admission mapped row data. */
export function buildStudentFromImportPartial(
  dt: Partial<Student>,
  id: string,
  rollNo: string,
  defaultYear: YearLevel,
  defaultDept: string,
  documentsVerified = false
): Student {
  const year = resolveStudentYear(dt, defaultYear)
  const department = dt.subjectAlloted || defaultDept
  return {
    id,
    rollNo,
    name: dt.name!.trim(),
    email: dt.email!.trim(),
    phone: dt.phone?.trim() || '',
    year,
    department,
    admissionDate: new Date().toISOString().slice(0, 10),
    dob: dt.dob || '2005-01-01',
    gender: dt.gender || 'Other',
    bloodGroup: dt.bloodGroup || '',
    address: dt.address?.trim() || '',
    parentName: dt.fatherName || dt.motherName || '',
    parentPhone: dt.fatherMobile || dt.motherMobile || '',
    status: 'Active',
    feesDue: 0,
    feesPaid: 0,
    documentsVerified,
    courseType: dt.courseType || 'MBBS',
    batch: dt.batch,
    seatAlloted: dt.seatAlloted,
    subjectAlloted: dt.subjectAlloted || department,
    pucRegNo: dt.pucRegNo,
    motherTongue: dt.motherTongue,
    religion: dt.religion,
    city: dt.city,
    pinCode: dt.pinCode,
    aadharNumber: dt.aadharNumber,
    panCardNo: dt.panCardNo,
    permanentAddress: dt.permanentAddress,
    permanentCity: dt.permanentCity,
    state: dt.state,
    permanentPincode: dt.permanentPincode,
    permanentState: dt.permanentState,
    fatherName: dt.fatherName,
    fatherMobile: dt.fatherMobile,
    fatherAadhar: dt.fatherAadhar,
    fatherPanCard: dt.fatherPanCard,
    fatherEmail: dt.fatherEmail,
    motherName: dt.motherName,
    motherMobile: dt.motherMobile,
    motherEmail: dt.motherEmail,
    studentWhatsapp: dt.studentWhatsapp,
    fatherWhatsapp: dt.fatherWhatsapp,
    motherWhatsapp: dt.motherWhatsapp,
    applicationNo: dt.applicationNo,
    feesReceiptNo: dt.feesReceiptNo,
  }
}

/** Build a new student record from the connected form (all 38 fields). */
export function buildNewStudentFromForm(
  form: StudentFormFields,
  effectiveDept: string,
  id: string,
  rollNo: string
): Student {
  return {
    id,
    rollNo,
    admissionDate: new Date().toISOString().slice(0, 10),
    feesDue: 0,
    feesPaid: 0,
    documentsVerified: false,
    ...studentFieldsFromForm(form, effectiveDept),
  }
}
