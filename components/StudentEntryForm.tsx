import type { Student } from '@/types'
import type { StudentFormFields } from '@/data/studentForm'
import { useData } from '@/data/store'
import {
  getPhaseSubjectPickerOptions,
  phaseUsesSubjectAllotmentLock,
} from '@/data/academic'
import StudentPhasePicker, { applyPhaseChange } from '@/components/StudentPhasePicker'

type Props = {
  form: StudentFormFields
  onChange: <K extends keyof StudentFormFields>(key: K, value: StudentFormFields[K]) => void
  depts: string[]
  /** When true, label email field as Username (bulk / admission template). */
  useUsernameLabel?: boolean
  showRollAndStatus?: boolean
}

function FormGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-surface-700 pb-2">
        {title}
      </h4>
      {children}
    </div>
  )
}

export default function StudentEntryForm({
  form,
  onChange,
  depts,
  useUsernameLabel = false,
  showRollAndStatus = false,
}: Props) {
  const admissionBatches = useData((d) => d.batches)
  const academicUnits = useData((d) => d.academicUnits ?? [])
  const practicalBatches = useData((d) => d.practicalBatches ?? [])

  const unitsForForm = academicUnits.filter(
    (u) => u.year === form.year && (!form.batch || u.batch === form.batch)
  )
  const practicalForForm = practicalBatches.filter(
    (p) => p.year === form.year && (!form.batch || p.batch === form.batch)
  )

  return (
    <div className="max-h-[min(52vh,640px)] overflow-y-auto space-y-8 pr-1">
      <FormGroup title="Student Basics">
        <div className="grid sm:grid-cols-2 gap-3">
          {showRollAndStatus && (
            <>
              <div>
                <label className="label">Roll No *</label>
                <input className="input" value={form.rollNo} onChange={(e) => onChange('rollNo', e.target.value)} />
              </div>
              <div>
                <label className="label">Status</label>
                <select
                  className="input"
                  value={form.status}
                  onChange={(e) => onChange('status', e.target.value as Student['status'])}
                >
                  <option>Active</option>
                  <option>On Leave</option>
                  <option>Dropped</option>
                </select>
              </div>
            </>
          )}
          <div className="sm:col-span-2">
            <label className="label">Student Name *</label>
            <input className="input" value={form.name} onChange={(e) => onChange('name', e.target.value)} />
          </div>
          <div>
            <label className="label">{useUsernameLabel ? 'Username *' : 'Email Address *'}</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => onChange('email', e.target.value)}
              placeholder={useUsernameLabel ? 'login@jjmmc.edu.in' : undefined}
            />
          </div>
          <div>
            <label className="label">Sex</label>
            <select className="input" value={form.gender} onChange={(e) => onChange('gender', e.target.value as Student['gender'])}>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="label">Course Type</label>
            <input className="input bg-slate-50 dark:bg-surface-800" readOnly value="MBBS" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Phase *</label>
            <StudentPhasePicker
              compact
              value={form.year}
              depts={depts}
              onChange={(newYear) => {
                const next = applyPhaseChange(form, newYear, depts)
                onChange('year', next.year)
                if (next.department !== form.department) onChange('department', next.department)
                if (next.subjectAlloted !== form.subjectAlloted) onChange('subjectAlloted', next.subjectAlloted)
              }}
            />
          </div>
          <div>
            <label className="label">Admission Batch</label>
            {admissionBatches.length ? (
              <select className="input" value={form.batch} onChange={(e) => onChange('batch', e.target.value)}>
                <option value="">— Select —</option>
                {admissionBatches.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            ) : (
              <input className="input" value={form.batch} onChange={(e) => onChange('batch', e.target.value)} placeholder="Batch 1" />
            )}
          </div>
          <div>
            <label className="label">Academic Unit</label>
            <select
              className="input"
              value={form.academicUnitId}
              onChange={(e) => onChange('academicUnitId', e.target.value)}
            >
              <option value="">— None —</option>
              {unitsForForm.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}{u.facultyName ? ` · ${u.facultyName}` : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Practical Group</label>
            <select
              className="input"
              value={form.practicalBatchId}
              onChange={(e) => onChange('practicalBatchId', e.target.value)}
            >
              <option value="">— None —</option>
              {practicalForForm.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.subject}{p.facultyName ? ` · ${p.facultyName}` : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">
              {phaseUsesSubjectAllotmentLock(form.year)
                ? 'Department (Phase I home — Anatomy / Physiology / Biochemistry / Community Medicine)'
                : 'Department (phase subject)'}
            </label>
            <select className="input" value={form.department} onChange={(e) => onChange('department', e.target.value)}>
              {getPhaseSubjectPickerOptions(form.year, depts).map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Seat Alloted</label>
            <input className="input" value={form.seatAlloted} onChange={(e) => onChange('seatAlloted', e.target.value)} />
          </div>
          <div>
            <label className="label">Subject allotted (if different from department)</label>
            <select className="input" value={form.subjectAlloted} onChange={(e) => onChange('subjectAlloted', e.target.value)}>
              <option value="">— Same as department —</option>
              {getPhaseSubjectPickerOptions(form.year, depts).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Date of Birth</label>
            <input className="input" type="date" value={form.dob} onChange={(e) => onChange('dob', e.target.value)} />
          </div>
          <div>
            <label className="label">Blood Group</label>
            <input className="input" value={form.bloodGroup} onChange={(e) => onChange('bloodGroup', e.target.value)} />
          </div>
          <div>
            <label className="label">PUC Reg No</label>
            <input className="input" value={form.pucRegNo} onChange={(e) => onChange('pucRegNo', e.target.value)} />
          </div>
          <div>
            <label className="label">Mother Tongue</label>
            <input className="input" value={form.motherTongue} onChange={(e) => onChange('motherTongue', e.target.value)} />
          </div>
          <div>
            <label className="label">Religion</label>
            <input className="input" value={form.religion} onChange={(e) => onChange('religion', e.target.value)} />
          </div>
        </div>
      </FormGroup>

      <FormGroup title="Contact, Address & ID">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Student Mobile No</label>
            <input className="input" value={form.phone} onChange={(e) => onChange('phone', e.target.value)} />
          </div>
          <div>
            <label className="label">Student WhatsApp No</label>
            <input className="input" value={form.studentWhatsapp} onChange={(e) => onChange('studentWhatsapp', e.target.value)} />
          </div>
          <div>
            <label className="label">AADHAR NUMBER</label>
            <input className="input" value={form.aadharNumber} onChange={(e) => onChange('aadharNumber', e.target.value)} />
          </div>
          <div>
            <label className="label">Student Pan Card No.</label>
            <input className="input" value={form.panCardNo} onChange={(e) => onChange('panCardNo', e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Present Address</label>
            <textarea className="input" rows={2} value={form.address} onChange={(e) => onChange('address', e.target.value)} />
          </div>
          <div>
            <label className="label">City</label>
            <input className="input" value={form.city} onChange={(e) => onChange('city', e.target.value)} />
          </div>
          <div>
            <label className="label">State</label>
            <input className="input" value={form.state} onChange={(e) => onChange('state', e.target.value)} />
          </div>
          <div>
            <label className="label">Pin Code</label>
            <input className="input" value={form.pinCode} onChange={(e) => onChange('pinCode', e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Permanent Address</label>
            <textarea
              className="input"
              rows={2}
              value={form.permanentAddress}
              onChange={(e) => onChange('permanentAddress', e.target.value)}
            />
          </div>
          <div>
            <label className="label">City (Permanent)</label>
            <input className="input" value={form.permanentCity} onChange={(e) => onChange('permanentCity', e.target.value)} />
          </div>
          <div>
            <label className="label">State (Permanent)</label>
            <input className="input" value={form.permanentState} onChange={(e) => onChange('permanentState', e.target.value)} />
          </div>
          <div>
            <label className="label">Pincode</label>
            <input className="input" value={form.permanentPincode} onChange={(e) => onChange('permanentPincode', e.target.value)} />
          </div>
        </div>
      </FormGroup>

      <FormGroup title="Parents & WhatsApp">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2 text-xs font-semibold uppercase text-slate-500">Father</div>
          <div>
            <label className="label">Father Name</label>
            <input className="input" value={form.fatherName} onChange={(e) => onChange('fatherName', e.target.value)} />
          </div>
          <div>
            <label className="label">Father Mobile No</label>
            <input className="input" value={form.fatherMobile} onChange={(e) => onChange('fatherMobile', e.target.value)} />
          </div>
          <div>
            <label className="label">Father WhatsApp No</label>
            <input className="input" value={form.fatherWhatsapp} onChange={(e) => onChange('fatherWhatsapp', e.target.value)} />
          </div>
          <div>
            <label className="label">Father Email ID</label>
            <input className="input" type="email" value={form.fatherEmail} onChange={(e) => onChange('fatherEmail', e.target.value)} />
          </div>
          <div>
            <label className="label">Father Aadhar No</label>
            <input className="input" value={form.fatherAadhar} onChange={(e) => onChange('fatherAadhar', e.target.value)} />
          </div>
          <div>
            <label className="label">Father Pan Card No.</label>
            <input className="input" value={form.fatherPanCard} onChange={(e) => onChange('fatherPanCard', e.target.value)} />
          </div>

          <div className="sm:col-span-2 text-xs font-semibold uppercase text-slate-500 mt-3">Mother</div>
          <div>
            <label className="label">Mother Name</label>
            <input className="input" value={form.motherName} onChange={(e) => onChange('motherName', e.target.value)} />
          </div>
          <div>
            <label className="label">Mother Mobile No</label>
            <input className="input" value={form.motherMobile} onChange={(e) => onChange('motherMobile', e.target.value)} />
          </div>
          <div>
            <label className="label">Mother WhatsApp No</label>
            <input className="input" value={form.motherWhatsapp} onChange={(e) => onChange('motherWhatsapp', e.target.value)} />
          </div>
          <div>
            <label className="label">Mother Email</label>
            <input className="input" type="email" value={form.motherEmail} onChange={(e) => onChange('motherEmail', e.target.value)} />
          </div>
        </div>
      </FormGroup>

      <FormGroup title="JJMMC Records">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">JJMMC Application No</label>
            <input className="input" value={form.applicationNo} onChange={(e) => onChange('applicationNo', e.target.value)} />
          </div>
          <div>
            <label className="label">JJMMC Fees Paid Receipt No.</label>
            <input className="input" value={form.feesReceiptNo} onChange={(e) => onChange('feesReceiptNo', e.target.value)} />
          </div>
        </div>
      </FormGroup>
    </div>
  )
}
