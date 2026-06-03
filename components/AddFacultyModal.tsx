import { useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, Copy, Eye, EyeOff, KeyRound } from 'lucide-react'
import Modal from '@/components/Modal'
import { setData, useData } from '@/data/store'
import { generatePassword } from '@/data/password'
import type { Faculty, User } from '@/types'
import { isClinicalDepartment, isInvalidHodAssistantProfessorCombo } from '@/data/academic'
import { FACULTY_DEPT_OPTIONS, FACULTY_DESIGNATION_OPTIONS } from '@/data/facultyConstants'
import { nextPgFacultyEmpId, PG_FACULTY_DESIGNATIONS, slugEmail } from '@/data/pgUserManagement'

type AddTab =
  | 'basic'
  | 'contact'
  | 'employment'
  | 'education'
  | 'payroll'
  | 'attendance'
  | 'leave_assets'
  | 'access'

interface CreatedFaculty {
  empId: string
  name: string
  email: string
  department: string
  designation: string
  password: string
}

export type AddFacultyModalProps = {
  open: boolean
  onClose: () => void
  /** `pg` = PG Faculty page (PG emp IDs, departments from store). */
  variant?: 'academic' | 'pg'
  departmentOptions?: string[]
  designationOptions?: string[]
}

export default function AddFacultyModal({
  open,
  onClose,
  variant = 'academic',
  departmentOptions,
  designationOptions,
}: AddFacultyModalProps) {
  const storeDepts = useData((d) => d.departments)
  const deptOptions = useMemo(() => {
    if (departmentOptions?.length) return departmentOptions
    if (variant === 'pg' && storeDepts.length) return storeDepts
    return [...FACULTY_DEPT_OPTIONS]
  }, [departmentOptions, variant, storeDepts])

  const desigOptions = useMemo(() => {
    if (designationOptions?.length) return designationOptions
    if (variant === 'pg') return [...PG_FACULTY_DESIGNATIONS]
    return [...FACULTY_DESIGNATION_OPTIONS]
  }, [designationOptions, variant])

  const defaultDept = deptOptions[0] ?? 'General Medicine'
  const isPg = variant === 'pg'

  const [tab, setTab] = useState<AddTab>('basic')
  const [created, setCreated] = useState<CreatedFaculty | null>(null)
  const submittedRef = useRef(false)

  const [name, setName] = useState('')
  const [designation, setDesignation] = useState('Assistant Professor')
  const [department, setDepartment] = useState(defaultDept)
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male')
  const [dob, setDob] = useState('')
  const [address, setAddress] = useState('')
  const [bloodGroup, setBloodGroup] = useState('')
  const [maritalStatus, setMaritalStatus] = useState('')
  const [nationality, setNationality] = useState('Indian')
  const [aadhaarNumber, setAadhaarNumber] = useState('')
  const [panNumber, setPanNumber] = useState('')
  const [passportNumber, setPassportNumber] = useState('')

  // â”€â”€ 2. Contact â”€â”€
  const [alternateMobile, setAlternateMobile] = useState('')
  const [emergencyContactName, setEmergencyContactName] = useState('')
  const [emergencyContactNumber, setEmergencyContactNumber] = useState('')
  const [presentAddress, setPresentAddress] = useState('')
  const [permanentAddress, setPermanentAddress] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [country, setCountry] = useState('India')
  const [pinCode, setPinCode] = useState('')

  // â”€â”€ 3. Employment â”€â”€
  const [empId, setEmpId] = useState('')
  const [companyName, setCompanyName] = useState('JJMMC')
  const [branch, setBranch] = useState('Main Campus')
  const [employeeType, setEmployeeType] = useState('Regular')
  const [employmentStatus, setEmploymentStatus] = useState('Active')
  const [joinDate, setJoinDate] = useState(new Date().toISOString().slice(0, 10))
  const [confirmationDate, setConfirmationDate] = useState('')
  const [reportingManager, setReportingManager] = useState('')
  const [workLocation, setWorkLocation] = useState('Davangere')
  const [shift, setShift] = useState('General')
  const [weeklyOff, setWeeklyOff] = useState('Sunday')
  const [noticePeriod, setNoticePeriod] = useState('3 Months')
  const [probationPeriod, setProbationPeriod] = useState('1 Year')

  // â”€â”€ 4. Education & Experience â”€â”€
  const [qualification, setQualification] = useState('MD')
  const [experience, setExperience] = useState('0')
  const [publications, setPublications] = useState('0')
  const [previousCompany, setPreviousCompany] = useState('')
  const [previousDesignation, setPreviousDesignation] = useState('')
  const [skills, setSkills] = useState('')

  // â”€â”€ 5. Payroll â”€â”€
  const [salary, setSalary] = useState('0')
  const [salaryStructure, setSalaryStructure] = useState('CTC Based')
  const [bankAccount, setBankAccount] = useState('')
  const [ifsc, setIfsc] = useState('')
  const [bankName, setBankName] = useState('')
  const [branchName, setBranchName] = useState('')
  const [paymentMode, setPaymentMode] = useState('Bank Transfer')
  const [pfNumber, setPfNumber] = useState('')
  const [uanNumber, setUanNumber] = useState('')
  const [esiNumber, setEsiNumber] = useState('')
  const [pfApplicable, setPfApplicable] = useState(true)
  const [esiApplicable, setEsiApplicable] = useState(false)
  const [tdsApplicable, setTdsApplicable] = useState(false)

  // â”€â”€ 6. Attendance & Biometric â”€â”€
  const [attendanceType, setAttendanceType] = useState('Biometric')
  const [biometricId, setBiometricId] = useState('')
  const [faceRecognition, setFaceRecognition] = useState(false)
  const [gpsTracking, setGpsTracking] = useState(false)
  const [geoFencing, setGeoFencing] = useState(false)
  const [allowedRadius, setAllowedRadius] = useState('200')
  const [deviceId, setDeviceId] = useState('')
  const [shiftTiming, setShiftTiming] = useState('09:00 - 17:00')
  const [overtimeEligible, setOvertimeEligible] = useState(false)

  // â”€â”€ 7. Leave & Assets & Performance â”€â”€
  const [casualLeave, setCasualLeave] = useState('12')
  const [sickLeave, setSickLeave] = useState('12')
  const [earnedLeave, setEarnedLeave] = useState('30')
  const [leaveApprover, setLeaveApprover] = useState('')
  const [kpiRating, setKpiRating] = useState('')
  const [promotionStatus, setPromotionStatus] = useState('Not Due')

  // â”€â”€ 8. Access â”€â”€
  const [autoPassword, setAutoPassword] = useState(true)
  const [customPassword, setCustomPassword] = useState('')
  const [createAccount, setCreateAccount] = useState(true)
  const [mustChange, setMustChange] = useState(true)
  const [internshipPermit, setInternshipPermit] = useState(false)

  useEffect(() => {
    if (!open) return
    setDepartment(deptOptions[0] ?? defaultDept)
  }, [open, deptOptions, defaultDept])

  function resetAll() {
    setTab('basic')
    setCreated(null)
    submittedRef.current = false
    setName('')
    setDesignation(
      desigOptions.includes('Assistant Professor') ? 'Assistant Professor' : (desigOptions[0] ?? 'Assistant Professor')
    )
    setDepartment(deptOptions[0] ?? defaultDept)
    setPhone(''); setEmail(''); setGender('Male'); setDob(''); setAddress('')
    setBloodGroup(''); setMaritalStatus(''); setNationality('Indian')
    setAadhaarNumber(''); setPanNumber(''); setPassportNumber('')
    setAlternateMobile(''); setEmergencyContactName(''); setEmergencyContactNumber('')
    setPresentAddress(''); setPermanentAddress(''); setCity(''); setState('')
    setCountry('India'); setPinCode('')
    setEmpId(''); setCompanyName('JJMMC'); setBranch('Main Campus')
    setEmployeeType('Regular'); setEmploymentStatus('Active')
    setJoinDate(new Date().toISOString().slice(0, 10)); setConfirmationDate('')
    setReportingManager(''); setWorkLocation('Davangere'); setShift('General')
    setWeeklyOff('Sunday'); setNoticePeriod('3 Months'); setProbationPeriod('1 Year')
    setQualification('MD'); setExperience('0'); setPublications('0')
    setPreviousCompany(''); setPreviousDesignation(''); setSkills('')
    setSalary('0'); setSalaryStructure('CTC Based'); setBankAccount(''); setIfsc('')
    setBankName(''); setBranchName(''); setPaymentMode('Bank Transfer')
    setPfNumber(''); setUanNumber(''); setEsiNumber('')
    setPfApplicable(true); setEsiApplicable(false); setTdsApplicable(false)
    setAttendanceType('Biometric'); setBiometricId(''); setFaceRecognition(false)
    setGpsTracking(false); setGeoFencing(false); setAllowedRadius('200')
    setDeviceId(''); setShiftTiming('09:00 - 17:00'); setOvertimeEligible(false)
    setCasualLeave('12'); setSickLeave('12'); setEarnedLeave('30'); setLeaveApprover('')
    setKpiRating(''); setPromotionStatus('Not Due')
    setAutoPassword(true); setCustomPassword(''); setCreateAccount(true)
    setMustChange(true); setInternshipPermit(false)
  }

  function handleClose() {
    resetAll()
    onClose()
  }

  function submit() {
    if (submittedRef.current) return
    if (!name.trim()) {
      alert('Faculty name is required')
      setTab('basic')
      return
    }
    const desigLower = designation.toLowerCase()
    const isHOD = /\bhod\b/.test(desigLower) || desigLower.includes('head of')
    const isPrincipal = desigLower.includes('principal') || desigLower.includes('director')

    if (isInvalidHodAssistantProfessorCombo(isHOD, designation)) {
      alert('HOD cannot hold Assistant Professor designation. Choose Professor & HOD or similar.')
      submittedRef.current = false
      setTab('basic')
      return
    }

    const password = autoPassword ? generatePassword() : customPassword || generatePassword()
    let result: CreatedFaculty | null = null
    submittedRef.current = true

    const nameParts = name.trim().split(' ')
    const firstName = nameParts[0] || name.trim()
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1]! : ''
    const sal = parseInt(salary, 10) || 0

    setData((d) => {
      const nextNum = d.faculty.length + 1
      const finalEmpId =
        empId.trim() ||
        (isPg ? nextPgFacultyEmpId(d.faculty) : `FAC${String(nextNum).padStart(4, '0')}`)
      const finalEmail =
        email.trim() ||
        (isPg
          ? slugEmail(name.trim(), finalEmpId.toLowerCase())
          : `${name.toLowerCase().replace(/[^a-z]+/g, '')}@jjmmc.edu.in`)

      const fac: Faculty = {
        id: finalEmpId,
        empId: finalEmpId,
        name: name.trim(),
        email: finalEmail,
        phone: phone.trim(),
        department,
        designation,
        qualification,
        experience: parseInt(experience, 10) || 0,
        joinDate,
        dob: dob || '1980-01-01',
        gender,
        address,
        bankAccount,
        ifsc,
        pan: panNumber,
        salary: sal,
        status: 'Active',
        assignedYears: [],
        mentorFor: [],
        publications: parseInt(publications, 10) || 0,
        isHOD,
        isPrincipal,
        permittedForInternship:
          internshipPermit && isClinicalDepartment(department) && !isHOD && !isPrincipal,

        // Basic Info extended
        employeeCode: `JJMMC-${finalEmpId}`,
        firstName,
        lastName,
        bloodGroup: bloodGroup || undefined,
        maritalStatus: maritalStatus || undefined,
        nationality: nationality || undefined,
        aadhaarNumber: aadhaarNumber || undefined,
        passportNumber: passportNumber || undefined,

        // Contact
        alternateMobile: alternateMobile || undefined,
        emergencyContactName: emergencyContactName || undefined,
        emergencyContactNumber: emergencyContactNumber || undefined,
        presentAddress: presentAddress || address,
        permanentAddress: permanentAddress || undefined,
        city: city || undefined,
        state: state || undefined,
        country: country || undefined,
        pinCode: pinCode || undefined,

        // Employment
        companyName: companyName || undefined,
        branch: branch || undefined,
        employeeType: employeeType || undefined,
        employmentStatus: employmentStatus || undefined,
        confirmationDate: confirmationDate || undefined,
        reportingManager: reportingManager || undefined,
        workLocation: workLocation || undefined,
        shift: shift || undefined,
        weeklyOff: weeklyOff || undefined,
        noticePeriod: noticePeriod || undefined,
        probationPeriod: probationPeriod || undefined,

        // Payroll extended
        salaryStructure: salaryStructure || undefined,
        basicSalary: Math.floor(sal * 0.5),
        hra: Math.floor(sal * 0.2),
        specialAllowance: Math.floor(sal * 0.1),
        pfApplicable,
        pfNumber: pfNumber || undefined,
        esiApplicable,
        esiNumber: esiNumber || undefined,
        uanNumber: uanNumber || undefined,
        tdsApplicable,
        bankName: bankName || undefined,
        branchName: branchName || undefined,
        paymentMode: paymentMode || undefined,

        // Attendance & Biometric
        attendanceType: attendanceType || undefined,
        biometricId: biometricId || undefined,
        faceRecognitionEnabled: faceRecognition,
        gpsTrackingEnabled: gpsTracking,
        geoFencingEnabled: geoFencing,
        allowedRadius: parseInt(allowedRadius, 10) || 200,
        deviceId: deviceId || undefined,
        shiftTiming: shiftTiming || undefined,
        overtimeEligible,

        // Experience
        previousCompany: previousCompany || undefined,
        previousDesignation: previousDesignation || undefined,
        skills: skills || undefined,

        // Documents (default set)
        documents: [
          { type: 'Aadhaar Card', status: 'Pending' },
          { type: 'PAN Card', status: 'Pending' },
          { type: 'Resume', status: 'Pending' },
          { type: 'Degree Certificate', status: 'Pending' },
          { type: 'Experience Letter', status: 'Pending' },
          { type: 'Bank Passbook', status: 'Pending' },
          { type: 'Passport Photo', status: 'Pending' },
          { type: 'Offer Letter', status: 'Pending' },
        ],

        // System & Login
        username: finalEmail.split('@')[0],
        portalAccess: true,
        mobileAppAccess: true,
        loginRole: isPrincipal ? 'Principal' : isHOD ? 'HOD' : 'Faculty',
        lastLogin: undefined,

        // Leave
        casualLeaveBalance: parseInt(casualLeave, 10) || 12,
        sickLeaveBalance: parseInt(sickLeave, 10) || 12,
        earnedLeaveBalance: parseInt(earnedLeave, 10) || 30,
        maternityLeave: gender === 'Female' ? 180 : undefined,
        leaveApprover: leaveApprover || undefined,

        // Performance
        kpiRating: kpiRating ? parseFloat(kpiRating) : undefined,
        promotionStatus: promotionStatus || undefined,
      }
      d.faculty.unshift(fac)

      if (createAccount) {
        const role: User['role'] = isPg
          ? 'faculty'
          : isPrincipal
            ? 'principal'
            : isHOD
              ? 'hod'
              : 'faculty'
        const user: User = {
          id: `U-${finalEmpId}`,
          name: fac.name,
          email: fac.email,
          role,
          phone: fac.phone,
          department: fac.department,
          linkedId: finalEmpId,
          password,
          passwordIssued: new Date().toISOString().slice(0, 10),
          mustChangePassword: mustChange,
        }
        if (!d.users.some((u) => u.email.toLowerCase() === user.email.toLowerCase())) {
          d.users.push(user)
        }
      }

      result = {
        empId: finalEmpId,
        name: fac.name,
        email: fac.email,
        department: fac.department,
        designation: fac.designation,
        password,
      }
      return d
    })

    if (result) setCreated(result)
  }

  if (created) {
    return (
      <Modal
        open={open}
        onClose={handleClose}
        title="Faculty Added"
        size="md"
        footer={
          <>
            <button className="btn-secondary" onClick={resetAll}>Add Another</button>
            <button className="btn-primary" onClick={handleClose}>Done</button>
          </>
        }
      >
        <SuccessView created={created} createdUser={createAccount} />
      </Modal>
    )
  }

  const tabs: { id: AddTab; label: string }[] = [
    { id: 'basic', label: '1. Basic Info' },
    { id: 'contact', label: '2. Contact' },
    { id: 'employment', label: '3. Employment' },
    { id: 'education', label: '4. Education' },
    { id: 'payroll', label: '5. Payroll' },
    { id: 'attendance', label: '6. Attendance' },
    { id: 'leave_assets', label: '7. Leave & Perf' },
    { id: 'access', label: '8. Access' },
  ]

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isPg ? 'Add PG Faculty — Full Details' : 'Add Faculty — Full Details'}
      size="xl"
      footer={
        <>
          <button className="btn-secondary" onClick={handleClose}>Cancel</button>
          <button className="btn-primary" onClick={submit}>
            <KeyRound className="w-4 h-4" /> Create Faculty {createAccount ? '+ Login' : ''}
          </button>
        </>
      }
    >
      <div className="flex items-center gap-1 mb-4 border-b border-slate-200 dark:border-surface-800 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px transition whitespace-nowrap ${
              tab === t.id
                ? 'text-brand-700 dark:text-brand-400 border-brand-700'
                : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* â”€â”€ 1. Basic Info â”€â”€ */}
      {tab === 'basic' && (
        <div className="grid md:grid-cols-2 gap-3">
          <Field label="Full Name *" value={name} onChange={setName} placeholder="Dr. Varadendra Kulkarni" />
          <Select label="Designation *" value={designation} onChange={setDesignation} options={desigOptions} />
          <Select label="Department *" value={department} onChange={setDepartment} options={deptOptions} />
          <Field label="Mobile Number" value={phone} onChange={setPhone} placeholder="9731501466" />
          <Field label="Email ID" value={email} onChange={setEmail} placeholder="vardendrak@gmail.com" type="email" />
          <Select label="Gender" value={gender} onChange={(v) => setGender(v as any)} options={['Male', 'Female', 'Other']} />
          <Field label="Date of Birth" value={dob} onChange={setDob} type="date" />
          <Select label="Blood Group" value={bloodGroup} onChange={setBloodGroup} options={['', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']} />
          <Select label="Marital Status" value={maritalStatus} onChange={setMaritalStatus} options={['', 'Single', 'Married', 'Widowed', 'Divorced']} />
          <Field label="Nationality" value={nationality} onChange={setNationality} />
          <Field label="Aadhaar Number" value={aadhaarNumber} onChange={setAadhaarNumber} placeholder="XXXX XXXX XXXX" />
          <Field label="PAN Number" value={panNumber} onChange={setPanNumber} placeholder="ABCDE1234F" />
          <Field label="Passport Number" value={passportNumber} onChange={setPassportNumber} placeholder="Optional" />
          <Field label="Address" value={address} onChange={setAddress} placeholder="Residence address" />
        </div>
      )}

      {/* â”€â”€ 2. Contact â”€â”€ */}
      {tab === 'contact' && (
        <div className="grid md:grid-cols-2 gap-3">
          <Field label="Alternate Mobile" value={alternateMobile} onChange={setAlternateMobile} />
          <Field label="Emergency Contact Name" value={emergencyContactName} onChange={setEmergencyContactName} />
          <Field label="Emergency Contact Number" value={emergencyContactNumber} onChange={setEmergencyContactNumber} />
          <Field label="Present Address" value={presentAddress} onChange={setPresentAddress} />
          <Field label="Permanent Address" value={permanentAddress} onChange={setPermanentAddress} />
          <Field label="City" value={city} onChange={setCity} />
          <Field label="State" value={state} onChange={setState} />
          <Field label="Country" value={country} onChange={setCountry} />
          <Field label="PIN Code" value={pinCode} onChange={setPinCode} />
        </div>
      )}

      {/* â”€â”€ 3. Employment â”€â”€ */}
      {tab === 'employment' && (
        <div className="grid md:grid-cols-2 gap-3">
          <Field label="Employee ID" value={empId} onChange={setEmpId} placeholder="Auto-generated if blank" />
          <Field label="Company Name" value={companyName} onChange={setCompanyName} />
          <Field label="Branch" value={branch} onChange={setBranch} />
          <Select label="Employee Type" value={employeeType} onChange={setEmployeeType} options={['Regular', 'Contract', 'Visiting', 'Deputation']} />
          <Select label="Employment Status" value={employmentStatus} onChange={setEmploymentStatus} options={['Active', 'Probation', 'Notice Period']} />
          <Field label="Date of Joining" value={joinDate} onChange={setJoinDate} type="date" />
          <Field label="Confirmation Date" value={confirmationDate} onChange={setConfirmationDate} type="date" />
          <Field label="Reporting Manager" value={reportingManager} onChange={setReportingManager} />
          <Field label="Work Location" value={workLocation} onChange={setWorkLocation} />
          <Select label="Shift" value={shift} onChange={setShift} options={['General', 'Morning', 'Evening', 'Night', 'Rotational']} />
          <Field label="Weekly Off" value={weeklyOff} onChange={setWeeklyOff} />
          <Field label="Notice Period" value={noticePeriod} onChange={setNoticePeriod} />
          <Field label="Probation Period" value={probationPeriod} onChange={setProbationPeriod} />
        </div>
      )}

      {/* â”€â”€ 4. Education & Experience â”€â”€ */}
      {tab === 'education' && (
        <div className="grid md:grid-cols-2 gap-3">
          <Field label="Qualification" value={qualification} onChange={setQualification} placeholder="MD Pathology" />
          <Field label="Experience (years)" value={experience} onChange={setExperience} type="number" />
          <Field label="Publications" value={publications} onChange={setPublications} type="number" />
          <Field label="Previous Company" value={previousCompany} onChange={setPreviousCompany} placeholder="Previous institution" />
          <Field label="Previous Designation" value={previousDesignation} onChange={setPreviousDesignation} />
          <div className="md:col-span-2">
            <Field label="Skills" value={skills} onChange={setSkills} placeholder="Clinical Teaching, Research Methodology, etc." />
          </div>
          <div className="md:col-span-2 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 rounded-lg text-xs text-blue-800 dark:text-blue-200">
            <b>Note:</b> Detailed educational qualifications (MBBS, MD/MS, DM/MCh, PhD rows), teaching experience, and research publications can be added after creation from the faculty detail page.
          </div>
        </div>
      )}

      {/* â”€â”€ 5. Payroll â”€â”€ */}
      {tab === 'payroll' && (
        <div className="grid md:grid-cols-2 gap-3">
          <Select label="Salary Structure" value={salaryStructure} onChange={setSalaryStructure} options={['CTC Based', 'Gross Based', 'UGC Pay Scale']} />
          <Field label="Monthly Salary" value={salary} onChange={setSalary} type="number" placeholder="95000" />
          <Field label="Bank Account No" value={bankAccount} onChange={setBankAccount} />
          <Field label="IFSC Code" value={ifsc} onChange={setIfsc} placeholder="SBIN0001234" />
          <Field label="Bank Name" value={bankName} onChange={setBankName} />
          <Field label="Branch Name" value={branchName} onChange={setBranchName} />
          <Select label="Payment Mode" value={paymentMode} onChange={setPaymentMode} options={['Bank Transfer', 'Cheque', 'Cash']} />
          <Field label="PF Number" value={pfNumber} onChange={setPfNumber} />
          <Field label="UAN Number" value={uanNumber} onChange={setUanNumber} />
          <Field label="ESI Number" value={esiNumber} onChange={setEsiNumber} />
          <div className="md:col-span-2 flex flex-wrap gap-4">
            <Checkbox label="PF Applicable" checked={pfApplicable} onChange={setPfApplicable} />
            <Checkbox label="ESI Applicable" checked={esiApplicable} onChange={setEsiApplicable} />
            <Checkbox label="TDS Applicable" checked={tdsApplicable} onChange={setTdsApplicable} />
          </div>
        </div>
      )}

      {/* â”€â”€ 6. Attendance & Biometric â”€â”€ */}
      {tab === 'attendance' && (
        <div className="grid md:grid-cols-2 gap-3">
          <Select label="Attendance Type" value={attendanceType} onChange={setAttendanceType} options={['Biometric', 'Manual', 'GPS', 'Face Recognition']} />
          <Field label="Biometric ID" value={biometricId} onChange={setBiometricId} />
          <Field label="Device ID" value={deviceId} onChange={setDeviceId} />
          <Field label="Shift Timing" value={shiftTiming} onChange={setShiftTiming} placeholder="09:00 - 17:00" />
          <Field label="Allowed Radius (m)" value={allowedRadius} onChange={setAllowedRadius} type="number" />
          <div />
          <div className="md:col-span-2 flex flex-wrap gap-4">
            <Checkbox label="Face Recognition Enabled" checked={faceRecognition} onChange={setFaceRecognition} />
            <Checkbox label="GPS Tracking Enabled" checked={gpsTracking} onChange={setGpsTracking} />
            <Checkbox label="Geo-Fencing Enabled" checked={geoFencing} onChange={setGeoFencing} />
            <Checkbox label="Overtime Eligible" checked={overtimeEligible} onChange={setOvertimeEligible} />
          </div>
        </div>
      )}

      {/* â”€â”€ 7. Leave & Performance â”€â”€ */}
      {tab === 'leave_assets' && (
        <div className="grid md:grid-cols-2 gap-3">
          <div className="md:col-span-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wide">Leave Management</div>
          <Field label="Casual Leave Balance" value={casualLeave} onChange={setCasualLeave} type="number" />
          <Field label="Sick Leave Balance" value={sickLeave} onChange={setSickLeave} type="number" />
          <Field label="Earned Leave Balance" value={earnedLeave} onChange={setEarnedLeave} type="number" />
          <Field label="Leave Approver" value={leaveApprover} onChange={setLeaveApprover} placeholder="HOD Name" />
          <div className="md:col-span-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wide mt-2">Performance</div>
          <Field label="KPI Rating (1-5)" value={kpiRating} onChange={setKpiRating} type="number" placeholder="4.2" />
          <Select label="Promotion Status" value={promotionStatus} onChange={setPromotionStatus} options={['Not Due', 'Due', 'Under Review', 'Promoted']} />
        </div>
      )}

      {/* â”€â”€ 8. Access & Login â”€â”€ */}
      {tab === 'access' && (
        <div className="space-y-3">
          {!isPg && isClinicalDepartment(department) && (
            <label className="flex items-start gap-3 p-3 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/40">
              <input
                type="checkbox"
                checked={internshipPermit}
                onChange={(e) => setInternshipPermit(e.target.checked)}
                className="w-4 h-4 accent-emerald-700 mt-1"
              />
              <div>
                <div className="text-sm font-medium dark:text-slate-100">Allow Internship module access</div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Only clinical faculty who supervise CRMI should have this enabled.
                </div>
              </div>
            </label>
          )}
          <label className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-surface-800/50 border border-slate-200 dark:border-surface-700 cursor-pointer hover:bg-slate-100 dark:hover:bg-surface-800">
            <input
              type="checkbox"
              checked={createAccount}
              onChange={(e) => setCreateAccount(e.target.checked)}
              className="w-4 h-4 accent-brand-700 mt-1"
            />
            <div>
              <div className="text-sm font-medium flex items-center gap-1 dark:text-slate-100">
                <KeyRound className="w-3.5 h-3.5" /> Create login account
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                The role (Principal / HOD / Faculty) is inferred from designation.
              </div>
            </div>
          </label>

          <div className={`rounded-lg border p-3 ${createAccount ? 'bg-white dark:bg-surface-900 border-slate-200 dark:border-surface-700' : 'bg-slate-50 dark:bg-surface-800/50 border-slate-200 dark:border-surface-700 opacity-60'}`}>
            <div className="flex items-center gap-4 mb-3">
              <label className="flex items-center gap-2 text-sm dark:text-slate-200">
                <input
                  type="radio"
                  checked={autoPassword}
                  onChange={() => setAutoPassword(true)}
                  disabled={!createAccount}
                  className="accent-brand-700"
                />
                Auto-generate strong password
              </label>
              <label className="flex items-center gap-2 text-sm dark:text-slate-200">
                <input
                  type="radio"
                  checked={!autoPassword}
                  onChange={() => setAutoPassword(false)}
                  disabled={!createAccount}
                  className="accent-brand-700"
                />
                Set custom password
              </label>
            </div>
            {!autoPassword && (
              <Field
                label="Custom Password"
                value={customPassword}
                onChange={setCustomPassword}
                placeholder="Optional â€” leave blank to auto-generate"
              />
            )}
            <label className="flex items-center gap-2 mt-3 text-sm dark:text-slate-200">
              <input
                type="checkbox"
                checked={mustChange}
                onChange={(e) => setMustChange(e.target.checked)}
                disabled={!createAccount}
                className="w-4 h-4 accent-brand-700"
              />
              Require password change on first login
            </label>
          </div>

          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-lg text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
            <KeyRound className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              After creating, the generated password is displayed <b>once</b>. Copy or download it
              before closing the dialog.
            </div>
          </div>
        </div>
      )}
    </Modal>
  )
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="inline-flex items-center gap-2 text-sm dark:text-slate-200 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-brand-700"
      />
      {label}
    </label>
  )
}


function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        type={type}
      />
    </div>
  )
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  )
}

function SuccessView({
  created,
  createdUser,
}: {
  created: CreatedFaculty
  createdUser: boolean
}) {
  const [reveal, setReveal] = useState(false)
  const loginUrl = `${window.location.origin}/login`

  function copyAll() {
    const text = `Employee ID: ${created.empId}\nName: ${created.name}\nEmail: ${created.email}\nPassword: ${created.password}\nLogin: ${loginUrl}`
    navigator.clipboard.writeText(text).then(
      () => alert('Copied to clipboard'),
      () => alert('Could not copy')
    )
  }

  return (
    <div>
      <div className="text-center pt-2 pb-4">
        <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mt-3">
          {created.name} added to {created.department}
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          {created.designation} Â· Employee ID <b className="text-slate-700 font-mono">{created.empId}</b>
        </p>
      </div>

      {createdUser && (
        <>
          <div className="card p-4 space-y-2">
            <Row k="Email" v={created.email} mono />
            <Row
              k="Password"
              v={reveal ? created.password : 'â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢'}
              mono
              right={
                <button
                  className="btn-ghost !py-1 !px-2 text-xs"
                  onClick={() => setReveal((r) => !r)}
                >
                  {reveal ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {reveal ? 'Hide' : 'Reveal'}
                </button>
              }
            />
            <Row k="Login URL" v={loginUrl} mono />
          </div>
          <div className="flex gap-2 mt-3">
            <button className="btn-secondary flex-1" onClick={copyAll}>
              <Copy className="w-4 h-4" /> Copy Credentials
            </button>
          </div>
          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-start gap-2">
            <KeyRound className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              This password is shown <b>only once</b>. Copy it now and share securely with the faculty member.
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function Row({
  k,
  v,
  mono,
  right,
}: {
  k: string
  v: string
  mono?: boolean
  right?: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <div className="text-xs uppercase tracking-wide text-slate-400 font-semibold min-w-[80px]">{k}</div>
      <div className={`flex-1 text-sm text-slate-800 ${mono ? 'font-mono' : ''}`}>{v}</div>
      {right}
    </div>
  )
}
