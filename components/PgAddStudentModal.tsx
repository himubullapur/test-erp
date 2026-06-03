import { useEffect, useState } from 'react'
import { Copy, Eye, EyeOff, KeyRound } from 'lucide-react'
import Modal from '@/components/Modal'
import PgStudentEntryForm from '@/components/PgStudentEntryForm'
import StudentAllDetailsView, { canViewFullStudentData } from '@/components/StudentAllDetailsView'
import { useAuth } from '@/auth/AuthContext'
import { setData, useData } from '@/data/store'
import type { StudentFormFields } from '@/data/studentForm'
import { buildNewPgStudentFromForm, emptyPgStudentFormFields, pgFormToStudentPreview } from '@/data/pgStudentForm'
import {
  canPgUserManagementCrud,
  createPgStudentUser,
  type CreatedPgCredential,
} from '@/data/pgUserManagement'
import { generatePassword } from '@/data/password'

type Section = 'basic' | 'contact' | 'parent' | 'admin' | 'all'

type Props = {
  open: boolean
  onClose: () => void
}

export default function PgAddStudentModal({ open, onClose }: Props) {
  const { user } = useAuth()
  const canViewAll = canViewFullStudentData(user?.role) || canPgUserManagementCrud(user?.role)
  const depts = useData((d) => d.departments)
  const students = useData((d) => d.students)

  const [section, setSection] = useState<Section>('basic')
  const [form, setForm] = useState(() => emptyPgStudentFormFields())
  const [created, setCreated] = useState<CreatedPgCredential | null>(null)
  const [showPwd, setShowPwd] = useState(false)

  useEffect(() => {
    if (!open) return
    setForm(emptyPgStudentFormFields(depts[0] ?? 'General Medicine'))
    setCreated(null)
    setShowPwd(false)
    const viewAll = canViewFullStudentData(user?.role) || canPgUserManagementCrud(user?.role)
    setSection(viewAll ? 'all' : 'basic')
  }, [open, depts[0], user?.role])

  function upd<K extends keyof StudentFormFields>(k: K, v: StudentFormFields[K]) {
    setForm((prev) => ({ ...prev, [k]: v }))
  }

  function submit() {
    if (!form.name.trim()) {
      alert('Student name is required')
      setSection('basic')
      return
    }
    const preview = buildNewPgStudentFromForm(form, students)
    const email = preview.email.toLowerCase()
    if (students.some((s) => s.email.toLowerCase() === email)) {
      alert('A student with this email already exists')
      setSection('basic')
      return
    }

    const password = generatePassword()
    let cred: CreatedPgCredential | null = null

    setData((d) => {
      const student = buildNewPgStudentFromForm(form, d.students)
      if (d.students.some((s) => s.email.toLowerCase() === student.email.toLowerCase())) return
      d.students.push(student)
      d.users.push(createPgStudentUser(student, password, d.users))
      cred = {
        name: student.name,
        email: student.email,
        loginId: student.rollNo,
        password,
        department: student.department,
        role: 'student',
      }
    })

    if (cred) setCreated(cred)
    else alert('Could not save — email may already exist')
  }

  const sections: { id: Section; label: string }[] = [
    ...(canViewAll ? [{ id: 'all' as const, label: 'All Fields' }] : []),
    { id: 'basic', label: 'Student Basics' },
    { id: 'contact', label: 'Contact & ID' },
    { id: 'parent', label: 'Parents' },
    { id: 'admin', label: 'Admission' },
  ]

  const combinedEntry = section === 'all'
  const formSections: ('basic' | 'contact' | 'parent' | 'admin')[] | undefined = combinedEntry
    ? undefined
    : section === 'basic'
      ? ['basic']
      : section === 'contact'
        ? ['contact']
        : section === 'parent'
          ? ['parent']
          : ['admin']

  function handleClose() {
    setCreated(null)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={created ? 'PG student created' : 'Add PG student'}
      size={section === 'all' ? 'xl' : 'lg'}
      footer={
        created ? (
          <>
            <button type="button" className="btn-secondary" onClick={() => setCreated(null)}>
              Add another
            </button>
            <button type="button" className="btn-primary" onClick={handleClose}>
              Done
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn-secondary" onClick={handleClose}>
              Cancel
            </button>
            <button type="button" className="btn-primary" onClick={submit}>
              <KeyRound className="w-4 h-4" /> Create student + login
            </button>
          </>
        )
      }
    >
      {created ? (
        <div className="space-y-4">
          <p className="text-sm text-emerald-700 dark:text-emerald-400">
            Login account created. Save these credentials:
          </p>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-slate-500">Name</dt>
            <dd className="font-medium">{created.name}</dd>
            <dt className="text-slate-500">Email</dt>
            <dd className="font-mono">{created.email}</dd>
            <dt className="text-slate-500">Reg. No</dt>
            <dd>{created.loginId}</dd>
            <dt className="text-slate-500">Password</dt>
            <dd className="font-mono flex items-center gap-2">
              {showPwd ? created.password : '••••••••'}
              <button type="button" onClick={() => setShowPwd((v) => !v)} aria-label="Toggle password">
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(`${created.email}\t${created.password}`)}
                aria-label="Copy credentials"
              >
                <Copy className="w-4 h-4" />
              </button>
            </dd>
          </dl>
        </div>
      ) : (
        <>
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1 mb-4 w-fit flex-wrap">
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSection(s.id)}
                className={`px-3 py-1.5 text-sm rounded-lg transition ${
                  section === s.id
                    ? 'bg-white dark:bg-slate-700 shadow-soft text-slate-800 dark:text-slate-100 font-semibold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {combinedEntry && canViewAll && (
            <div className="mb-4 space-y-3">
              <StudentAllDetailsView student={pgFormToStudentPreview(form)} />
              <p className="text-xs text-brand-800 dark:text-brand-200 bg-brand-50 dark:bg-brand-300/10 border border-brand-100 dark:border-brand-300/25 rounded-lg px-3 py-2">
                All fields below match the UG student form. Program and PG year are used instead of MBBS phase.
                Click <strong>Create student + login</strong> to save everything and auto-generate a password.
              </p>
            </div>
          )}

          <PgStudentEntryForm form={form} onChange={upd} depts={depts} sections={formSections} />
        </>
      )}
    </Modal>
  )
}
