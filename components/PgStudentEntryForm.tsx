import type { Student } from '@/types'
import type { StudentFormFields } from '@/data/studentForm'
import { useData } from '@/data/store'
import { PG_PROGRAMS, PG_YEAR_OPTIONS } from '@/data/pgUserManagement'

type Section = 'basic' | 'contact' | 'parent' | 'admin'

type Props = {
  form: StudentFormFields
  onChange: <K extends keyof StudentFormFields>(key: K, value: StudentFormFields[K]) => void
  depts: string[]
  /** When set, only these sections render (for tabbed modal). Omit to show all. */
  sections?: Section[]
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

function showSection(sections: Section[] | undefined, id: Section) {
  return !sections || sections.includes(id)
}

export default function PgStudentEntryForm({ form, onChange, depts, sections }: Props) {
  const admissionBatches = useData((d) => d.batches)
  const academicUnits = useData((d) => d.academicUnits ?? [])
  const practicalBatches = useData((d) => d.practicalBatches ?? [])

  const unitsForForm = academicUnits.filter(
    (u) => u.year === form.year && (!form.batch || u.batch === form.batch)
  )
  const practicalForForm = practicalBatches.filter(
    (p) => p.year === form.year && (!form.batch || p.batch === form.batch)
  )

  const showBasic = showSection(sections, 'basic')
  const showContact = showSection(sections, 'contact')
  const showParent = showSection(sections, 'parent')
  const showAdmin = showSection(sections, 'admin')

  return (
    <div className="max-h-[min(52vh,640px)] overflow-y-auto space-y-8 pr-1">
      {showBasic && (
        <FormGroup title="Student Basics">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="label">Student Name *</label>
              <input className="input" value={form.name} onChange={(e) => onChange('name', e.target.value)} />
            </div>
            <div>
              <label className="label">Email Address *</label>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(e) => onChange('email', e.target.value)}
                placeholder="Auto-generated if empty on save"
              />
            </div>
            <div>
              <label className="label">Sex</label>
              <select
                className="input"
                value={form.gender}
                onChange={(e) => onChange('gender', e.target.value as Student['gender'])}
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="label">Program (Course Type) *</label>
              <select
                className="input"
                value={form.courseType}
                onChange={(e) => onChange('courseType', e.target.value)}
              >
                {PG_PROGRAMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">PG Year *</label>
              <select
                className="input"
                value={form.seatAlloted}
                onChange={(e) => onChange('seatAlloted', e.target.value)}
              >
                {PG_YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Batch / Session</label>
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
                <input
                  className="input"
                  value={form.batch}
                  onChange={(e) => onChange('batch', e.target.value)}
                  placeholder={`PG ${form.courseType} ${new Date().getFullYear()}`}
                />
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
                    {u.name}
                    {u.facultyName ? ` · ${u.facultyName}` : ''}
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
                    {p.name} · {p.subject}
                    {p.facultyName ? ` · ${p.facultyName}` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Department *</label>
              <select className="input" value={form.department} onChange={(e) => onChange('department', e.target.value)}>
                {depts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Subject allotted (if different from department)</label>
              <select
                className="input"
                value={form.subjectAlloted}
                onChange={(e) => onChange('subjectAlloted', e.target.value)}
              >
                <option value="">— Same as department —</option>
                {depts.map((d) => (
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
      )}

      {showContact && (
        <FormGroup title="Contact, Address & ID">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Student Mobile No</label>
              <input className="input" value={form.phone} onChange={(e) => onChange('phone', e.target.value)} />
            </div>
            <div>
              <label className="label">Student WhatsApp No</label>
              <input
                className="input"
                value={form.studentWhatsapp}
                onChange={(e) => onChange('studentWhatsapp', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Aadhar Number</label>
              <input className="input" value={form.aadharNumber} onChange={(e) => onChange('aadharNumber', e.target.value)} />
            </div>
            <div>
              <label className="label">Student PAN Card No</label>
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
              <input
                className="input"
                value={form.permanentState}
                onChange={(e) => onChange('permanentState', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Pincode</label>
              <input
                className="input"
                value={form.permanentPincode}
                onChange={(e) => onChange('permanentPincode', e.target.value)}
              />
            </div>
          </div>
        </FormGroup>
      )}

      {showParent && (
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
              <input
                className="input"
                value={form.fatherWhatsapp}
                onChange={(e) => onChange('fatherWhatsapp', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Father Email ID</label>
              <input
                className="input"
                type="email"
                value={form.fatherEmail}
                onChange={(e) => onChange('fatherEmail', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Father Aadhar No</label>
              <input className="input" value={form.fatherAadhar} onChange={(e) => onChange('fatherAadhar', e.target.value)} />
            </div>
            <div>
              <label className="label">Father PAN Card No</label>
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
              <input
                className="input"
                value={form.motherWhatsapp}
                onChange={(e) => onChange('motherWhatsapp', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Mother Email</label>
              <input
                className="input"
                type="email"
                value={form.motherEmail}
                onChange={(e) => onChange('motherEmail', e.target.value)}
              />
            </div>
          </div>
        </FormGroup>
      )}

      {showAdmin && (
        <FormGroup title="JJMMC Admission Records">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">JJMMC Application No</label>
              <input className="input" value={form.applicationNo} onChange={(e) => onChange('applicationNo', e.target.value)} />
            </div>
            <div>
              <label className="label">JJMMC Fees Paid Receipt No</label>
              <input className="input" value={form.feesReceiptNo} onChange={(e) => onChange('feesReceiptNo', e.target.value)} />
            </div>
          </div>
        </FormGroup>
      )}
    </div>
  )
}
