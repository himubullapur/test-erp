import {
  BookOpen,
  Building2,
  GraduationCap,
  Hash,
  IdCard,
  MapPin,
  Phone,
  Users,
} from 'lucide-react'
import { phaseLabelForYear, phaseSubjectsDisplayParts } from '@/data/academic'
import type { Student } from '@/types'

export function canViewFullStudentData(role: string | undefined): boolean {
  return role === 'admin' || role === 'principal'
}

type SectionField = { label: string; value: unknown; mono?: boolean }
type Section = { title: string; icon: typeof GraduationCap; fields: SectionField[] }

function buildStudentDetailSections(s: Student): Section[] {
  const phaseSubjectsDisplay = phaseSubjectsDisplayParts(s)

  return [
    {
      title: 'Student Basics',
      icon: GraduationCap,
      fields: [
        { label: 'Student Name', value: s.name },
        { label: 'Email Address', value: s.email },
        { label: 'Sex', value: s.gender },
        { label: 'Date of Birth', value: s.dob },
        { label: 'BLOOD GROUP', value: s.bloodGroup },
        { label: 'MOTHER TONGUE', value: s.motherTongue },
        { label: 'Religion', value: s.religion },
      ],
    },
    {
      title: 'Course & Allotment',
      icon: BookOpen,
      fields: [
        { label: 'Course Type', value: s.courseType },
        { label: 'Phase', value: phaseLabelForYear(s.year) },
        { label: 'Batch', value: s.batch },
        { label: 'Seat Alloted', value: s.seatAlloted },
        ...(phaseSubjectsDisplay
          ? [
              { label: 'Subject / Department', value: phaseSubjectsDisplay.subjectsLine },
              { label: 'Department', value: phaseSubjectsDisplay.posting },
            ]
          : [
              { label: 'Department', value: s.department },
              { label: 'Subject Alloted', value: s.subjectAlloted || '—' },
            ]),
        { label: 'PUC Reg No', value: s.pucRegNo, mono: true },
      ],
    },
    {
      title: 'Identification',
      icon: IdCard,
      fields: [
        { label: 'AADHAR NUMBER', value: s.aadharNumber, mono: true },
        { label: 'Student Pan Card No', value: s.panCardNo, mono: true },
      ],
    },
    {
      title: 'Present Address',
      icon: MapPin,
      fields: [
        { label: 'Present Address', value: s.address },
        { label: 'City', value: s.city },
        { label: 'State', value: s.state },
        { label: 'Pin Code', value: s.pinCode },
      ],
    },
    {
      title: 'Permanent Address',
      icon: Building2,
      fields: [
        { label: 'Permanent Address', value: s.permanentAddress },
        { label: 'City 2', value: s.permanentCity },
        { label: 'State', value: s.permanentState },
        { label: 'Pincode', value: s.permanentPincode },
      ],
    },
    {
      title: 'Father',
      icon: Users,
      fields: [
        { label: 'Father Name', value: s.fatherName || s.parentName },
        { label: 'Father Mobile No', value: s.fatherMobile || s.parentPhone },
        { label: 'FATHER AADHAR NO', value: s.fatherAadhar, mono: true },
        { label: 'Father Pan Card No', value: s.fatherPanCard, mono: true },
        { label: 'Father Email id', value: s.fatherEmail },
      ],
    },
    {
      title: 'Mother',
      icon: Users,
      fields: [
        { label: 'Mother Name', value: s.motherName },
        { label: 'Mother Mobile no', value: s.motherMobile },
        { label: 'Mother Email', value: s.motherEmail },
      ],
    },
    {
      title: 'Communication',
      icon: Phone,
      fields: [
        { label: 'Student Mobile no', value: s.phone },
        { label: 'Student Whatsapp No', value: s.studentWhatsapp },
        { label: 'Father Whatsapp No', value: s.fatherWhatsapp },
        { label: 'Mother Whatsapp No', value: s.motherWhatsapp },
      ],
    },
    {
      title: 'JJMMC Records',
      icon: Hash,
      fields: [
        { label: 'JJMMC Application No', value: s.applicationNo, mono: true },
        { label: 'JJMMC Fees Paid Receipt No', value: s.feesReceiptNo, mono: true },
      ],
    },
  ]
}

export default function StudentAllDetailsView({
  student,
  showCompletion = true,
}: {
  student: Student
  showCompletion?: boolean
}) {
  const sections = buildStudentDetailSections(student)
  const totalFields = sections.reduce((n, sec) => n + sec.fields.length, 0)
  const filledFields = sections.reduce(
    (n, sec) => n + sec.fields.filter((f) => f.value && String(f.value).trim() !== '').length,
    0
  )

  return (
    <div className="space-y-4">
      {showCompletion && (
        <div className="bg-brand-50 border border-brand-100 dark:bg-brand-300/10 dark:border-brand-300/25 rounded-xl px-4 py-3 text-xs text-brand-800 dark:text-brand-200 flex items-center justify-between flex-wrap gap-2">
          <span>
            Showing all <b>{totalFields}</b> fields ·{' '}
            <b className="text-emerald-700 dark:text-emerald-400">{filledFields}</b> filled ·{' '}
            <b className="text-amber-700 dark:text-amber-400">{totalFields - filledFields}</b> empty
          </span>
          <span className="text-brand-700/70 dark:text-brand-200/80 hidden sm:inline">
            {Math.round((filledFields / totalFields) * 100)}% complete
          </span>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        {sections.map((sec) => (
          <div key={sec.title} className="card p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2 text-slate-800 dark:text-slate-100">
              <sec.icon className="w-4 h-4 text-brand-700 dark:text-brand-200" /> {sec.title}
              <span className="ml-auto text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500 font-medium">
                {sec.fields.length} fields
              </span>
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {sec.fields.map((f, i) => (
                <div key={i} className="flex flex-col">
                  <dt className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400 font-medium">
                    {f.label}
                  </dt>
                  <dd
                    className={`mt-0.5 ${
                      f.mono ? 'font-mono text-xs break-all' : 'break-words'
                    } ${!f.value ? 'text-slate-300 dark:text-slate-600' : 'text-slate-800 dark:text-slate-100'}`}
                  >
                    {f.value ? String(f.value) : '—'}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  )
}
