import type { AdmissionDocumentItem } from '@/types'

export const ADMISSION_DOC_NAMES = [
  '10th Marksheet',
  '12th Marksheet',
  'NEET Scorecard',
  'Aadhar Card',
  'Transfer Certificate',
  'Migration Certificate',
  'Character Certificate',
  'Passport Photos',
  'Caste Certificate',
  'Income Certificate',
]

export function defaultAdmissionDocuments(verifiedCount = 0): AdmissionDocumentItem[] {
  const today = new Date().toISOString().slice(0, 10)
  return ADMISSION_DOC_NAMES.map((name, i) => ({
    name,
    status: i < verifiedCount ? 'Verified' : i < verifiedCount + 2 ? 'Uploaded' : 'Pending',
    uploadedAt: i < verifiedCount + 2 ? today : undefined,
  }))
}

export const FEE_PACKAGES = [
  'MBBS 2025-26',
  'Management Quota',
  'Government Quota',
  'NRI Quota',
  'Standard Package',
]

export type CustomReportType =
  | 'University Format'
  | 'MIS Summary'
  | 'Document Status'
  | 'Fee Package Wise'
  | 'Enrollment Pipeline'
