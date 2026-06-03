import type {
  AcademicBatch,
  Admission,
  Assessment,
  AssignedAsset,
  AttendanceRecord,
  Certificate,
  ClinicalPosting,
  EmployeeDocument,
  ExamResult,
  Faculty,
  Feedback,
  FeeTransaction,
  Internship,
  LMSResource,
  MedicalQualification,
  NMCInspectionRecord,
  Notification,
  PayrollEntry,
  ResearchPublication,
  Role,
  RoomMaster,
  Student,
  StoreDepartment,
  StoreGroup,
  StoreIndent,
  StoreIssue,
  StoreItem,
  StoreLedgerEntry,
  StorePurchase,
  StoreUser,
  StoreVendor,
  SubjectProject,
  TeachingExperience,
  TimetableSlot,
  User,
  YearLevel,
  FeeLedger,
  FeeHead,
  ExamFeeStructure,
  ExamApplication,
  PanelFee,
  ExamAttemptCertificate,
  SanctionedPost,
  StaffActivity,
  ClinicalSession,
  ClinicalUnit,
  InternshipSession,
  FeedbackForm,
  ExamType,
  PracticalBatch,
  AcademicUnit,
  FacultyMonthlyAllocation,
  IAActivity,
  AdmissionDocumentItem,
  AdmissionFeePackage,
  HostelBlock,
  HostelRoom,
  HostelRegistration,
  HostelTransfer,
  HostelFeeRecord,
  HostelAttendance,
  HostelVisitor,
  HostelLeave,
  HostelComplaint,
  MessMenu,
  HostelStaff,
  HostelInventoryItem,
  LibraryBook,
  LibraryIssue,
  LibraryReservation,
  LibraryFine,
  LibraryDigitalResource,
  LibraryMember,
  LibraryVendor,
  LibraryPurchase,
  LibraryLostDamage,
  LibraryAttendance,
} from '@/types'
import type {
  PgAcademicActivity,
  PgAssessment,
  PgAttendanceRecord,
  PgLeaveAdjustment,
  PgBiometricDevice,
  PgCompetencyRecord,
  PgDutyRosterEntry,
  PgExamEligibility,
  PgFacultyEvaluation,
  PgLogbookEntry,
  PgResearchThesis,
  PgResidentProfile,
  PgRotationPosting,
  PgPosting,
  PgAdmissionRecord,
  PgNeetRecord,
  PgJoiningRecord,
  PgDepartmentAllocation,
  PgBatch,
  PgYearProgression,
} from '@/types/pg'
import { buildPgResidentModuleDemo, migrateLegacyJoiningRecord } from './pgResidents'
import {
  ensurePgFacultyLogins,
  ensurePgStudentLogins,
} from './pgUserManagement'
import { buildPgAttendanceDemo } from './pgAttendance'
import { buildPgPostingsDemo } from './pgPostings'
import { buildPgLogbookDemo, migrateLegacyLogbookEntry } from './pgLogbook'
import { buildPgCompetenciesDemo, migrateLegacyCompetencyRecord } from './pgCompetencies'
import {
  buildPgAssessmentsDemo,
  ensurePgAssessmentsMerged,
  migrateLegacyPgAssessment,
} from './pgAssessmentFaculty'
import { buildPgAcademicActivitiesDemo, migrateLegacyAcademicActivity } from './pgAcademicActivities'
import { buildPgResearchThesesDemo, migrateLegacyResearchThesis } from './pgResearchThesis'
import { buildPgExamEligibilityDemo, migrateLegacyExamEligibility } from './pgExamEligibility'
import { isPgStudent } from './pgStudents'
import { ensureStoreExtendedModules } from './storeExtended'

/** Full ERP dataset shape stored in localStorage / Firestore. */
export interface SeedData {
  users: User[]
  students: Student[]
  faculty: Faculty[]
  admissions: Admission[]
  admissionFeePackages: AdmissionFeePackage[]
  fees: FeeTransaction[]
  timetable: TimetableSlot[]
  attendance: AttendanceRecord[]
  results: ExamResult[]
  subjectProjects: SubjectProject[]
  assessments: Assessment[]
  certificates: Certificate[]
  internships: Internship[]
  postings: ClinicalPosting[]
  payroll: PayrollEntry[]
  store: StoreItem[]
  storeDepartments: StoreDepartment[]
  storeGroups: StoreGroup[]
  storeVendors: StoreVendor[]
  storeUsers: StoreUser[]
  storeItems: StoreItem[]
  storePurchases: StorePurchase[]
  storeIndents: StoreIndent[]
  storeIssues: StoreIssue[]
  storeLedger: StoreLedgerEntry[]
  storeTransfers?: import('@/types/store').StoreTransfer[]
  storeReturns?: import('@/types/store').StoreReturn[]
  storeAssets?: import('@/types/store').StoreAsset[]
  storeBatches?: import('@/types/store').StoreBatchLot[]
  storeBudgets?: import('@/types/store').StoreBudgetLine[]
  storeAudits?: import('@/types/store').StoreAuditRecord[]
  storeRequisitions?: import('@/types/store').StorePurchaseRequisition[]
  storeGRNs?: import('@/types/store').StoreGRN[]
  storeLabInventory?: import('@/types/store').StoreLabInventory[]
  storeDisposals?: import('@/types/store').StoreDisposalRecord[]
  storeCompliance?: import('@/types/store').StoreComplianceDoc[]
  storeMonthlyExpenditure?: import('@/types/store').StoreMonthlyExpenditure[]
  feedback: Feedback[]
  feedbackForms: FeedbackForm[]
  feeLedgers: FeeLedger[]
  feeHeads: FeeHead[]
  examFeeStructures: ExamFeeStructure[]
  examApplications: ExamApplication[]
  panelFees: PanelFee[]
  examAttemptCertificates: ExamAttemptCertificate[]
  sanctionedPosts: SanctionedPost[]
  staffActivities: StaffActivity[]
  clinicalSessions: ClinicalSession[]
  clinicalUnits: ClinicalUnit[]
  iaActivities: IAActivity[]
  practicalBatches: PracticalBatch[]
  academicUnits: AcademicUnit[]
  facultyMonthlyAllocations: FacultyMonthlyAllocation[]
  lms: LMSResource[]
  notifications: Notification[]
  clinicalDepartments: string[]
  clinicalBatches: string[]
  internshipDepartments: string[]
  internshipBatches: string[]
  internshipSessions: InternshipSession[]
  hostelBlocks: HostelBlock[]
  hostelRooms: HostelRoom[]
  hostelRegistrations: HostelRegistration[]
  hostelTransfers: HostelTransfer[]
  hostelFees: HostelFeeRecord[]
  hostelAttendance: HostelAttendance[]
  hostelVisitors: HostelVisitor[]
  hostelLeaves: HostelLeave[]
  hostelComplaints: HostelComplaint[]
  messMenus: MessMenu[]
  hostelStaff: HostelStaff[]
  hostelInventory: HostelInventoryItem[]
  libraryBooks: LibraryBook[]
  libraryMembers: LibraryMember[]
  libraryIssues: LibraryIssue[]
  libraryReservations: LibraryReservation[]
  libraryFines: LibraryFine[]
  libraryDigital: LibraryDigitalResource[]
  libraryVendors: LibraryVendor[]
  libraryPurchases: LibraryPurchase[]
  libraryLostDamage: LibraryLostDamage[]
  libraryAttendance: LibraryAttendance[]
  pgResidents: PgResidentProfile[]
  pgAdmissions: PgAdmissionRecord[]
  pgNeetRecords: PgNeetRecord[]
  pgJoiningRecords: PgJoiningRecord[]
  pgDepartmentAllocations: PgDepartmentAllocation[]
  pgBatches: PgBatch[]
  pgYearProgressions: PgYearProgression[]
  pgAttendance: PgAttendanceRecord[]
  pgLeaveAdjustments: PgLeaveAdjustment[]
  pgBiometricDevices: PgBiometricDevice[]
  pgDutyRosters: PgDutyRosterEntry[]
  pgRotationPostings: PgRotationPosting[]
  pgPostings: PgPosting[]
  pgLogbookEntries: PgLogbookEntry[]
  pgCompetencies: PgCompetencyRecord[]
  pgAssessments: PgAssessment[]
  pgFacultyEvaluations: PgFacultyEvaluation[]
  pgAcademicActivities: PgAcademicActivity[]
  pgResearchTheses: PgResearchThesis[]
  pgExamEligibility: PgExamEligibility[]
  departments: string[]
  years: YearLevel[]
  batches: AcademicBatch[]
  rooms: RoomMaster[]
}

const ADMISSION_DOC_NAMES = [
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

function defaultAdmissionDocuments(verifiedCount: number): AdmissionDocumentItem[] {
  return ADMISSION_DOC_NAMES.map((name, i) => ({
    name,
    status: i < verifiedCount ? 'Verified' : i < verifiedCount + 2 ? 'Uploaded' : 'Pending',
    uploadedAt: i < verifiedCount + 2 ? dateMinusDays(between(1, 30)) : undefined,
  }))
}
import { getAllowedSubjectsForYear, isClinicalDepartment, canonicalDepartmentForSubject, INTERNSHIP_CRMI_ROTATIONS, internshipDurationToDays } from './academic'
import { rebuildAcademicUnitsFromCohortSizes } from './batches'

/** MBBS batch master rows (sizes per handwritten intake plan). */
export function defaultAcademicBatches(): AcademicBatch[] {
  return [
    { id: 'BATCH-1', name: 'Batch 1', cohortSizes: [60, 60, 60, 60], academicYearLabel: '2024–28' },
    { id: 'BATCH-2', name: 'Batch 2', cohortSizes: [120, 120], academicYearLabel: '2023–27' },
    { id: 'BATCH-3', name: 'Batch 3', cohortSizes: [245], academicYearLabel: '2022–26' },
  ]
}

/** Room master — linked from timetable / allocation modules. */
export function defaultRoomMasters(): RoomMaster[] {
  return [
    { id: 'RM-LH1', name: 'Lecture Hall 1', building: 'Academic Block A', capacity: 180, type: 'Lecture Hall' },
    { id: 'RM-LH2', name: 'Lecture Hall 2', building: 'Academic Block A', capacity: 120, type: 'Lecture Hall' },
    { id: 'RM-DH', name: 'Dissection Hall A', building: 'Anatomy Wing', capacity: 60, type: 'Laboratory' },
    { id: 'RM-PATH-LAB', name: 'Pathology Lab', building: 'Para-clinical Block', capacity: 90, type: 'Laboratory' },
    { id: 'RM-SKILLS', name: 'Clinical Skills Lab', building: 'Hospital Annex', capacity: 40, type: 'Clinical Skills' },
    { id: 'RM-SEM1', name: 'Seminar Room 101', building: 'Academic Block B', capacity: 24, type: 'Seminar' },
  ]
}

function applyHandwrittenStudentCleanups(students: Student[]) {
  const phase1 = getAllowedSubjectsForYear('1st Year')
  for (const s of students) {
    // Keep this named demo student in Phase I (MBBS 1st Year), never internship.
    if (s.name.trim() === 'Rohit Deshmukh') {
      s.year = '1st Year'
      if (!phase1.includes(s.department)) {
        s.department = phase1[parseInt(s.id.replace(/\D+/g, '') || '0', 10) % phase1.length]!
      }
      if (s.subjectAlloted && !phase1.includes(s.subjectAlloted)) {
        s.subjectAlloted = s.department
      }
      continue
    }
  }
  for (let i = students.length - 1; i >= 0; i--) {
    const s = students[i]!
    if (s.name === 'Rohan Reddy' && s.department === 'Microbiology') {
      students.splice(i, 1)
    }
  }
}

function sanitizeInternshipHospitals(rows: Internship[]) {
  for (const row of rows) {
    const h = row.hospital?.trim().toLowerCase()
    if (h === 'hospital') row.hospital = 'JJM General Hospital'
  }
}

function markClinicalFacultyInternshipPermit(faculty: Faculty[]) {
  let n = 0
  for (const f of faculty) {
    if (!isClinicalDepartment(f.department)) continue
    if (f.isPrincipal || f.isHOD) continue
    if (n >= 4) break
    f.permittedForInternship = true
    n++
  }
}

const DEPARTMENTS = [
  'Anatomy',
  'Physiology',
  'Biochemistry',
  'Pathology',
  'Microbiology',
  'Pharmacology',
  'Community Medicine',
  'Forensic Medicine',
  'ENT',
  'Ophthalmology',
  'General Medicine',
  'General Surgery',
  'OBG',
  'Obstetrics & Gynaecology',
  'Paediatrics',
]

// MBBS structure: 1st → 4th year + 1 year of compulsory rotating internship.
// `Final Year` is intentionally omitted — it is a legacy alias of `4th Year`
// and is no longer generated. See `PHASE_BY_YEAR` in `academic.ts`.
const YEAR_LEVELS: YearLevel[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Internship',
]

const FIRST_NAMES = [
  'Aarav',
  'Aditya',
  'Ananya',
  'Arjun',
  'Diya',
  'Ishaan',
  'Kavya',
  'Krishna',
  'Meera',
  'Nikhil',
  'Priya',
  'Rahul',
  'Riya',
  'Rohan',
  'Sanya',
  'Siddharth',
  'Tanvi',
  'Vihaan',
  'Yash',
  'Zara',
  'Pranav',
  'Shreya',
  'Karthik',
  'Divya',
  'Rohit',
  'Swathi',
  'Vikram',
  'Neha',
]
const LAST_NAMES = [
  'Sharma',
  'Patel',
  'Kumar',
  'Singh',
  'Reddy',
  'Rao',
  'Iyer',
  'Shah',
  'Gowda',
  'Nair',
  'Menon',
  'Pillai',
  'Joshi',
  'Verma',
  'Gupta',
  'Hegde',
  'Deshmukh',
  'Naidu',
  'Pai',
  'Prabhu',
]

let seededRandom = 42
function rand() {
  seededRandom = (seededRandom * 9301 + 49297) % 233280
  return seededRandom / 233280
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)]
}
function between(min: number, max: number) {
  return Math.floor(rand() * (max - min + 1)) + min
}
function dateMinusDays(days: number) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString().slice(0, 10)
}
function dateAddDays(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function buildName() {
  return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`
}

/** Affiliated / training sites shown in Internship module (demo). */
const DEMO_CRMI_HOSPITALS = [
  'JJMMC Teaching Hospital — Bapuji Campus',
  'JJM Medical College Hospital (JJMMC)',
  'District Hospital & Trauma Centre, Davangere',
  'ESI Model Hospital, Davangere',
  'Rural Health Training Centre — CHC Annexe',
  'Women & Child Health Institute (Affiliated)',
] as const

// Departments to choose from when a student is on internship (CRMI rotates
// through every clinical discipline).
const INTERNSHIP_ROTATIONS = [
  'General Medicine',
  'General Surgery',
  'OBG',
  'Paediatrics',
  'Community Medicine',
  'ENT',
  'Ophthalmology',
]

function buildStudents(count: number): Student[] {
  const students: Student[] = []
  for (let i = 0; i < count; i++) {
    const name = buildName()
    const year = pick(YEAR_LEVELS)
    // A student's department reflects the discipline they are currently
    // posted under in their phase. This keeps the rest of the app coherent:
    // year-filtered subject lists, department dashboards, mentor mappings
    // all line up with the MBBS phase structure.
    //   1st Year → Anatomy / Physiology / Biochemistry / Community Medicine
    //   2nd Year → Pathology / Microbiology / Pharmacology
    //   3rd Year → Community Medicine / Forensic Medicine / ENT / Ophthalmology
    //   4th Year → General Medicine / General Surgery / OBG / Paediatrics
    //   Internship → any clinical rotation
    const phaseSubjects = getAllowedSubjectsForYear(year)
    const department =
      year === 'Internship' ? pick(INTERNSHIP_ROTATIONS) : pick(phaseSubjects)
    const totalFees = between(150000, 450000)
    const paid = between(0, totalFees)
    students.push({
      id: `STU${String(i + 1).padStart(4, '0')}`,
      rollNo: `MBBS${String(year.charAt(0))}${String(i + 1).padStart(3, '0')}`,
      name,
      email: name.toLowerCase().replace(' ', '.') + '@jjmmc.edu.in',
      phone: `+91 ${between(7000000000, 9999999999)}`,
      year,
      department,
      admissionDate: dateMinusDays(between(30, 1500)),
      dob: `200${between(0, 5)}-${String(between(1, 12)).padStart(2, '0')}-${String(between(1, 28)).padStart(2, '0')}`,
      gender: pick(['Male', 'Female', 'Female', 'Male']),
      bloodGroup: pick(['A+', 'B+', 'O+', 'AB+', 'A-', 'O-', 'B-']),
      address: `${between(1, 500)}, ${pick(['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Davangere'])}, Karnataka`,
      parentName: buildName(),
      parentPhone: `+91 ${between(7000000000, 9999999999)}`,
      status: 'Active',
      feesDue: totalFees - paid,
      feesPaid: paid,
      mentor: `FAC${String(between(1, 40)).padStart(4, '0')}`,
      documentsVerified: rand() > 0.15,
      batch: pick(['Batch 1', 'Batch 2', 'Batch 3']),
    })
  }
  return students
}

/** Postgraduate residents (MD/MS/DM/MCh) — managed in the PG Students module, not MBBS directory. */
export function buildPgStudents(): Student[] {
  const programs: { course: string; departments: string[] }[] = [
    { course: 'MD', departments: ['General Medicine', 'Pathology', 'Paediatrics'] },
    { course: 'MS', departments: ['General Surgery', 'OBG', 'Orthopaedics'] },
    { course: 'DM', departments: ['General Medicine'] },
    { course: 'MCh', departments: ['General Surgery'] },
  ]
  const out: Student[] = []
  let i = 0
  for (const prog of programs) {
    for (const department of prog.departments) {
      for (let pgYear = 1; pgYear <= 2; pgYear++) {
        i++
        const name = buildName()
        const slug = name.toLowerCase().replace(/\s+/g, '.')
        out.push({
          id: `PG${String(i).padStart(4, '0')}`,
          rollNo: `PG${prog.course}${String(i).padStart(3, '0')}`,
          name,
          email: i === 1 ? 'pg.student@jjmmc.edu.in' : `pg.${slug}.${i}@jjmmc.edu.in`,
          phone: `+91 ${between(7000000000, 9999999999)}`,
          year: 'Internship',
          department,
          admissionDate: dateMinusDays(between(60, 900)),
          dob: `199${between(0, 8)}-${String(between(1, 12)).padStart(2, '0')}-${String(between(1, 28)).padStart(2, '0')}`,
          gender: pick(['Male', 'Female']),
          bloodGroup: pick(['A+', 'B+', 'O+', 'AB+']),
          address: `${between(1, 500)}, Bangalore, Karnataka`,
          parentName: buildName(),
          parentPhone: `+91 ${between(7000000000, 9999999999)}`,
          status: 'Active',
          feesDue: between(0, 50000),
          feesPaid: between(100000, 400000),
          documentsVerified: true,
          courseType: prog.course,
          batch: `PG ${prog.course} 2024`,
          seatAlloted: `PG Year ${pgYear}`,
        })
      }
    }
  }
  return out
}

/** Build one student row per admission-batch cohort slot; roll numbers are sequential within each batch. */
function buildStudentsForAdmissionBatches(batches: AcademicBatch[]): Student[] {
  const students: Student[] = []
  const batchYears: YearLevel[] = ['1st Year', '2nd Year', '3rd Year']
  let globalIdx = 0

  for (let bi = 0; bi < batches.length; bi++) {
    const batch = batches[bi]!
    const year = batchYears[bi] ?? '1st Year'
    const phaseSubjects = getAllowedSubjectsForYear(year)
    const batchTag = batch.name.replace(/\s+/g, '')
    let rollSeq = 0

    for (const cohortSize of batch.cohortSizes) {
      for (let i = 0; i < cohortSize; i++) {
        globalIdx++
        rollSeq++
        const name = buildName()
        const department =
          year === 'Internship' ? pick(INTERNSHIP_ROTATIONS) : pick(phaseSubjects)
        const totalFees = between(150000, 450000)
        const paid = between(0, totalFees)
        students.push({
          id: `STU${String(globalIdx).padStart(4, '0')}`,
          rollNo: `${batchTag}-${String(rollSeq).padStart(4, '0')}`,
          name,
          email: name.toLowerCase().replace(/\s+/g, '.') + '@jjmmc.edu.in',
          phone: `+91 ${between(7000000000, 9999999999)}`,
          year,
          department,
          admissionDate: dateMinusDays(between(30, 1500)),
          dob: `200${between(0, 5)}-${String(between(1, 12)).padStart(2, '0')}-${String(between(1, 28)).padStart(2, '0')}`,
          gender: pick(['Male', 'Female', 'Female', 'Male']),
          bloodGroup: pick(['A+', 'B+', 'O+', 'AB+', 'A-', 'O-', 'B-']),
          address: `${between(1, 500)}, ${pick(['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Davangere'])}, Karnataka`,
          parentName: buildName(),
          parentPhone: `+91 ${between(7000000000, 9999999999)}`,
          status: 'Active',
          feesDue: totalFees - paid,
          feesPaid: paid,
          mentor: `FAC${String(between(1, 40)).padStart(4, '0')}`,
          documentsVerified: rand() > 0.15,
          batch: batch.name,
        })
      }
    }
  }
  return students
}

// ── Lookup arrays used exclusively by buildFaculty ──

const MEDICAL_COLLEGES = [
  'Bangalore Medical College',
  'Mysore Medical College',
  'JSS Medical College, Mysuru',
  'Kasturba Medical College, Manipal',
  'SDM College of Medical Sciences, Dharwad',
  'KIMS, Hubli',
  'AIMS, Bellary',
  'VIMS, Bangalore',
  'M.S. Ramaiah Medical College',
  'St. Johns Medical College, Bangalore',
]

const MEDICAL_SKILLS = [
  'Clinical Teaching',
  'Curriculum Design',
  'Research Methodology',
  'Medical Ethics',
  'Basic Life Support',
  'OSCE Examiner',
  'Simulation Training',
  'Community Health',
  'Evidence Based Medicine',
  'Biostatistics',
]

const HOD_NAMES = [
  'Dr. Ramesh Kumar',
  'Dr. Suresh Patil',
  'Dr. Meena Rao',
  'Dr. Vijay Hegde',
  'Dr. Lakshmi Devi',
  'Dr. Prakash Joshi',
  'Dr. Kavitha Nair',
  'Dr. Arun Gowda',
]

const BANK_NAMES = [
  'State Bank of India',
  'Canara Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'Union Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
]

const JOURNAL_NAMES = [
  'Indian Journal of Medical Research',
  'Journal of the Association of Physicians of India',
  'Indian Journal of Surgery',
  'Indian Pediatrics',
  'Journal of Postgraduate Medicine',
  'Indian Journal of Pathology and Microbiology',
  'Indian Journal of Pharmacology',
  'Journal of Anatomy Society of India',
  'Indian Journal of Community Medicine',
  'Journal of Clinical and Diagnostic Research',
  'BMJ Case Reports',
  'Lancet Regional Health – Southeast Asia',
  'National Medical Journal of India',
  'Indian Journal of Ophthalmology',
  'Journal of Obstetrics and Gynaecology of India',
]

const RESEARCH_TITLES = [
  'Prevalence of metabolic syndrome in rural Karnataka',
  'A retrospective study of neonatal sepsis outcomes',
  'Histopathological patterns of breast carcinoma',
  'Effectiveness of simulation-based training in MBBS curriculum',
  'Antibiotic resistance patterns in urinary tract infections',
  'Role of laparoscopy in acute abdomen management',
  'Comparative study of volatile anaesthetics in geriatric patients',
  'Assessment of thyroid dysfunction in pregnancy',
  'Clinico-epidemiological study of dengue fever',
  'Impact of competency-based education on clinical skills',
  'Morphometric analysis of foramen magnum in South Indian skulls',
  'Prevalence of refractive errors among medical students',
  'Evaluation of FNAC in diagnosis of thyroid nodules',
  'Pattern of organophosphorus poisoning in emergency medicine',
  'Study of lipid profile in type 2 diabetes mellitus patients',
  'Awareness of biomedical waste management among HCWs',
  'Outcome analysis of caesarean section deliveries',
  'Correlation of BMI with pulmonary function tests',
]

function buildFaculty(count: number): Faculty[] {
  const list: Faculty[] = []
  for (let i = 0; i < count; i++) {
    const name = buildName()
    const department = pick(DEPARTMENTS)
    const designation = pick([
      'Professor',
      'Associate Professor',
      'Assistant Professor',
      'Lecturer',
      'Tutor',
    ])

    // Split name into parts for firstName / middleName / lastName
    const nameParts = name.split(' ')
    const firstName = nameParts[0] || name
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1]! : ''
    const middleName = nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : ''

    const gender: 'Male' | 'Female' = pick(['Male', 'Female'])
    const email = name.toLowerCase().replace(' ', '.') + '@jjmmc.edu.in'
    const salary = between(60000, 250000)
    const experience = between(2, 30)
    const joinDate = dateMinusDays(between(365, 7000))
    const phone = `+91 ${between(7000000000, 9999999999)}`
    const bankAccount = String(between(10000000000, 99999999999))
    const pan = 'ABCDE' + between(1000, 9999) + 'F'
    const publications = between(0, 45)
    const isSenior = designation === 'Professor' || designation === 'Associate Professor'
    const isVerySenior = designation === 'Professor'

    // ── Section 6: Education (MedicalQualification[]) ──
    const educationDetails: MedicalQualification[] = []
    // All faculty have MBBS
    educationDetails.push({
      degree: 'MBBS',
      subject: 'Medicine',
      year: String(between(1985, 2010)),
      college: pick(MEDICAL_COLLEGES),
      registrationNo: `KMC-${between(10000, 99999)}`,
      stateMedicalCouncil: 'Karnataka Medical Council',
    })
    // Senior faculty get MD or MS
    if (isSenior || experience > 8) {
      const pgDegree = pick(['MD', 'MS'])
      educationDetails.push({
        degree: pgDegree,
        subject: department,
        year: String(between(1990, 2015)),
        college: pick(MEDICAL_COLLEGES),
        registrationNo: `KMC-PG-${between(10000, 99999)}`,
        stateMedicalCouncil: 'Karnataka Medical Council',
      })
    }
    // Very senior faculty may also have DM/MCh or PhD
    if (isVerySenior && rand() > 0.4) {
      const superDegree = pick(['DM', 'MCh', 'PhD'])
      educationDetails.push({
        degree: superDegree,
        subject: department,
        year: String(between(2000, 2020)),
        college: pick(MEDICAL_COLLEGES),
        registrationNo: `KMC-SS-${between(10000, 99999)}`,
        stateMedicalCouncil: 'Karnataka Medical Council',
      })
    }
    // Occasionally add an extra fellowship
    if (rand() > 0.8) {
      educationDetails.push({
        degree: 'Fellowship',
        subject: pick(['Critical Care', 'Neonatology', 'Endoscopy', 'Trauma Surgery']),
        year: String(between(2005, 2022)),
        college: pick(MEDICAL_COLLEGES),
        registrationNo: `FEL-${between(1000, 9999)}`,
        stateMedicalCouncil: 'Karnataka Medical Council',
      })
    }

    // ── Section 8: Documents (EmployeeDocument[]) ──
    const docTypes = [
      'Aadhaar Card',
      'PAN Card',
      'Resume',
      'Degree Certificate',
      'Experience Letter',
      'Bank Passbook',
      'Passport Photo',
      'Offer Letter',
    ]
    const documents: EmployeeDocument[] = docTypes.map((dt) => ({
      type: dt,
      status: pick<EmployeeDocument['status']>(['Uploaded', 'Uploaded', 'Uploaded', 'Verified', 'Verified', 'Pending']),
      fileName: `${dt.toLowerCase().replace(/ /g, '_')}_${firstName.toLowerCase()}.pdf`,
      uploadedAt: dateMinusDays(between(30, 500)),
    }))

    // ── Section 11: Assets (AssignedAsset[]) ──
    const assetPool: { type: string; idPrefix: string }[] = [
      { type: 'Laptop', idPrefix: 'LAP' },
      { type: 'Mobile Device', idPrefix: 'MOB' },
      { type: 'SIM Number', idPrefix: 'SIM' },
      { type: 'ID Card', idPrefix: 'IDC' },
    ]
    const numAssets = between(2, 4)
    const assignedAssets: AssignedAsset[] = []
    const usedAssetTypes = new Set<string>()
    for (let a = 0; a < numAssets; a++) {
      let asset = assetPool[a % assetPool.length]!
      if (usedAssetTypes.has(asset.type)) continue
      usedAssetTypes.add(asset.type)
      assignedAssets.push({
        type: asset.type,
        identifier: `${asset.idPrefix}-${between(1000, 9999)}`,
        assignedDate: dateMinusDays(between(30, 800)),
      })
    }

    // ── Teaching Experience ──
    const teachingExperience: TeachingExperience[] = []
    if (isVerySenior) {
      // Professor gets Asst Prof + Assoc Prof + Professor rows
      teachingExperience.push({
        designation: 'Assistant Professor',
        department,
        institution: pick(MEDICAL_COLLEGES),
        from: dateMinusDays(between(4000, 6000)),
        to: dateMinusDays(between(2500, 3999)),
        totalYears: between(3, 6),
        totalMonths: between(0, 11),
      })
      teachingExperience.push({
        designation: 'Associate Professor',
        department,
        institution: pick(MEDICAL_COLLEGES),
        from: dateMinusDays(between(2000, 2499)),
        to: dateMinusDays(between(800, 1999)),
        totalYears: between(3, 5),
        totalMonths: between(0, 11),
      })
      teachingExperience.push({
        designation: 'Professor',
        department,
        institution: 'JJMMC, Davangere',
        from: dateMinusDays(between(365, 799)),
        to: dateMinusDays(0),
        totalYears: between(2, 8),
        totalMonths: between(0, 11),
      })
    } else if (designation === 'Associate Professor') {
      teachingExperience.push({
        designation: 'Assistant Professor',
        department,
        institution: pick(MEDICAL_COLLEGES),
        from: dateMinusDays(between(2500, 4500)),
        to: dateMinusDays(between(1200, 2499)),
        totalYears: between(3, 6),
        totalMonths: between(0, 11),
      })
      teachingExperience.push({
        designation: 'Associate Professor',
        department,
        institution: 'JJMMC, Davangere',
        from: dateMinusDays(between(365, 1199)),
        to: dateMinusDays(0),
        totalYears: between(2, 5),
        totalMonths: between(0, 11),
      })
    } else {
      // Assistant Professor / Lecturer / Tutor get one row
      teachingExperience.push({
        designation: designation,
        department,
        institution: 'JJMMC, Davangere',
        from: joinDate,
        to: dateMinusDays(0),
        totalYears: Math.min(experience, between(1, 6)),
        totalMonths: between(0, 11),
      })
    }

    // ── Resident Experience ──
    const residentExperience: TeachingExperience[] = []
    const numResidentRows = between(1, 2)
    for (let r = 0; r < numResidentRows; r++) {
      const resDes = pick(['Junior Resident', 'Senior Resident', 'Tutor'])
      residentExperience.push({
        designation: resDes,
        department,
        institution: pick(MEDICAL_COLLEGES),
        from: dateMinusDays(between(5000, 8000)),
        to: dateMinusDays(between(4000, 4999)),
        totalYears: between(1, 3),
        totalMonths: between(0, 11),
      })
    }

    // ── NMC Inspections (senior faculty only) ──
    const nmcInspections: NMCInspectionRecord[] = []
    if (isSenior && rand() > 0.3) {
      const numNmc = between(1, 2)
      for (let n = 0; n < numNmc; n++) {
        nmcInspections.push({
          designation,
          subject: department,
          college: pick(MEDICAL_COLLEGES),
          dates: `${dateMinusDays(between(180, 1500))} to ${dateMinusDays(between(1, 179))}`,
        })
      }
    }

    // ── Research Publications ──
    const numPubs = between(2, 8)
    const researchPublications: ResearchPublication[] = []
    for (let p = 0; p < numPubs; p++) {
      researchPublications.push({
        title: pick(RESEARCH_TITLES),
        journal: pick(JOURNAL_NAMES),
        year: String(between(2005, 2025)),
        volume: `Vol. ${between(1, 60)}, Issue ${between(1, 12)}`,
        issn: `${between(1000, 9999)}-${between(1000, 9999)}`,
        role: pick(['First Author', 'Co-Author', 'Corresponding Author', 'Second Author']),
      })
    }
    // Publication counts by career stage
    const publicationsAsAssistant = between(0, 8)
    const publicationsAsAssociate = isSenior ? between(2, 15) : 0
    const publicationsAsProfessor = isVerySenior ? between(3, 20) : 0

    const maritalStatus = pick(['Married', 'Married', 'Married', 'Single', 'Widowed'])

    // ── Payroll extended values ──
    const basicSalary = Math.floor(salary * 0.5)
    const hra = Math.floor(salary * 0.2)
    const specialAllowance = Math.floor(salary * 0.1)
    const esiApplicable = rand() > 0.5

    list.push({
      id: `FAC${String(i + 1).padStart(4, '0')}`,
      empId: `EMP${String(1000 + i)}`,
      name,
      email,
      phone,
      department,
      designation,
      qualification: pick(['MBBS, MD', 'MBBS, MS', 'MBBS, MD, DM', 'MBBS, MS, MCh', 'MBBS, PhD']),
      experience,
      joinDate,
      dob: `19${between(60, 90)}-${String(between(1, 12)).padStart(2, '0')}-${String(between(1, 28)).padStart(2, '0')}`,
      gender,
      address: `${between(1, 500)}, ${pick(['Bangalore', 'Davangere', 'Hubli', 'Mangalore'])}`,
      bankAccount,
      ifsc: 'SBIN000' + between(1000, 9999),
      pan,
      salary,
      status: 'Active',
      assignedYears: [pick(YEAR_LEVELS), pick(YEAR_LEVELS)].filter((v, idx, a) => a.indexOf(v) === idx),
      mentorFor: [],
      publications,
      isHOD: i < 14 && i === 0,
      isPrincipal: false,

      // ── Section 1: Basic Employee Information (extended) ──
      employeeCode: `JJMMC-${String(1000 + i).padStart(5, '0')}`,
      firstName,
      middleName: middleName || undefined,
      lastName,
      bloodGroup: pick(['A+', 'B+', 'O+', 'AB+', 'A-', 'O-', 'B-', 'AB-']),
      maritalStatus,
      nationality: 'Indian',
      aadhaarNumber: `${between(1000, 9999)} ${between(1000, 9999)} ${between(1000, 9999)}`,
      passportNumber: rand() > 0.6 ? `P${between(1000000, 9999999)}` : undefined,

      // ── Section 2: Contact Information (extended) ──
      alternateMobile: `+91 ${between(7000000000, 9999999999)}`,
      emergencyContactName: buildName(),
      emergencyContactNumber: `+91 ${between(7000000000, 9999999999)}`,
      presentAddress: `#${between(1, 999)}, ${pick(['MG Road', 'PJ Extension', 'Vidyanagar', 'SS Layout', 'Saraswathipuram', 'Ashok Nagar'])}, Davangere`,
      permanentAddress: `#${between(1, 999)}, ${pick(['Jayanagar', 'Rajajinagar', 'JP Nagar', 'Basavanagudi', 'Malleshwaram', 'Vijayanagar'])}, ${pick(['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Davangere'])}`,
      city: 'Davangere',
      state: 'Karnataka',
      country: 'India',
      pinCode: `57700${between(1, 9)}`,

      // ── Section 3: Employment Details (extended) ──
      companyName: 'JJMMC',
      branch: 'Main Campus',
      employeeType: pick(['Regular', 'Regular', 'Regular', 'Contract', 'Visiting']),
      employmentStatus: pick(['Active', 'Active', 'Active', 'Probation', 'Notice Period']),
      confirmationDate: dateMinusDays(between(180, 5000)),
      reportingManager: pick(HOD_NAMES),
      workLocation: 'Davangere',
      shift: 'General',
      weeklyOff: 'Sunday',
      noticePeriod: '3 Months',
      probationPeriod: '1 Year',

      // ── Section 4: Payroll Extended ──
      salaryStructure: pick(['CTC Based', 'Gross Based', 'UGC Pay Scale']),
      basicSalary,
      hra,
      specialAllowance,
      pfApplicable: true,
      pfNumber: `KA/BLR/${between(10000, 99999)}/${between(100, 999)}`,
      esiApplicable,
      esiNumber: esiApplicable ? `${between(10000000, 99999999)}00${between(1000, 9999)}` : undefined,
      uanNumber: `1001${between(10000000, 99999999)}`,
      professionalTax: 200,
      tdsApplicable: salary > 100000,
      bankName: pick(BANK_NAMES),
      branchName: pick(['Davangere Main', 'Davangere PJ Extension', 'Davangere MCC B Block', 'Harihar Road']),
      paymentMode: pick(['Bank Transfer', 'Bank Transfer', 'Bank Transfer', 'Cheque']),

      // ── Section 5: Attendance & Biometric ──
      attendanceType: 'Biometric',
      biometricId: `BIO-${String(i + 1).padStart(5, '0')}`,
      faceRecognitionEnabled: rand() > 0.4,
      gpsTrackingEnabled: rand() > 0.6,
      geoFencingEnabled: rand() > 0.5,
      allowedRadius: 200,
      deviceId: `DEV-${between(10000, 99999)}`,
      shiftTiming: '09:00 - 17:00',
      overtimeEligible: rand() > 0.7,

      // ── Section 6 & 7: Education & Experience ──
      educationDetails,
      previousCompany: pick(MEDICAL_COLLEGES),
      previousDesignation: pick(['Senior Resident', 'Junior Resident', 'Assistant Professor', 'Tutor', 'Lecturer']),
      skills: [pick(MEDICAL_SKILLS), pick(MEDICAL_SKILLS), pick(MEDICAL_SKILLS)]
        .filter((v, idx, a) => a.indexOf(v) === idx)
        .join(', '),

      // ── Section 8: Documents ──
      documents,

      // ── Section 9: System & Login ──
      username: email.split('@')[0],
      portalAccess: true,
      mobileAppAccess: true,
      loginRole: designation === 'Professor' ? 'Senior Faculty' : designation === 'Associate Professor' ? 'Faculty' : 'Junior Faculty',
      loginPermissions: isSenior ? 'Full Access' : 'Standard Access',
      lastLogin: dateMinusDays(between(0, 30)),

      // ── Section 10: Leave Management ──
      casualLeaveBalance: between(0, 12),
      sickLeaveBalance: between(0, 12),
      earnedLeaveBalance: between(0, 30),
      maternityLeave: gender === 'Female' ? 180 : undefined,
      leaveApprover: pick(HOD_NAMES),

      // ── Section 11: Assets Assigned ──
      assignedAssets,

      // ── Section 12: Performance ──
      kpiRating: Number((between(25, 50) / 10).toFixed(1)),
      lastAppraisalDate: dateMinusDays(between(30, 365)),
      promotionStatus: pick(['Due', 'Not Due', 'Under Review', 'Promoted', 'Not Due']),
      trainingCompleted: pick([
        'Basic Life Support (BLS)',
        'ATLS Certification',
        'Faculty Development Programme',
        'Research Methodology Workshop',
        'Medical Education Technology',
        'NAAC Awareness Programme',
        'CME on Clinical Skills',
      ]),

      // ── Medical-specific: Teaching experience, NMC, Research ──
      teachingExperience,
      residentExperience,
      nmcInspections: nmcInspections.length > 0 ? nmcInspections : undefined,
      researchPublications,
      publicationsAsAssistant,
      publicationsAsAssociate,
      publicationsAsProfessor,

      spouseName: maritalStatus === 'Married' && rand() > 0.15 ? buildName() : undefined,
      spouseOccupation: rand() > 0.5 ? pick(['Doctor', 'Engineer', 'Teacher', 'Homemaker', 'Business']) : undefined,
      fatherName: `Mr. ${buildName().split(' ').slice(-1)[0] || 'Kumar'}`,
      motherName: `Mrs. ${buildName().split(' ').slice(-1)[0] || 'Devi'}`,
      dependents:
        rand() > 0.35
          ? Array.from({ length: between(1, 2) }, () => ({
              name: buildName(),
              relation: pick(['Son', 'Daughter'] as const),
              dob: `20${between(0, 15)}-${String(between(1, 12)).padStart(2, '0')}-${String(between(1, 28)).padStart(2, '0')}`,
            }))
          : undefined,
      dissertationTitle:
        isVerySenior || (isSenior && rand() > 0.4)
          ? pick([
              'Study of clinical outcomes in rural Karnataka',
              'Molecular markers in tropical infectious diseases',
              'Assessment of teaching methods in MBBS curriculum',
              'Epidemiological survey of diabetes mellitus',
            ])
          : undefined,
      dissertationGuide: isSenior ? `Dr. ${buildName()}` : undefined,
      dissertationStatus: isVerySenior
        ? 'Awarded'
        : isSenior
          ? pick(['Awarded', 'Submitted'])
          : rand() > 0.7
            ? 'In Progress'
            : undefined,
    })
  }
  if (list[0]) {
    list[0].isPrincipal = true
    list[0].designation = 'Principal'
  }
  // mark an HOD per department
  const seen = new Set<string>()
  for (const f of list) {
    if (!seen.has(f.department) && !f.isPrincipal) {
      f.isHOD = true
      seen.add(f.department)
    }
  }
  return list
}

function buildAdmissions(count: number): Admission[] {
  const out: Admission[] = []
  for (let i = 0; i < count; i++) {
    const name = buildName()
    const uploaded = between(5, 10)
    const verified = between(0, uploaded)
    const status = pick<Admission['status']>([
      'Pending',
      'Under Review',
      'Approved',
      'Rejected',
      'Enrolled',
    ])
    out.push({
      id: `ADM${String(i + 1).padStart(4, '0')}`,
      applicationNo: `APP2025${String(1000 + i)}`,
      name,
      email: name.toLowerCase().replace(' ', '.') + '@gmail.com',
      phone: `+91 ${between(7000000000, 9999999999)}`,
      course: 'MBBS',
      appliedOn: dateMinusDays(between(1, 120)),
      status,
      documentsUploaded: uploaded,
      documentsVerified: verified,
      documentChecklist: defaultAdmissionDocuments(verified),
      feePackage: pick(['MBBS 2025-26', 'Management Quota', 'Government Quota', 'NRI Quota']),
      paymentStatus: pick(['Pending', 'Paid', 'Partial']),
      remarks: '',
      idCardIssued: status === 'Enrolled' && rand() > 0.4,
      idCardNo: status === 'Enrolled' ? `ID${String(10000 + i)}` : undefined,
    })
  }
  return out
}

function buildFees(students: Student[]): FeeTransaction[] {
  const out: FeeTransaction[] = []
  const categories: FeeTransaction['category'][] = [
    'Admission',
    'Tuition',
    'Examination',
    'Hostel',
    'Library',
  ]
  let id = 1
  for (const s of students.slice(0, 220)) {
    for (const cat of categories) {
      const amount = between(5000, 100000)
      const isPaid = rand() > 0.35
      const overdue = !isPaid && rand() > 0.55
      out.push({
        id: `FEE${String(id++).padStart(5, '0')}`,
        studentId: s.id,
        studentName: s.name,
        category: cat,
        amount,
        dueDate: dateAddDays(between(-60, 60)),
        paidDate: isPaid ? dateMinusDays(between(1, 90)) : undefined,
        status: isPaid ? 'Paid' : overdue ? 'Overdue' : 'Pending',
        mode: isPaid ? pick(['Online', 'NEFT', 'Cash', 'Cheque']) : undefined,
        receiptNo: isPaid ? `RCPT${between(100000, 999999)}` : undefined,
        academicYear: '2025-26',
      })
    }
  }
  return out
}

function buildTimetable(facultyList: Faculty[]): TimetableSlot[] {
  const out: TimetableSlot[] = []
  const days: TimetableSlot['day'][] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const times = [
    ['08:30', '09:30'],
    ['09:30', '10:30'],
    ['10:45', '11:45'],
    ['11:45', '12:45'],
    ['14:00', '15:00'],
    ['15:00', '16:00'],
  ]
  const pool = facultyList.filter((f) => !f.isPrincipal && f.status === 'Active')
  const pickFaculty = (): Faculty => {
    if (pool.length) return pool[Math.floor(rand() * pool.length)]!
    return facultyList[0]!
  }
  /** Prefer a teacher from the subject’s home department (e.g. Microbiology → Microbiology faculty). */
  const pickFacultyForSubject = (subject: string): Faculty => {
    const canon = canonicalDepartmentForSubject(subject)
    if (canon) {
      const match = pool.find((f) => f.department === canon)
      if (match) return match
    }
    return pickFaculty()
  }
  let id = 1
  const nextId = () => `TT${String(id++).padStart(5, '0')}`

  for (const year of YEAR_LEVELS) {
    const subjects = getAllowedSubjectsForYear(year)
    if (subjects.length === 0) continue
    for (const day of days) {
      for (const slot of times) {
        if (rand() > 0.25) {
          const f = pickFaculty()
          out.push({
            id: nextId(),
            day,
            startTime: slot[0],
            endTime: slot[1],
            subject: pick(subjects),
            faculty: f.name,
            facultyId: f.id,
            room: `Room ${between(101, 510)}`,
            year,
            type: pick(['Lecture', 'Practical', 'Clinical', 'Tutorial', 'Seminar']),
          })
        }
      }
    }
  }

  // Ensure every phase-listed subject appears at least once (random fill can skip e.g. Microbiology).
  for (const year of YEAR_LEVELS) {
    const subjects = getAllowedSubjectsForYear(year)
    let fill = 0
    for (const subj of subjects) {
      const has = out.some((s) => s.year === year && s.subject === subj)
      if (has) continue
      const day = days[fill % days.length]!
      const slot = times[fill % times.length]!
      fill++
      const f = pickFacultyForSubject(subj)
      out.push({
        id: nextId(),
        day,
        startTime: slot[0],
        endTime: slot[1],
        subject: subj,
        faculty: f.name,
        facultyId: f.id,
        room: `Room ${between(101, 510)}`,
        year,
        type: subj === 'Microbiology' || subj === 'Pathology' ? 'Practical' : 'Lecture',
      })
    }
  }

  return out
}

/** Pin demo faculty/HOD onto timetable slots so attendance-from-timetable works out of the box. */
export function assignDemoFacultyTimetableSlots(timetable: TimetableSlot[], faculty: Faculty[]) {
  const demoFac =
    faculty.find((f) => f.email === 'faculty@jjmmc.edu.in') ||
    faculty.find((f) => !f.isPrincipal && !f.isHOD && f.department === 'Microbiology')
  const demoHod =
    faculty.find((f) => f.isHOD && f.department === 'Anatomy') ||
    faculty.find((f) => f.isHOD && !f.isPrincipal)

  if (demoFac) {
    let n = 0
    for (const slot of timetable) {
      if (slot.year !== '2nd Year') continue
      if (!['Microbiology', 'Pathology', 'Pharmacology'].includes(slot.subject)) continue
      slot.faculty = demoFac.name
      slot.facultyId = demoFac.id
      if (++n >= 12) break
    }
  }

  if (demoHod) {
    let n = 0
    for (const slot of timetable) {
      if (slot.year !== '1st Year') continue
      slot.faculty = demoHod.name
      slot.facultyId = demoHod.id
      if (++n >= 12) break
    }
  }
}

function buildAttendance(students: Student[]): AttendanceRecord[] {
  const out: AttendanceRecord[] = []
  let id = 1
  for (const s of students.slice(0, 80)) {
    // Attendance is recorded only for the student's phase-correct subjects.
    const subjects = getAllowedSubjectsForYear(s.year)
    if (subjects.length === 0) continue
    for (let d = 0; d < 20; d++) {
      const r = rand()
      const status: AttendanceRecord['status'] =
        r > 0.12 ? 'Present' : r > 0.07 ? 'Absent' : r > 0.03 ? 'Leave' : 'Late'
      out.push({
        id: `ATT${String(id++).padStart(6, '0')}`,
        studentId: s.id,
        studentName: s.name,
        date: dateMinusDays(d),
        subject: pick(subjects),
        status,
        markedBy: `FAC${String(between(1, 40)).padStart(4, '0')}`,
        markedVia: pick(['Mobile', 'Manual']),
      })
    }
  }
  return out
}

function buildExamResults(students: Student[]): ExamResult[] {
  const out: ExamResult[] = []
  const examTypes: ExamResult['examType'][] = ['Internal Assessment', 'Final', 'Practical', 'University']
  let id = 1
  for (const s of students.slice(0, 200)) {
    // Each student is examined only on their phase's prescribed subjects.
    const subjects = getAllowedSubjectsForYear(s.year)
    if (subjects.length === 0) continue
    for (const sub of subjects) {
      for (const et of examTypes) {
        const max = et === 'Internal Assessment' ? 40 : 100
        const obtained = between(Math.floor(max * 0.35), max - 2)
        const pct = (obtained / max) * 100
        const grade = pct >= 90 ? 'O' : pct >= 80 ? 'A+' : pct >= 70 ? 'A' : pct >= 60 ? 'B+' : pct >= 50 ? 'B' : 'F'
        out.push({
          id: `EXM${String(id++).padStart(6, '0')}`,
          studentId: s.id,
          studentName: s.name,
          subject: sub,
          examType: et,
          maxMarks: max,
          marksObtained: obtained,
          grade,
          academicYear: '2025-26',
          examDate: dateMinusDays(between(10, 120)),
          year: s.year,
        })
      }
    }
  }
  return out
}

export function buildSubjectProjects(students: Student[]): SubjectProject[] {
  const out: SubjectProject[] = []
  let id = 1
  const titleFor = (sub: string) =>
    pick([
      `Integrated assignment — ${sub}: case-based report`,
      `${sub} — practical / laboratory portfolio`,
      `Seminar presentation — recent topics in ${sub}`,
      `Community posting reflection — ${sub} linkage`,
      `Short chart review — ${sub} clinical correlation`,
    ])
  for (const s of students.slice(0, 160)) {
    const subjects = getAllowedSubjectsForYear(s.year)
    if (subjects.length === 0) continue
    for (const sub of subjects) {
      if (rand() > 0.42) continue
      out.push({
        id: `SPJ${String(id++).padStart(5, '0')}`,
        studentId: s.id,
        studentName: s.name,
        subject: sub,
        title: titleFor(sub),
        year: s.year,
      })
    }
  }
  return out
}

function buildAssessments(count: number): Assessment[] {
  const activityTypes: NonNullable<Assessment['activityType']>[] = [
    'Assignment',
    'Case Study',
    'Lab Report',
    'Seminar',
    'OSCE',
    'Unit Test',
  ]
  const briefTemplates: Record<NonNullable<Assessment['activityType']>, string[]> = {
    Assignment: [
      'Prepare a written submission addressing the learning objectives listed in your unit guide. Include references in Vancouver style where applicable.',
      'Answer all questions in the question bank shared during the lecture. Show working for numerical problems.',
    ],
    'Case Study': [
      'Analyse the clinical case provided in class. Discuss differential diagnosis, investigations, and management in structured paragraphs (Introduction, History, Examination findings, Diagnosis, Management, Learning points).',
      'Present a case summary with emphasis on pathophysiology and correlation with bedside findings.',
    ],
    'Lab Report': [
      'Submit a lab report with Aim, Materials, Procedure, Observations, Results (tables/graphs), Discussion, and Conclusion sections.',
      'Record microscope findings with labelled diagrams and interpret results against normal reference ranges.',
    ],
    Seminar: [
      'Prepare a 10-minute seminar presentation with 5–8 slides. Include learning objectives on the first slide and references on the last.',
      'Submit seminar notes (2–3 pages) covering the assigned topic with at least three recent journal citations.',
    ],
    OSCE: [
      'Review the OSCE checklist for this station. Practice history taking and examination sequence as demonstrated in skills lab.',
      'Be prepared for viva questions on interpretation of findings and patient counselling points for this station.',
    ],
    'Unit Test': [
      'Conduct after each class. Short written test on the topics covered in that session; no external aids unless specified.',
      'Unit test follows the lecture/practical class for the day — students should be prepared on the same day\'s syllabus.',
    ],
  }

  const out: Assessment[] = []
  for (let i = 0; i < count; i++) {
    // Assessments only target subjects valid for the assigned year.
    const year = pick(YEAR_LEVELS)
    const subjects = getAllowedSubjectsForYear(year)
    if (subjects.length === 0) continue
    const subject = pick(subjects)
    const activityType = pick(activityTypes)
    const useComponents = rand() > 0.55
    const totalMarks = pick([10, 20, 25, 50])
    out.push({
      id: `ASN${String(i + 1).padStart(4, '0')}`,
      title:
        pick(['Case Study', 'Lab Report', 'Clinical Discussion', 'Assignment', 'Presentation']) +
        ' - ' +
        subject,
      subject,
      assignedBy: `Dr. ${buildName()}`,
      year,
      dueDate: dateAddDays(between(-10, 30)),
      totalMarks,
      activityType,
      marksConfig: useComponents
        ? [
            { component: 'Written', maxMarks: Math.round(totalMarks * 0.6) },
            { component: 'MCQ', maxMarks: totalMarks - Math.round(totalMarks * 0.6) },
          ]
        : undefined,
      brief: pick(briefTemplates[activityType]),
      submissions: between(10, 90),
      totalStudents: between(80, 120),
      status: pick(['Open', 'Closed', 'Graded']),
      createdOn: dateMinusDays(between(1, 45)),
    })
  }
  return out
}

function buildCertificates(students: Student[]): Certificate[] {
  const out: Certificate[] = []
  const types: Certificate['type'][] = [
    'Transfer Certificate',
    'Character Certificate',
    'Bonafide',
    'Internship Completion',
    'NOC',
    'DCI',
    'RGUHS',
    'Fees Paid',
  ]
  for (let i = 0; i < 60; i++) {
    const s = pick(students)
    out.push({
      id: `CRT${String(i + 1).padStart(4, '0')}`,
      studentId: s.id,
      studentName: s.name,
      type: pick(types),
      issuedDate: dateMinusDays(between(0, 180)),
      status: pick(['Requested', 'Approved', 'Issued', 'Rejected']),
      certificateNo: `JJMMC/${pick(['TC', 'BF', 'CC', 'NOC'])}/${2025}/${String(i + 1).padStart(4, '0')}`,
      remarks: '',
    })
  }
  return out
}

function buildInternships(students: Student[]): Internship[] {
  const out: Internship[] = []
  // Internship rotations apply only to CRMI students (post-4th-year).
  const interns = students.filter((s) => s.year === 'Internship')
  for (let i = 0; i < interns.length; i++) {
    const s = interns[i]!
    // Spread demo statuses: completed / upcoming / in-progress blocks with dates that match.
    const mode = i % 3
    let startDate: string
    let endDate: string
    let status: Internship['status']
    if (mode === 0) {
      startDate = dateMinusDays(between(220, 420))
      endDate = dateMinusDays(between(14, 75))
      status = 'Completed'
    } else if (mode === 1) {
      startDate = dateAddDays(between(21, 100))
      endDate = dateAddDays(between(160, 400))
      status = 'Upcoming'
    } else {
      startDate = dateMinusDays(between(7, 60))
      endDate = dateAddDays(between(45, 200))
      status = 'In Progress'
    }
    if (startDate >= endDate) {
      endDate = dateAddDays(90)
    }
    const hospital = DEMO_CRMI_HOSPITALS[i % DEMO_CRMI_HOSPITALS.length]!
    out.push({
      id: `INT${String(i + 1).padStart(4, '0')}`,
      studentId: s.id,
      studentName: s.name,
      department: pick(INTERNSHIP_ROTATIONS),
      batch: `Batch ${between(1, 10)}`,
      startDate,
      endDate,
      status,
      mentor: `Dr. ${buildName()}`,
      hospital,
      rating: status === 'Completed' && rand() > 0.35 ? between(4, 5) : rand() > 0.45 ? between(3, 5) : undefined,
    })
  }
  return out
}

function buildClinicalPostings(students: Student[]): ClinicalPosting[] {
  const out: ClinicalPosting[] = []
  // Clinical postings: Phase III (3rd & 4th) + CRMI (internship rotations).
  const upper = students.filter((s) => ['3rd Year', '4th Year', 'Final Year'].includes(s.year))
  const interns = students.filter((s) => s.year === 'Internship')
  let seq = 0
  const pushPosting = (s: Student) => {
    const total = between(80, 200)
    seq += 1
    out.push({
      id: `CPS${String(seq).padStart(4, '0')}`,
      studentId: s.id,
      studentName: s.name,
      department: pick(['General Medicine', 'General Surgery', 'OBG', 'Paediatrics', 'ENT', 'Ophthalmology']),
      unit: pick(['Unit 1', 'Unit 2', 'Unit 3']),
      batch: s.batch || `CP-${between(1, 8)}`,
      startDate: dateMinusDays(between(0, 60)),
      endDate: dateAddDays(between(0, 60)),
      staff: `Dr. ${buildName()}`,
      hoursCompleted: between(10, total),
      totalHours: total,
    })
  }
  for (const s of upper) pushPosting(s)
  for (const s of interns.slice(0, Math.min(interns.length, 120))) pushPosting(s)
  return out
}

export function buildPayroll(faculty: Faculty[]): PayrollEntry[] {
  const months = ['Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026']
  const out: PayrollEntry[] = []
  let id = 1
  for (const f of faculty) {
    for (const m of months) {
      const basic = Math.floor(f.salary * 0.5)
      const hra = Math.floor(f.salary * 0.2)
      const da = Math.floor(f.salary * 0.15)
      const allowances = Math.floor(f.salary * 0.1)
      const deductions = between(1000, 3000)
      const pf = Math.floor(basic * 0.12)
      const tax = Math.floor(f.salary * 0.08)
      const net = basic + hra + da + allowances - deductions - pf - tax
      const isPaid = m !== 'Apr 2026'
      out.push({
        id: `PAY${String(id++).padStart(5, '0')}`,
        facultyId: f.id,
        facultyName: f.name,
        month: m,
        basic,
        hra,
        da,
        allowances,
        deductions,
        pf,
        tax,
        netPay: net,
        status: isPaid ? 'Paid' : 'Pending',
        paidOn: isPaid ? dateMinusDays(between(1, 30)) : undefined,
      })
    }
  }
  return out
}

/* ============================================================
 * STORE & INVENTORY — full workflow seed
 * ==========================================================*/

interface StoreBundle {
  departments: StoreDepartment[]
  groups: StoreGroup[]
  vendors: StoreVendor[]
  users: StoreUser[]
  items: StoreItem[]
  purchases: StorePurchase[]
  indents: StoreIndent[]
  issues: StoreIssue[]
  ledger: StoreLedgerEntry[]
}

function defaultStoreUsers(): StoreUser[] {
  return [
    { id: 'SUSR001', name: 'Rajesh Kumar', username: 'storekeeper', role: 'Store Keeper', department: 'Main Store', location: 'Main Store', phone: '+91 98450 11555', email: 'store@jjmmc.in', status: 'Active', createdAt: dateMinusDays(500) },
    { id: 'SUSR002', name: 'Ramya B', username: 'pharmacy', role: 'Pharmacist', department: 'Pharmacy (Sub Store)', location: 'Sub Store', phone: '+91 98450 11111', email: 'pharmacy@jjmmc.in', status: 'Active', createdAt: dateMinusDays(400) },
    { id: 'SUSR003', name: 'Suresh M', username: 'store.asst', role: 'Store Assistant', department: 'Main Store', location: 'Main Store', phone: '+91 98450 11556', status: 'Active', createdAt: dateMinusDays(350) },
    { id: 'SUSR004', name: 'Dr. Naveen K', username: 'ot.incharge', role: 'Department In-charge', department: 'OT Complex', location: 'Main Store', phone: '+91 98450 11222', status: 'Active', createdAt: dateMinusDays(380) },
    { id: 'SUSR005', name: 'Dr. Suresh H', username: 'path.incharge', role: 'Department In-charge', department: 'Pathology Lab', location: 'Main Store', phone: '+91 98450 11333', status: 'Active', createdAt: dateMinusDays(360) },
  ]
}

function buildStore(): StoreBundle {
  const departments: StoreDepartment[] = [
    {
      id: 'SDEP001',
      code: 'DEPT-MS',
      name: 'Main Store',
      details: 'Central procurement & distribution',
      head: 'Store Keeper',
      hodName: 'Principal Office',
      storeInCharge: 'Store Keeper',
      contact: '+91 98450 11555',
      budgetAllocation: 5000000,
      costCenterCode: 'CC-MS-01',
      location: 'Main Store',
      createdAt: dateMinusDays(500),
    },
    {
      id: 'SDEP002',
      code: 'DEPT-PH',
      name: 'Pharmacy (Sub Store)',
      details: 'Sub-store pharmacy & patient issue',
      head: 'Ramya B',
      hodName: 'Ramya B',
      storeInCharge: 'Ramya B',
      contact: '+91 98450 11111',
      budgetAllocation: 1800000,
      costCenterCode: 'CC-PH-01',
      location: 'Sub Store',
      createdAt: dateMinusDays(400),
    },
    {
      id: 'SDEP003',
      code: 'DEPT-OT',
      name: 'OT Complex',
      details: 'Operation theatre consumables',
      head: 'Dr. Naveen K',
      hodName: 'Dr. Naveen K',
      hodEmail: 'naveen.k@jjmmc.edu.in',
      storeInCharge: 'OT Nurse In-charge',
      contact: '+91 98450 11222',
      budgetAllocation: 800000,
      costCenterCode: 'CC-OT-01',
      location: 'Main Store',
      createdAt: dateMinusDays(380),
    },
    {
      id: 'SDEP004',
      code: 'DEPT-PATH',
      name: 'Pathology Lab',
      details: 'Laboratory reagents & consumables',
      head: 'Dr. Suresh H',
      hodName: 'Dr. Suresh H',
      storeInCharge: 'Lab Technician',
      contact: '+91 98450 11333',
      budgetAllocation: 600000,
      costCenterCode: 'CC-PATH-01',
      location: 'Main Store',
      createdAt: dateMinusDays(360),
    },
    {
      id: 'SDEP005',
      code: 'DEPT-RAD',
      name: 'Radiology',
      head: 'Dr. Lata V',
      hodName: 'Dr. Lata V',
      storeInCharge: 'Radiology In-charge',
      contact: '+91 98450 11444',
      budgetAllocation: 450000,
      costCenterCode: 'CC-RAD-01',
      location: 'Main Store',
      createdAt: dateMinusDays(340),
    },
  ]

  const groups: StoreGroup[] = [
    { id: 'SGRP001', name: 'Medicines & Pharmacy', description: 'Tablets, syrups, injections, IV fluids', createdAt: dateMinusDays(400) },
    { id: 'SGRP002', name: 'Consumables', description: 'Gloves, syringes, gauze, cotton, masks', createdAt: dateMinusDays(400) },
    { id: 'SGRP003', name: 'Lab Reagents', description: 'Chemicals, stains, reagents', createdAt: dateMinusDays(400) },
    { id: 'SGRP004', name: 'Surgical Instruments', description: 'Reusable surgical instruments', createdAt: dateMinusDays(400) },
    { id: 'SGRP005', name: 'Stationery', description: 'Office & academic stationery', createdAt: dateMinusDays(400) },
    { id: 'SGRP006', name: 'Equipment', description: 'Machines, monitors, furniture', createdAt: dateMinusDays(400) },
  ]

  const vendors: StoreVendor[] = [
    { id: 'VEN001', name: 'MediSupply Co.', contactPerson: 'Rahul Shah', phone: '+91 98200 11001', email: 'sales@medisupply.in', address: 'Bangalore', gstin: '29ABCDE1234F1Z5', createdAt: dateMinusDays(500) },
    { id: 'VEN002', name: 'Karnataka Medical Traders', contactPerson: 'Anita K', phone: '+91 98200 11002', email: 'orders@kmtraders.in', address: 'Davangere', gstin: '29KMNOP5678G1Z9', createdAt: dateMinusDays(450) },
    { id: 'VEN003', name: 'Apex Laboratory Suppliers', contactPerson: 'Praveen M', phone: '+91 98200 11003', email: 'praveen@apexlabs.in', address: 'Mysore', gstin: '29APEXQ4567H1Z2', createdAt: dateMinusDays(420) },
    { id: 'VEN004', name: 'Lab Essentials Pvt Ltd', contactPerson: 'Geeta R', phone: '+91 98200 11004', email: 'contact@labessentials.in', address: 'Bangalore', gstin: '29LABXY1234J1Z0', createdAt: dateMinusDays(400) },
    { id: 'VEN005', name: 'Surgicare Instruments', contactPerson: 'Vinod P', phone: '+91 98200 11005', email: 'sales@surgicare.in', address: 'Hubli', gstin: '29SURGI9876K1Z3', createdAt: dateMinusDays(380) },
  ]

  const users: StoreUser[] = defaultStoreUsers()

  const itemSeeds: { name: string; group: string; unit: string; unitPrice: number; hsn?: string }[] = [
    { name: 'Paracetamol 500mg Tab', group: 'Medicines & Pharmacy', unit: 'Tab', unitPrice: 1.2, hsn: '3004' },
    { name: 'Amoxicillin 500mg Cap', group: 'Medicines & Pharmacy', unit: 'Cap', unitPrice: 3.5, hsn: '3004' },
    { name: 'IV Fluid NS 500ml', group: 'Medicines & Pharmacy', unit: 'Bottle', unitPrice: 45, hsn: '3004' },
    { name: 'Insulin Inj 10ml', group: 'Medicines & Pharmacy', unit: 'Vial', unitPrice: 180 },
    { name: 'Surgical Gloves (Pair)', group: 'Consumables', unit: 'Pair', unitPrice: 8, hsn: '4015' },
    { name: 'Disposable Syringe 5ml', group: 'Consumables', unit: 'Pcs', unitPrice: 4, hsn: '9018' },
    { name: 'Cotton Roll 500g', group: 'Consumables', unit: 'Roll', unitPrice: 95 },
    { name: 'Gauze Bandage 4in', group: 'Consumables', unit: 'Roll', unitPrice: 22 },
    { name: 'Surgical Mask 3-Ply', group: 'Consumables', unit: 'Pcs', unitPrice: 2 },
    { name: 'Hydrogen Peroxide 500ml', group: 'Lab Reagents', unit: 'Bottle', unitPrice: 80, hsn: '2847' },
    { name: "Giemsa Stain 500ml", group: 'Lab Reagents', unit: 'Bottle', unitPrice: 320 },
    { name: 'Petri Dish 90mm', group: 'Lab Reagents', unit: 'Pcs', unitPrice: 18 },
    { name: 'Microscope Slides (Pack 50)', group: 'Lab Reagents', unit: 'Pack', unitPrice: 145 },
    { name: 'Surgical Scissor 6in', group: 'Surgical Instruments', unit: 'Pcs', unitPrice: 480 },
    { name: 'Scalpel Handle #3', group: 'Surgical Instruments', unit: 'Pcs', unitPrice: 220 },
    { name: 'Stethoscope Standard', group: 'Equipment', unit: 'Pcs', unitPrice: 1850 },
    { name: 'BP Monitor Digital', group: 'Equipment', unit: 'Pcs', unitPrice: 2400 },
    { name: 'A4 Paper Ream', group: 'Stationery', unit: 'Ream', unitPrice: 285 },
    { name: 'Whiteboard Marker (Pack 10)', group: 'Stationery', unit: 'Pack', unitPrice: 145 },
    { name: 'Prescription Pad', group: 'Stationery', unit: 'Pad', unitPrice: 35 },
  ]

  const items: StoreItem[] = itemSeeds.map((s, i) => {
    const mainStock = between(50, 3000)
    const subStock = between(10, 400)
    return {
      id: `ITM${String(i + 1).padStart(4, '0')}`,
      name: s.name,
      code: `IT-${String(i + 1).padStart(4, '0')}`,
      group: s.group,
      category: s.group,
      unit: s.unit,
      itemType: s.group === 'Equipment' || s.group === 'Surgical Instruments' ? 'Non-Consumable' : 'Consumable',
      manufacturer: s.group.includes('Medicines') ? 'Pharma Labs Ltd' : s.group.includes('Lab') ? 'LabChem India' : undefined,
      preferredVendorName: 'MediSupply Co.',
      storageLocation: s.group.includes('Lab') ? 'Lab store' : 'Main rack',
      minStock: between(30, 150),
      maxStock: between(500, 3500),
      reorderLevel: between(80, 200),
      openingStock: mainStock,
      unitPrice: s.unitPrice,
      hsnCode: s.hsn,
      mainStock,
      subStock,
      lastPurchase: dateMinusDays(between(2, 180)),
    }
  })

  const purchases: StorePurchase[] = []
  for (let i = 0; i < 12; i++) {
    const vendor = pick(vendors)
    const poItems = Array.from({ length: between(2, 5) }).map(() => {
      const it = pick(items)
      const qty = between(20, 400)
      return {
        itemId: it.id,
        itemName: it.name,
        quantity: qty,
        unitPrice: it.unitPrice,
        amount: Number((qty * it.unitPrice).toFixed(2)),
      }
    })
    const subtotal = Number(poItems.reduce((a, r) => a + r.amount, 0).toFixed(2))
    const gst = Number((subtotal * 0.12).toFixed(2))
    purchases.push({
      id: `PO${String(i + 1).padStart(4, '0')}`,
      billNo: `BILL/2026/${String(1000 + i)}`,
      vendorId: vendor.id,
      vendorName: vendor.name,
      purchaseDate: dateMinusDays(between(5, 120)),
      items: poItems,
      subtotal,
      gst,
      total: Number((subtotal + gst).toFixed(2)),
      status: pick(['Received', 'Received', 'Paid', 'Draft']),
      remarks: '',
      createdBy: 'Store Keeper',
    })
  }

  const indents: StoreIndent[] = []
  for (let i = 0; i < 10; i++) {
    const source: StoreIndent['source'] = i % 3 === 0 ? 'Sub Store' : 'Department'
    const dept = source === 'Sub Store' ? 'Pharmacy (Sub Store)' : pick(['OT Complex', 'Pathology Lab', 'Radiology', 'Casualty'])
    const period: StoreIndent['period'] =
      source === 'Sub Store' ? pick(['Monthly', 'Half-Yearly', 'Yearly']) : 'Adhoc'
    const inItems = Array.from({ length: between(2, 4) }).map(() => {
      const it = pick(items)
      const req = between(20, 200)
      return {
        itemId: it.id,
        itemName: it.name,
        requestedQty: req,
        issuedQty: rand() > 0.3 ? req : undefined,
        unit: it.unit,
      }
    })
    const fullyIssued = inItems.every((r) => r.issuedQty === r.requestedQty)
    const anyIssued = inItems.some((r) => r.issuedQty)
    indents.push({
      id: `IND${String(i + 1).padStart(4, '0')}`,
      indentNo: `IND/2026/${String(500 + i)}`,
      raisedBy: pick(['Dr. Naveen K', 'Dr. Suresh H', 'Ramya B', 'Dr. Lata V']),
      department: dept,
      source,
      period,
      raisedOn: dateMinusDays(between(1, 90)),
      requiredBy: dateAddDays(between(3, 30)),
      items: inItems,
      status: fullyIssued ? 'Issued' : anyIssued ? 'Partially Issued' : pick(['Pending', 'Approved']),
      approvedBy: anyIssued ? 'Store Keeper' : undefined,
    })
  }

  const issues: StoreIssue[] = []
  // department / sub-store issues
  for (let i = 0; i < 8; i++) {
    const ind = pick(indents.filter((x) => x.status !== 'Pending'))
    const issuedItems = ind.items
      .filter((r) => r.issuedQty)
      .map((r) => {
        const it = items.find((it) => it.id === r.itemId)!
        const qty = r.issuedQty!
        return {
          itemId: r.itemId,
          itemName: r.itemName,
          quantity: qty,
          unit: r.unit,
          unitPrice: it.unitPrice,
          amount: Number((qty * it.unitPrice).toFixed(2)),
        }
      })
    if (issuedItems.length === 0) continue
    const recipientCategories = ['Faculty', 'PG Resident', 'UG Practical Lab', 'Hospital Unit'] as const
    issues.push({
      id: `ISU${String(i + 1).padStart(4, '0')}`,
      issueNo: `IS/2026/${String(700 + i)}`,
      from: 'Main Store',
      toType: ind.source === 'Sub Store' ? 'Sub Store' : 'Department',
      recipientCategory: recipientCategories[i % recipientCategories.length],
      toName: ind.department,
      indentId: ind.id,
      issuedOn: dateMinusDays(between(1, 60)),
      issuedBy: 'Store Keeper',
      items: issuedItems,
      total: Number(issuedItems.reduce((a, r) => a + r.amount, 0).toFixed(2)),
    })
  }
  // sub-store → patient issues
  for (let i = 0; i < 6; i++) {
    const its = Array.from({ length: between(1, 3) }).map(() => {
      const it = pick(items.filter((x) => x.group === 'Medicines & Pharmacy'))
      const qty = between(1, 20)
      return {
        itemId: it.id,
        itemName: it.name,
        quantity: qty,
        unit: it.unit,
        unitPrice: it.unitPrice,
        amount: Number((qty * it.unitPrice).toFixed(2)),
      }
    })
    issues.push({
      id: `ISU-P${String(i + 1).padStart(4, '0')}`,
      issueNo: `PH/2026/${String(900 + i)}`,
      from: 'Sub Store',
      toType: 'Patient',
      toName: `OPD-${between(1000, 9999)}`,
      patientId: `P${between(10000, 99999)}`,
      issuedOn: dateMinusDays(between(0, 20)),
      issuedBy: 'Pharmacy',
      items: its,
      total: Number(its.reduce((a, r) => a + r.amount, 0).toFixed(2)),
    })
  }

  const ledger: StoreLedgerEntry[] = []
  let ledgerId = 1
  // Opening balances
  for (const it of items) {
    ledger.push({
      id: `LG${String(ledgerId++).padStart(5, '0')}`,
      date: dateMinusDays(180),
      itemId: it.id,
      itemName: it.name,
      location: 'Main Store',
      type: 'Opening',
      reference: '—',
      inQty: it.mainStock,
      outQty: 0,
      balance: it.mainStock,
      note: 'Opening balance',
    })
    ledger.push({
      id: `LG${String(ledgerId++).padStart(5, '0')}`,
      date: dateMinusDays(180),
      itemId: it.id,
      itemName: it.name,
      location: 'Sub Store',
      type: 'Opening',
      reference: '—',
      inQty: it.subStock,
      outQty: 0,
      balance: it.subStock,
      note: 'Opening balance',
    })
  }
  // from purchases (main store in)
  for (const p of purchases) {
    for (const r of p.items) {
      ledger.push({
        id: `LG${String(ledgerId++).padStart(5, '0')}`,
        date: p.purchaseDate,
        itemId: r.itemId,
        itemName: r.itemName,
        location: 'Main Store',
        type: 'Purchase',
        reference: p.billNo,
        inQty: r.quantity,
        outQty: 0,
        balance: 0,
      })
    }
  }
  // from issues (out + optional sub-store in)
  for (const is of issues) {
    for (const r of is.items) {
      ledger.push({
        id: `LG${String(ledgerId++).padStart(5, '0')}`,
        date: is.issuedOn,
        itemId: r.itemId,
        itemName: r.itemName,
        location: is.from,
        type:
          is.toType === 'Patient'
            ? 'Issue-Patient'
            : is.toType === 'Sub Store'
            ? 'Issue-SubStore'
            : 'Issue-Dept',
        reference: is.issueNo,
        inQty: 0,
        outQty: r.quantity,
        balance: 0,
      })
      if (is.toType === 'Sub Store') {
        ledger.push({
          id: `LG${String(ledgerId++).padStart(5, '0')}`,
          date: is.issuedOn,
          itemId: r.itemId,
          itemName: r.itemName,
          location: 'Sub Store',
          type: 'Purchase',
          reference: is.issueNo,
          inQty: r.quantity,
          outQty: 0,
          balance: 0,
        })
      }
    }
  }
  // Re-compute running balances per (item, location)
  ledger.sort((a, b) => (a.date < b.date ? -1 : 1))
  const running: Record<string, number> = {}
  for (const e of ledger) {
    const key = `${e.itemId}|${e.location}`
    running[key] = (running[key] || 0) + e.inQty - e.outQty
    e.balance = running[key]
  }

  return { departments, groups, vendors, users, items, purchases, indents, issues, ledger }
}

function buildFeedbacks(): Feedback[] {
  const out: Feedback[] = []
  for (let i = 0; i < 40; i++) {
    out.push({
      id: `FB${String(i + 1).padStart(4, '0')}`,
      respondentType: pick(['Student', 'Faculty', 'Parent', 'Alumni', 'Other']),
      respondent: buildName(),
      subject: pick([
        'Teaching Quality',
        'Infrastructure',
        'Clinical Exposure',
        'Hostel Facilities',
        'Administration',
        'Library Resources',
      ]),
      rating: between(3, 5),
      comment: pick([
        'Excellent experience overall.',
        'Could use more lab equipment.',
        'Faculty is very supportive.',
        'Canteen food quality needs improvement.',
        'Hostel Wi-Fi needs upgrade.',
        'Great clinical exposure at the hospital.',
      ]),
      date: dateMinusDays(between(1, 90)),
      category: pick(['Academic', 'Infrastructure', 'Administration', 'Co-curricular']),
    })
  }
  return out
}

function buildNotifications(): Notification[] {
  return [
    {
      id: 'N1',
      title: 'Fee Due Reminder',
      message: 'Tuition fee for Q2 is due in 5 days.',
      date: dateMinusDays(1),
      read: false,
      type: 'warning',
    },
    {
      id: 'N2',
      title: 'New Assessment Posted',
      message: 'Pathology Case Study has been assigned.',
      date: dateMinusDays(2),
      read: false,
      type: 'info',
    },
    {
      id: 'N3',
      title: 'Attendance Shortage',
      message: 'Your attendance is below 75% in Physiology.',
      date: dateMinusDays(3),
      read: true,
      type: 'error',
    },
    {
      id: 'N4',
      title: 'Exam Results Published',
      message: 'Internal Assessment 2 results are now available.',
      date: dateMinusDays(5),
      read: true,
      type: 'success',
    },
    {
      id: 'N5',
      title: 'Clinical Posting Schedule',
      message: 'New posting schedule released for Medicine department.',
      date: dateMinusDays(7),
      read: true,
      type: 'info',
    },
  ]
}

function buildUsers(faculty: Faculty[], students: Student[]): User[] {
  return buildDemoUsers(faculty, students)
}

// Canonical demo accounts shown on the login page. Each is keyed by a
// stable id so we can repair them in place if they ever get corrupted.
// Names, emails and passwords are deliberately fixed (not random) so
// the login screen always shows sensible credentials.
export const DEMO_ACCOUNT_IDS = {
  ADMIN: 'U-ADMIN',
  PRINCIPAL: 'U-PRINCIPAL',
  HOD: 'U-HOD-0',
  FACULTY: 'U-FACULTY',
  STUDENT: 'U-STUDENT',
  PARENT: 'U-PARENT',
  STORE: 'U-STORE',
  PG_COORDINATOR: 'U-PG-COORD',
  PG_STUDENT: 'U-PG-STUDENT',
} as const

const TODAY = () => new Date().toISOString().slice(0, 10)

export function buildBootstrapAdmin(): User {
  return {
    id: DEMO_ACCOUNT_IDS.ADMIN,
    name: 'Administrator',
    email: 'admin@jjmmc.edu.in',
    role: 'admin',
    department: 'Administration',
    password: 'Admin@123',
    passwordIssued: TODAY(),
  }
}

export function buildDemoUsers(faculty: Faculty[], students: Student[]): User[] {
  const users: User[] = []

  users.push({
    id: DEMO_ACCOUNT_IDS.ADMIN,
    name: 'Dr. Anil Kumar Reddy',
    email: 'admin@jjmmc.edu.in',
    role: 'admin',
    department: 'Administration',
    phone: '+91 98450 12345',
    password: 'Admin@123',
    passwordIssued: TODAY(),
  })

  // Principal — link to the seeded principal faculty record so role-based
  // pages still work, but use a fixed display email and password.
  const principal = faculty.find((f) => f.isPrincipal)
  users.push({
    id: DEMO_ACCOUNT_IDS.PRINCIPAL,
    name: 'Dr. Suresh M. Bhushannavar',
    email: 'principal@jjmmc.edu.in',
    role: 'principal',
    department: principal?.department || 'General Medicine',
    phone: '+91 98450 56700',
    linkedId: principal?.id,
    password: 'Principal@123',
    passwordIssued: TODAY(),
  })

  // HOD — Anatomy department, the canonical "first year" department.
  const hodAnatomy = faculty.find((f) => f.isHOD && !f.isPrincipal && f.department === 'Anatomy')
    || faculty.find((f) => f.isHOD && !f.isPrincipal)
  users.push({
    id: DEMO_ACCOUNT_IDS.HOD,
    name: 'Dr. Divya R. Menon',
    email: 'hod.anatomy@jjmmc.edu.in',
    role: 'hod',
    department: hodAnatomy?.department || 'Anatomy',
    phone: '+91 98450 33401',
    linkedId: hodAnatomy?.id,
    password: 'Hod@123',
    passwordIssued: TODAY(),
  })

  // Faculty demo — Dr. Ananya on a stable non-HOD **Microbiology** row (Phase 2 / 2nd Year; timetable shows Microbiology).
  const facTeach =
    faculty.find((f) => !f.isPrincipal && !f.isHOD && f.department === 'Microbiology') ||
    faculty.find((f) => !f.isPrincipal && !f.isHOD) ||
    faculty.find((f) => !f.isPrincipal) ||
    faculty[0]
  if (facTeach) {
    facTeach.name = 'Dr. Ananya S. Iyer'
    facTeach.email = 'faculty@jjmmc.edu.in'
    facTeach.phone = '+91 98450 88210'
  }
  users.push({
    id: DEMO_ACCOUNT_IDS.FACULTY,
    name: 'Dr. Ananya S. Iyer',
    email: 'faculty@jjmmc.edu.in',
    role: 'faculty',
    department: facTeach?.department || 'Microbiology',
    phone: '+91 98450 88210',
    linkedId: facTeach?.id,
    password: 'Faculty@123',
    passwordIssued: TODAY(),
  })

  // Student & Parent — linked to the first seeded student so all the
  // demo pages (timetable, attendance, fees, exams …) have rich data.
  const stu = students[0]
  users.push({
    id: DEMO_ACCOUNT_IDS.STUDENT,
    name: stu?.name || 'Aarav Sharma',
    email: 'student@jjmmc.edu.in',
    role: 'student',
    department: stu?.department || 'Anatomy',
    phone: stu?.phone || '+91 98450 77810',
    linkedId: stu?.id,
    password: 'Student@123',
    passwordIssued: TODAY(),
  })

  users.push({
    id: DEMO_ACCOUNT_IDS.PARENT,
    name: stu?.parentName || stu?.fatherName || 'Rajesh Sharma',
    email: 'parent@jjmmc.edu.in',
    role: 'parent',
    phone: stu?.parentPhone || stu?.fatherMobile || '+91 98450 77811',
    linkedId: stu?.id,
    password: 'Parent@123',
    passwordIssued: TODAY(),
  })

  users.push({
    id: DEMO_ACCOUNT_IDS.STORE,
    name: 'Rajesh Patil',
    email: 'store@jjmmc.edu.in',
    role: 'storekeeper',
    department: 'Store',
    phone: '+91 98450 11555',
    password: 'Store@123',
    passwordIssued: TODAY(),
  })

  const pgStu = students.find((s) => s.id.startsWith('PG')) || students.find((s) => s.email === 'pg.student@jjmmc.edu.in')
  users.push({
    id: DEMO_ACCOUNT_IDS.PG_COORDINATOR,
    name: 'Dr. Kavitha N. Rao',
    email: 'pg@jjmmc.edu.in',
    role: 'pgcoordinator',
    department: 'Postgraduate Studies',
    phone: '+91 98450 44120',
    password: 'Pg@123',
    passwordIssued: TODAY(),
  })

  users.push({
    id: DEMO_ACCOUNT_IDS.PG_STUDENT,
    name: pgStu?.name || 'Priya Menon',
    email: 'pg.student@jjmmc.edu.in',
    role: 'student',
    department: pgStu?.department || 'General Medicine',
    phone: pgStu?.phone || '+91 98450 44121',
    linkedId: pgStu?.id,
    password: 'PgStudent@123',
    passwordIssued: TODAY(),
  })

  return users
}

// True if a user record looks corrupted / not "demo-quality".
export function isDemoUserBroken(u: User | undefined): boolean {
  if (!u) return true
  if (!u.email || !u.email.includes('@') || u.email.length < 5) return true
  if (!u.name || u.name.trim().length < 3) return true
  return false
}

function buildFeeLedgers(): FeeLedger[] {
  return [
    { id: 'FL001', name: 'General Fund', description: 'Tuition & general fees', academicYear: '2025-26', active: true },
    { id: 'FL002', name: 'Examination Fund', description: 'University & internal exam fees', academicYear: '2025-26', active: true },
    { id: 'FL003', name: 'Hostel & Mess', description: 'Hostel and mess charges', academicYear: '2025-26', active: true },
    { id: 'FL004', name: 'Admission Fund', description: 'Admission & registration fees', academicYear: '2025-26', active: true },
  ]
}

function buildFeeHeads(): FeeHead[] {
  return [
    { id: 'FH001', name: 'Tuition Fee', ledgerId: 'FL001', ledgerName: 'General Fund', category: 'Tuition', defaultAmount: 85000, active: true },
    { id: 'FH002', name: 'Library Fee', ledgerId: 'FL001', ledgerName: 'General Fund', category: 'Library', defaultAmount: 5000, active: true },
    { id: 'FH003', name: 'University Exam Fee', ledgerId: 'FL002', ledgerName: 'Examination Fund', category: 'Examination', defaultAmount: 8500, active: true },
    { id: 'FH004', name: 'Internal Assessment Fee', ledgerId: 'FL002', ledgerName: 'Examination Fund', category: 'Examination', defaultAmount: 2500, active: true },
    { id: 'FH005', name: 'Re-totalling Fee', ledgerId: 'FL002', ledgerName: 'Examination Fund', category: 'Re-totalling', defaultAmount: 1500, active: true },
    { id: 'FH006', name: 'Mess Fee', ledgerId: 'FL003', ledgerName: 'Hostel & Mess', category: 'Mess', defaultAmount: 45000, active: true },
    { id: 'FH007', name: 'Admission Fee', ledgerId: 'FL004', ledgerName: 'Admission Fund', category: 'Admission', defaultAmount: 125000, active: true },
    { id: 'FH008', name: 'General Fee', ledgerId: 'FL001', ledgerName: 'General Fund', category: 'General', defaultAmount: 3000, active: true },
  ]
}

function buildExamFeeStructures(): ExamFeeStructure[] {
  const terms = ['Term 1', 'Term 2', 'Annual']
  const years: YearLevel[] = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year']
  const types: ExamType[] = ['Internal Assessment', 'Final', 'University', 'Practical']
  const out: ExamFeeStructure[] = []
  let id = 1
  for (const year of years) {
    for (const term of terms) {
      for (const examType of types) {
        out.push({
          id: `EFS${String(id++).padStart(4, '0')}`,
          term,
          academicYear: '2025-26',
          year,
          examType,
          feeAmount: between(1500, 8500),
          lateFee: between(200, 500),
          dueDate: dateAddDays(between(30, 120)),
          active: true,
        })
      }
    }
  }
  return out
}

function buildExamApplications(students: Student[]): ExamApplication[] {
  const out: ExamApplication[] = []
  const upper = students.filter((s) => s.year !== 'Internship').slice(0, 80)
  let id = 1
  for (const s of upper) {
    const paid = rand() > 0.3
    out.push({
      id: `EA${String(id++).padStart(5, '0')}`,
      studentId: s.id,
      studentName: s.name,
      rollNo: s.rollNo,
      year: s.year,
      term: pick(['Term 1', 'Term 2', 'Annual']),
      subjects: getAllowedSubjectsForYear(s.year).slice(0, between(2, 4)),
      feeAmount: between(5000, 15000),
      feeStatus: paid ? 'Paid' : rand() > 0.5 ? 'Partial' : 'Pending',
      hallTicketNo: paid ? `HT${between(100000, 999999)}` : undefined,
      appliedOn: dateMinusDays(between(1, 45)),
      status: paid ? 'Approved' : pick(['Submitted', 'Approved']),
    })
  }
  return out
}

function buildPanelFees(faculty: Faculty[]): PanelFee[] {
  const out: PanelFee[] = []
  const examiners = faculty.filter((f) => !f.isPrincipal).slice(0, 25)
  let id = 1
  for (const f of examiners) {
    const sessions = between(2, 8)
    const rate = between(500, 1500)
    const paid = rand() > 0.4
    out.push({
      id: `PF${String(id++).padStart(4, '0')}`,
      facultyId: f.id,
      facultyName: f.name,
      department: f.department,
      examType: pick(['Practical', 'Viva', 'University']),
      term: pick(['Term 1', 'Term 2', 'Annual']),
      sessions,
      ratePerSession: rate,
      totalAmount: sessions * rate,
      status: paid ? 'Paid' : pick(['Pending', 'Processed']),
      paidOn: paid ? dateMinusDays(between(1, 30)) : undefined,
    })
  }
  return out
}

function buildExamAttemptCertificates(students: Student[]): ExamAttemptCertificate[] {
  const out: ExamAttemptCertificate[] = []
  const candidates = students.filter((s) => s.year !== 'Internship').slice(0, 30)
  let id = 1
  for (const s of candidates) {
    out.push({
      id: `EAC${String(id++).padStart(4, '0')}`,
      studentId: s.id,
      studentName: s.name,
      rollNo: s.rollNo,
      examType: pick(['University', 'Final']),
      term: pick(['Term 1', 'Term 2', 'Annual']),
      academicYear: '2025-26',
      attemptNo: between(1, 2),
      issuedDate: dateMinusDays(between(1, 60)),
      certificateNo: `JJMMC/EAC/${between(1000, 9999)}/2025-26`,
    })
  }
  return out
}

function buildSanctionedPosts(faculty: Faculty[]): SanctionedPost[] {
  const depts = [...new Set(faculty.map((f) => f.department))]
  const designations = ['Professor', 'Associate Professor', 'Assistant Professor', 'Tutor']
  const out: SanctionedPost[] = []
  let id = 1
  for (const dept of depts) {
    for (const designation of designations) {
      const filled = faculty.filter((f) => f.department === dept && f.designation.includes(designation.split(' ')[0]!)).length
      const sanctioned = Math.max(filled + between(0, 2), 1)
      out.push({
        id: `SP${String(id++).padStart(4, '0')}`,
        department: dept,
        designation,
        sanctioned,
        filled,
        vacant: Math.max(0, sanctioned - filled),
      })
    }
  }
  return out
}

function buildAdmissionFeePackages(): AdmissionFeePackage[] {
  const amounts: Record<string, number> = {
    'MBBS 2025-26': 125000,
    'Management Quota': 2500000,
    'Government Quota': 50000,
    'NRI Quota': 3500000,
    'Standard Package': 150000,
  }
  const packages = ['MBBS 2025-26', 'Management Quota', 'Government Quota', 'NRI Quota', 'Standard Package']
  return packages.map((name, i) => ({
    id: `AFP${String(i + 1).padStart(3, '0')}`,
    name,
    description: `${name} — admission & registration fee structure`,
    amount: amounts[name] ?? 100000,
    quotaType: name,
    status: 'Active' as const,
  }))
}

function buildStaffActivities(faculty: Faculty[]): StaffActivity[] {
  const types: StaffActivity['type'][] = [
    'Others', 'Orientation', 'Refresher', 'Value-added', 'Guest Lecture', 'Seminar', 'Conference', 'Workshop', 'Paper Presentation', 'Poster Presentation',
  ]
  const out: StaffActivity[] = []
  let id = 1
  for (const f of faculty.slice(0, 40)) {
    const count = between(1, 3)
    for (let i = 0; i < count; i++) {
      out.push({
        id: `SA${String(id++).padStart(5, '0')}`,
        facultyId: f.id,
        facultyName: f.name,
        type: pick(types),
        title: pick([
          'Medical Education Technology Workshop',
          'NMC Faculty Development Programme',
          'Research Methodology Seminar',
          'Clinical Skills Orientation',
          'Guest Lecture on Public Health',
        ]),
        venue: pick(['JJMMC', 'RGUHS', 'AIIMS Delhi', 'Virtual']),
        date: dateMinusDays(between(10, 365)),
        duration: pick(['1 day', '2 days', '3 days', '1 week']),
      })
    }
  }
  return out
}

const DEFAULT_CLINICAL_DEPARTMENTS = [
  'General Medicine',
  'General Surgery',
  'OBG',
  'Paediatrics',
  'ENT',
  'Ophthalmology',
]

const DEFAULT_CLINICAL_BATCHES = ['CP-1', 'CP-2', 'CP-3', 'CP-4', 'CP-5', 'CP-6']

const DEFAULT_INTERNSHIP_DEPARTMENTS = INTERNSHIP_CRMI_ROTATIONS.map((r) => r.posting)

const DEFAULT_INTERNSHIP_BATCHES = ['CRMI 2025-A', 'CRMI 2025-B', 'CRMI 2026-01']

function buildInternshipSessions(): InternshipSession[] {
  const batch = DEFAULT_INTERNSHIP_BATCHES[0]!
  const out: InternshipSession[] = []
  let cursor = new Date()
  cursor.setDate(cursor.getDate() - 90)
  let id = 1
  for (const row of INTERNSHIP_CRMI_ROTATIONS.slice(0, 8)) {
    const days = internshipDurationToDays(row.duration)
    const startDate = cursor.toISOString().slice(0, 10)
    cursor.setDate(cursor.getDate() + days)
    const endDate = cursor.toISOString().slice(0, 10)
    out.push({
      id: `INS${String(id).padStart(3, '0')}`,
      name: `${row.posting} — ${row.duration}`,
      department: row.posting,
      batch,
      startDate,
      endDate,
      mentor: `Dr. ${buildName()}`,
      hospital: DEMO_CRMI_HOSPITALS[0],
      status: id <= 2 ? 'Completed' : id <= 4 ? 'Active' : 'Upcoming',
    })
    id += 1
  }
  return out
}

function buildClinicalSessions(): ClinicalSession[] {
  return [
    { id: 'CS001', name: 'Phase III — Session A', academicYear: '2025-26', startDate: dateMinusDays(30), endDate: dateAddDays(60), status: 'Active' },
    { id: 'CS002', name: 'Phase III — Session B', academicYear: '2025-26', startDate: dateAddDays(61), endDate: dateAddDays(150), status: 'Upcoming' },
    { id: 'CS003', name: 'CRMI Rotations 2025', academicYear: '2025-26', startDate: dateMinusDays(90), endDate: dateAddDays(270), status: 'Active' },
  ]
}

function buildClinicalUnits(faculty: Faculty[]): ClinicalUnit[] {
  const depts = ['General Medicine', 'General Surgery', 'OBG', 'Paediatrics', 'ENT', 'Ophthalmology']
  const out: ClinicalUnit[] = []
  let id = 1
  for (const dept of depts) {
    for (let u = 1; u <= 3; u++) {
      const staff = faculty.find((f) => f.department === dept || isClinicalDepartment(f.department))
      out.push({
        id: `CU${String(id++).padStart(4, '0')}`,
        department: dept,
        name: `Unit ${u}`,
        batch: `CP-${between(1, 4)}`,
        staffId: staff?.id,
        staffName: staff?.name || `Dr. ${buildName()}`,
        capacity: 15,
      })
    }
  }
  return out
}

function buildFeedbackForms(): FeedbackForm[] {
  return [
    {
      id: 'FF001',
      title: 'Faculty Teaching Evaluation',
      targetAudience: ['Student'],
      questions: ['Clarity of teaching', 'Punctuality', 'Clinical exposure provided', 'Overall satisfaction'],
      active: true,
      createdOn: dateMinusDays(180),
    },
    {
      id: 'FF002',
      title: 'Infrastructure & Facilities',
      targetAudience: ['Student', 'Faculty', 'Parent'],
      questions: ['Library resources', 'Lab equipment', 'Hostel facilities', 'Hospital exposure'],
      active: true,
      createdOn: dateMinusDays(120),
    },
    {
      id: 'FF003',
      title: 'Alumni Feedback Survey',
      targetAudience: ['Alumni'],
      questions: ['Career preparedness', 'Curriculum relevance', 'Suggestions for improvement'],
      active: true,
      createdOn: dateMinusDays(90),
    },
    {
      id: 'FF004',
      title: 'Parent Satisfaction Survey',
      targetAudience: ['Parent'],
      questions: ['Communication from college', 'Student welfare', 'Fee transparency', 'Overall satisfaction'],
      active: true,
      createdOn: dateMinusDays(60),
    },
    {
      id: 'FF005',
      title: 'Stakeholder Open Feedback',
      targetAudience: ['Student', 'Faculty', 'Parent', 'Alumni', 'Other'],
      questions: ['Quality of services', 'Responsiveness of administration', 'Suggestions'],
      active: true,
      createdOn: dateMinusDays(30),
    },
  ]
}

function buildIAActivities(): IAActivity[] {
  const types: IAActivity['type'][] = ['Written', 'MCQ', 'Practical', 'OSCE', 'Viva', 'Seminar']
  const years: YearLevel[] = ['1st Year', '2nd Year', '3rd Year']
  const out: IAActivity[] = []
  let id = 1
  for (const year of years) {
    for (const subject of getAllowedSubjectsForYear(year)) {
      out.push({
        id: `IAA${String(id++).padStart(4, '0')}`,
        name: `${subject} — ${pick(['IA Test 1', 'IA Test 2', 'Practical OSCE', 'Seminar'])}`,
        subject,
        year,
        type: pick(types),
        weightage: pick([10, 15, 20, 25]),
        maxMarks: pick([20, 25, 50]),
        active: true,
      })
    }
  }
  return out.slice(0, 24)
}

function buildPracticalBatches(students: Student[]): PracticalBatch[] {
  const out: PracticalBatch[] = []
  const years: YearLevel[] = ['1st Year', '2nd Year', '3rd Year']
  let id = 1
  for (const year of years) {
    for (const subject of getAllowedSubjectsForYear(year).slice(0, 2)) {
      for (let b = 1; b <= 3; b++) {
        const count = students.filter((s) => s.year === year).length
        out.push({
          id: `PB${String(id++).padStart(4, '0')}`,
          name: `${subject} Batch ${b}`,
          year,
          subject,
          batch: `Batch ${b}`,
          studentCount: Math.min(20, Math.floor(count / 3)),
          capacity: 20,
        })
      }
    }
  }
  return out
}

function buildAcademicUnits(students: Student[]): AcademicUnit[] {
  const out: AcademicUnit[] = []
  const years: YearLevel[] = ['1st Year', '2nd Year', '3rd Year', '4th Year']
  let id = 1
  for (const year of years) {
    const yearStudents = students.filter((s) => s.year === year)
    for (let u = 1; u <= 4; u++) {
      const slice = yearStudents.slice((u - 1) * 15, u * 15)
      out.push({
        id: `AU${String(id++).padStart(4, '0')}`,
        name: `Unit ${u}`,
        year,
        batch: yearStudents[0]?.batch || '2025-26',
        studentCount: slice.length,
        rollFrom: slice[0]?.rollNo,
        rollTo: slice[slice.length - 1]?.rollNo,
      })
    }
  }
  return out
}

function buildFacultyMonthlyAllocations(faculty: Faculty[], timetable: TimetableSlot[]): FacultyMonthlyAllocation[] {
  const month = new Date().toISOString().slice(0, 7)
  const out: FacultyMonthlyAllocation[] = []
  const seen = new Set<string>()
  let id = 1
  for (const slot of timetable) {
    if (!slot.facultyId || !slot.year) continue
    const key = `${month}|${slot.year}|${slot.subject}|${slot.facultyId}`
    if (seen.has(key)) continue
    seen.add(key)
    const ff = faculty.find((f) => f.id === slot.facultyId)
    out.push({
      id: `FMA${String(id++).padStart(4, '0')}`,
      month,
      year: slot.year,
      subject: slot.subject,
      facultyId: slot.facultyId,
      facultyName: ff?.name || slot.faculty,
      sessions: 8 + (id % 5),
      hours: 16 + (id % 8),
    })
    if (out.length >= 24) break
  }
  return out
}

/** Ensure all module arrays exist without injecting demo/sample records. */
export function ensureExtendedModules(data: SeedData) {
  const ensure = <K extends keyof SeedData>(key: K) => {
    if (!Array.isArray(data[key])) {
      data[key] = [] as SeedData[K]
    }
  }

  ensure('feeLedgers')
  ensure('feeHeads')
  ensure('examFeeStructures')
  ensure('examApplications')
  ensure('panelFees')
  ensure('examAttemptCertificates')
  ensure('sanctionedPosts')
  ensure('staffActivities')
  ensure('admissionFeePackages')
  if (!data.admissionFeePackages.length) {
    data.admissionFeePackages = buildAdmissionFeePackages()
  }
  for (const a of data.staffActivities) {
    if ((a.type as string) === 'FDP') a.type = 'Others'
  }
  for (const a of data.assessments) {
    if ((a.activityType as string) === 'Test') a.activityType = 'Unit Test'
  }
  ensure('clinicalSessions')
  ensure('clinicalUnits')
  ensure('feedbackForms')
  ensure('iaActivities')
  ensure('practicalBatches')
  ensure('academicUnits')
  ensure('facultyMonthlyAllocations')
  ensure('clinicalDepartments')
  ensure('clinicalBatches')
  ensure('internshipDepartments')
  ensure('internshipBatches')
  ensure('internshipSessions')
  ensure('storeUsers')
  ensureStoreExtendedModules(data)
  ensure('hostelBlocks')
  ensure('hostelRooms')
  ensure('hostelRegistrations')
  ensure('hostelTransfers')
  ensure('hostelFees')
  ensure('hostelAttendance')
  ensure('hostelVisitors')
  ensure('hostelLeaves')
  ensure('hostelComplaints')
  ensure('messMenus')
  ensure('hostelStaff')
  ensure('hostelInventory')
  ensure('libraryBooks')
  ensure('libraryMembers')
  ensure('libraryIssues')
  ensure('libraryReservations')
  ensure('libraryFines')
  ensure('libraryDigital')
  ensure('libraryVendors')
  ensure('libraryPurchases')
  ensure('libraryLostDamage')
  ensure('libraryAttendance')
  ensure('pgResidents')
  ensure('pgAdmissions')
  ensure('pgNeetRecords')
  ensure('pgJoiningRecords')

  for (const row of data.pgJoiningRecords ?? []) {
    migrateLegacyJoiningRecord(row)
  }

  ensure('pgDepartmentAllocations')
  ensure('pgBatches')
  ensure('pgYearProgressions')

  if (!data.pgAdmissions?.length && data.students?.some(isPgStudent)) {
    const built = buildPgResidentModuleDemo(data.students)
    data.pgResidents = built.pgResidents
    data.pgAdmissions = built.pgAdmissions
    data.pgNeetRecords = []
    data.pgJoiningRecords = built.pgJoiningRecords
    data.pgDepartmentAllocations = built.pgDepartmentAllocations
    data.pgBatches = built.pgBatches
    data.pgYearProgressions = built.pgYearProgressions
  }

  ensure('pgAttendance')
  ensure('pgLeaveAdjustments')
  ensure('pgBiometricDevices')

  for (const row of data.pgAttendance ?? []) {
    if (!(row as PgAttendanceRecord).sessionType) (row as PgAttendanceRecord).sessionType = 'Daily'
    if (!(row as PgAttendanceRecord).source) (row as PgAttendanceRecord).source = 'Manual'
  }

  if (!data.pgAttendance?.length && data.students?.some(isPgStudent)) {
    const built = buildPgAttendanceDemo(data.students)
    data.pgAttendance = built.pgAttendance
    data.pgLeaveAdjustments = built.pgLeaveAdjustments
    data.pgBiometricDevices = built.pgBiometricDevices
  }

  ensure('pgDutyRosters')
  ensure('pgRotationPostings')
  ensure('pgPostings')

  if (!data.pgPostings?.length && data.students?.some(isPgStudent)) {
    data.pgPostings = buildPgPostingsDemo(data.students)
  }
  ensure('pgLogbookEntries')

  for (const row of data.pgLogbookEntries ?? []) {
    migrateLegacyLogbookEntry(row)
  }

  if (!data.pgLogbookEntries?.length && data.students?.some(isPgStudent)) {
    data.pgLogbookEntries = buildPgLogbookDemo(data.students)
  }

  ensure('pgCompetencies')

  for (const row of data.pgCompetencies ?? []) {
    migrateLegacyCompetencyRecord(row)
  }

  if (!data.pgCompetencies?.length && data.students?.some(isPgStudent)) {
    data.pgCompetencies = buildPgCompetenciesDemo(data.students)
  }

  ensure('pgAssessments')

  data.pgAssessments = ensurePgAssessmentsMerged(
    data.pgAssessments ?? [],
    data.pgFacultyEvaluations ?? [],
    data.faculty ?? []
  )

  for (const row of data.pgAssessments ?? []) {
    migrateLegacyPgAssessment(row)
  }

  if (!data.pgAssessments?.length && data.students?.some(isPgStudent)) {
    data.pgAssessments = buildPgAssessmentsDemo(data.students, data.faculty ?? [])
  }

  ensure('pgFacultyEvaluations')
  ensure('pgAcademicActivities')

  for (const row of data.pgAcademicActivities ?? []) {
    migrateLegacyAcademicActivity(row)
  }

  if (!data.pgAcademicActivities?.length && data.students?.some(isPgStudent)) {
    data.pgAcademicActivities = buildPgAcademicActivitiesDemo(data.students, data.faculty ?? [])
  }

  ensure('pgResearchTheses')

  for (const row of data.pgResearchTheses ?? []) {
    migrateLegacyResearchThesis(row)
  }

  if (!data.pgResearchTheses?.length && data.students?.some(isPgStudent)) {
    data.pgResearchTheses = buildPgResearchThesesDemo(data.students, data.faculty ?? [])
  }

  ensure('pgExamEligibility')

  for (const row of data.pgExamEligibility ?? []) {
    migrateLegacyExamEligibility(row)
  }

  if (!data.pgExamEligibility?.length && data.students?.some(isPgStudent)) {
    data.pgExamEligibility = buildPgExamEligibilityDemo(data.students)
  }

  const pgLogin = ensurePgStudentLogins(data.students ?? [], data.users ?? [])
  data.users = pgLogin.users

  const facLogin = ensurePgFacultyLogins(data.faculty ?? [], data.users ?? [])
  data.users = facLogin.users

  if (!data.departments?.length) data.departments = [...DEPARTMENTS]
  if (!data.years?.length) data.years = [...YEAR_LEVELS]

  if (!data.batches?.length && (data.students?.some((s) => s.status === 'Active') ?? false)) {
    data.batches = defaultAcademicBatches()
  }

  for (const adm of data.admissions ?? []) {
    if (!adm.documentChecklist?.length) {
      adm.documentChecklist = defaultAdmissionDocuments(adm.documentsVerified)
    }
  }
}

function buildHostel(students: Student[]) {
  const blocks: HostelBlock[] = [
    { id: 'HB001', name: 'Vivekananda Block', type: 'Boys', floors: 4, warden: 'Mr. Ramesh K', createdAt: dateMinusDays(800) },
    { id: 'HB002', name: 'Saraswati Block', type: 'Girls', floors: 4, warden: 'Mrs. Lakshmi P', createdAt: dateMinusDays(800) },
  ]

  const rooms: HostelRoom[] = []
  let roomSeq = 1
  for (const block of blocks) {
    for (let floor = 1; floor <= block.floors; floor++) {
      for (let r = 1; r <= 8; r++) {
        const cap = pick([2, 2, 3] as const)
        const occ = between(0, cap)
        rooms.push({
          id: `HR${String(roomSeq++).padStart(4, '0')}`,
          blockId: block.id,
          blockName: block.name,
          roomNo: `${floor}${String(r).padStart(2, '0')}`,
          floor,
          capacity: cap,
          occupied: occ,
          type: cap === 2 ? 'Double' : 'Triple',
          status: occ === 0 ? 'Available' : occ >= cap ? 'Full' : 'Partial',
        })
      }
    }
  }

  const hostelStudents = students.filter((s) => s.status === 'Active').slice(0, 100)
  const registrations: HostelRegistration[] = []
  const transfers: HostelTransfer[] = []
  const fees: HostelFeeRecord[] = []
  const attendance: HostelAttendance[] = []
  const visitors: HostelVisitor[] = []
  const leaves: HostelLeave[] = []
  const complaints: HostelComplaint[] = []

  let regSeq = 1
  for (const s of hostelStudents) {
    const room = pick(rooms.filter((r) => r.occupied < r.capacity && r.status !== 'Maintenance'))
    if (!room) continue
    const bedNo = String(room.occupied + 1)
    room.occupied += 1
    room.status = room.occupied >= room.capacity ? 'Full' : 'Partial'
    registrations.push({
      id: `HREG${String(regSeq++).padStart(4, '0')}`,
      studentId: s.id,
      studentName: s.name,
      rollNo: s.rollNo,
      year: s.year,
      blockId: room.blockId,
      blockName: room.blockName,
      roomId: room.id,
      roomNo: room.roomNo,
      bedNo,
      registeredOn: dateMinusDays(between(30, 400)),
      status: 'Active',
      academicYear: '2025-26',
    })
    fees.push({
      id: `HF${String(regSeq).padStart(4, '0')}`,
      studentId: s.id,
      studentName: s.name,
      type: pick(['Hostel', 'Mess']),
      amount: pick([85000, 45000, 120000]),
      dueDate: dateAddDays(between(-30, 60)),
      paidOn: rand() > 0.35 ? dateMinusDays(between(1, 45)) : undefined,
      status: pick(['Paid', 'Paid', 'Pending', 'Overdue']),
      academicYear: '2025-26',
    })
  }

  for (let i = 0; i < 8; i++) {
    const reg = pick(registrations)
    const toRoom = pick(rooms.filter((r) => r.id !== reg.roomId && r.occupied < r.capacity))
    if (!toRoom) continue
    transfers.push({
      id: `HTR${String(i + 1).padStart(4, '0')}`,
      registrationId: reg.id,
      studentId: reg.studentId,
      studentName: reg.studentName,
      fromRoom: reg.roomNo,
      toRoomId: toRoom.id,
      toRoom: toRoom.roomNo,
      fromBed: reg.bedNo,
      toBed: String(toRoom.occupied + 1),
      requestedOn: dateMinusDays(between(5, 40)),
      approvedOn: rand() > 0.3 ? dateMinusDays(between(1, 4)) : undefined,
      status: pick(['Pending', 'Approved', 'Approved', 'Rejected']),
      reason: pick(['Roommate conflict', 'Medical reason', 'Block change request']),
    })
  }

  for (let i = 0; i < 60; i++) {
    const reg = pick(registrations)
    attendance.push({
      id: `HAT${String(i + 1).padStart(4, '0')}`,
      date: dateMinusDays(between(0, 14)),
      studentId: reg.studentId,
      studentName: reg.studentName,
      roomNo: reg.roomNo,
      status: pick(['Present', 'Present', 'Present', 'Absent', 'On Leave']),
      markedBy: 'Warden',
    })
  }

  for (let i = 0; i < 25; i++) {
    const reg = pick(registrations)
    visitors.push({
      id: `HV${String(i + 1).padStart(4, '0')}`,
      visitorName: buildName(),
      relation: pick(['Parent', 'Sibling', 'Guardian', 'Friend']),
      studentId: reg.studentId,
      studentName: reg.studentName,
      roomNo: reg.roomNo,
      visitDate: dateMinusDays(between(0, 20)),
      inTime: `${between(9, 16)}:${pick(['00', '15', '30'])}`,
      outTime: rand() > 0.2 ? `${between(17, 20)}:00` : undefined,
      idProof: 'Aadhaar',
      status: rand() > 0.15 ? 'Checked Out' : 'Inside',
      approvedBy: 'Security',
    })
  }

  for (let i = 0; i < 18; i++) {
    const reg = pick(registrations)
    leaves.push({
      id: `HLV${String(i + 1).padStart(4, '0')}`,
      studentId: reg.studentId,
      studentName: reg.studentName,
      roomNo: reg.roomNo,
      fromDate: dateAddDays(between(-5, 10)),
      toDate: dateAddDays(between(11, 20)),
      reason: pick(['Home visit', 'Medical leave', 'Family function', 'Exam preparation at home']),
      status: pick(['Pending', 'Approved', 'Approved', 'Rejected']),
      requestedOn: dateMinusDays(between(1, 15)),
      approvedBy: rand() > 0.4 ? 'Warden' : undefined,
    })
  }

  for (let i = 0; i < 22; i++) {
    const reg = pick(registrations)
    complaints.push({
      id: `HCP${String(i + 1).padStart(4, '0')}`,
      studentId: reg.studentId,
      studentName: reg.studentName,
      category: pick(['Maintenance', 'Food', 'Water', 'Electricity', 'Cleanliness', 'Wi-Fi']),
      subject: pick(['Leaking tap', 'Mess food quality', 'Power outage', 'Room cleaning', 'Wi-Fi slow']),
      description: pick([
        'Please attend at the earliest.',
        'Issue persisting for a week.',
        'Needs urgent attention.',
      ]),
      status: pick(['Open', 'In Progress', 'Resolved', 'Closed']),
      raisedOn: dateMinusDays(between(1, 45)),
      resolvedOn: rand() > 0.5 ? dateMinusDays(between(0, 5)) : undefined,
      assignedTo: pick(['Caretaker', 'Mess Manager', 'Electrician']),
    })
  }

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const meals: MessMenu['meal'][] = ['Breakfast', 'Lunch', 'Snacks', 'Dinner']
  const messMenus: MessMenu[] = []
  let menuId = 1
  for (const day of days) {
    for (const meal of meals) {
      messMenus.push({
        id: `MM${String(menuId++).padStart(3, '0')}`,
        day,
        meal,
        items:
          meal === 'Breakfast'
            ? ['Idli', 'Sambar', 'Chutney', 'Tea']
            : meal === 'Lunch'
            ? ['Rice', 'Sambar', 'Vegetable curry', 'Curd', 'Papad']
            : meal === 'Snacks'
            ? ['Biscuits', 'Tea/Coffee']
            : ['Chapati', 'Dal', 'Sabzi', 'Rice', 'Sweet'],
        effectiveFrom: dateMinusDays(7),
      })
    }
  }

  const staff: HostelStaff[] = [
    { id: 'HST001', name: 'Mr. Ramesh K', role: 'Warden', blockId: 'HB001', blockName: 'Vivekananda Block', phone: '+91 98450 22001', shift: 'Day', status: 'Active', joinedOn: dateMinusDays(900) },
    { id: 'HST002', name: 'Mrs. Lakshmi P', role: 'Warden', blockId: 'HB002', blockName: 'Saraswati Block', phone: '+91 98450 22002', shift: 'Day', status: 'Active', joinedOn: dateMinusDays(850) },
    { id: 'HST003', name: 'Suresh N', role: 'Caretaker', blockId: 'HB001', blockName: 'Vivekananda Block', phone: '+91 98450 22003', shift: 'Night', status: 'Active', joinedOn: dateMinusDays(400) },
    { id: 'HST004', name: 'Rajesh M', role: 'Security', phone: '+91 98450 22004', shift: 'Rotating', status: 'Active', joinedOn: dateMinusDays(600) },
    { id: 'HST005', name: 'Anita S', role: 'Cook', blockName: 'Central Mess', phone: '+91 98450 22005', shift: 'Morning', status: 'Active', joinedOn: dateMinusDays(500) },
    { id: 'HST006', name: 'Kumar V', role: 'Cleaner', blockId: 'HB002', blockName: 'Saraswati Block', phone: '+91 98450 22006', shift: 'Morning', status: 'Active', joinedOn: dateMinusDays(300) },
  ]

  const inventory: HostelInventoryItem[] = [
    { id: 'HIN001', name: 'Cleaning Liquid', category: 'Consumables', quantity: 45, unit: 'L', minStock: 20, location: 'Store Room', lastRestocked: dateMinusDays(10) },
    { id: 'HIN002', name: 'Bed Sheets', category: 'Linen', quantity: 120, unit: 'Pcs', minStock: 50, location: 'Linen Store', lastRestocked: dateMinusDays(30) },
    { id: 'HIN003', name: 'Rice (Mess)', category: 'Mess Provisions', quantity: 800, unit: 'Kg', minStock: 200, location: 'Mess Store', lastRestocked: dateMinusDays(5) },
    { id: 'HIN004', name: 'CFL Bulbs', category: 'Electrical', quantity: 35, unit: 'Pcs', minStock: 15, location: 'Maintenance', lastRestocked: dateMinusDays(20) },
    { id: 'HIN005', name: 'Mosquito Repellent', category: 'Consumables', quantity: 8, unit: 'L', minStock: 10, location: 'Store Room', lastRestocked: dateMinusDays(45) },
  ]

  return {
    blocks,
    rooms,
    registrations,
    transfers,
    fees,
    attendance,
    visitors,
    leaves,
    complaints,
    messMenus,
    staff,
    inventory,
  }
}

function buildLibrary(students: Student[], faculty: Faculty[]) {
  const bookSeeds = [
    { title: "Gray's Anatomy for Students", author: 'Drake et al.', category: 'Anatomy', isbn: '9780323393047' },
    { title: "Harrison's Principles of Internal Medicine", author: 'Jameson et al.', category: 'Medicine', isbn: '9781264268504' },
    { title: "Robbins & Cotran Pathologic Basis of Disease", author: 'Kumar et al.', category: 'Pathology', isbn: '9780323531137' },
    { title: 'Guyton and Hall Textbook of Medical Physiology', author: 'Hall', category: 'Physiology', isbn: '9780323597126' },
    { title: 'Essential Microbiology for Dentistry', author: 'Lakshman Samaranayake', category: 'Microbiology', isbn: '9780702074567' },
    { title: 'Park Textbook of Preventive and Social Medicine', author: 'Park', category: 'Community Medicine', isbn: '9788194434980' },
    { title: 'Bailey & Love Short Practice of Surgery', author: 'Williams et al.', category: 'Surgery', isbn: '9781444121270' },
    { title: 'DC Dutta Obstetrics', author: 'Konar', category: 'OBG', isbn: '9789352703847' },
    { title: 'Nelson Textbook of Pediatrics', author: 'Kliegman', category: 'Paediatrics', isbn: '9780323529501' },
    { title: 'Pharmacology and Pharmacotherapeutics', author: 'Satoskar', category: 'Pharmacology', isbn: '9788131243614' },
    { title: 'Forensic Medicine & Toxicology', author: 'Reddy', category: 'Forensic Medicine', isbn: '9788181479798' },
    { title: 'Medical Biochemistry', author: 'Baynes', category: 'Biochemistry', isbn: '9780702072990' },
  ]

  const books: LibraryBook[] = bookSeeds.map((b, i) => {
    const total = between(3, 12)
    const avail = between(0, total)
    const code = `LIB${String(i + 1).padStart(5, '0')}`
    return {
      id: `LB${String(i + 1).padStart(4, '0')}`,
      title: b.title,
      author: b.author,
      isbn: b.isbn,
      barcode: code,
      qrCode: `QR-${code}`,
      category: b.category,
      publisher: pick(['Elsevier', 'Jaypee', 'McGraw Hill', 'Wolters Kluwer']),
      edition: `${between(1, 8)}th`,
      totalCopies: total,
      availableCopies: avail,
      shelfLocation: `${pick(['A', 'B', 'C', 'D'])}-${between(1, 4)}-${between(1, 20)}`,
      status: avail === 0 ? 'Out of Stock' : avail <= 2 ? 'Limited' : 'Available',
    }
  })

  const members: LibraryMember[] = []
  let memSeq = 1
  for (const s of students.filter((x) => x.status === 'Active').slice(0, 120)) {
    members.push({
      id: `LM${String(memSeq++).padStart(4, '0')}`,
      linkedId: s.id,
      name: s.name,
      type: 'Student',
      cardNo: `LC-S-${String(memSeq).padStart(5, '0')}`,
      email: s.email,
      maxBooks: 3,
      booksIssued: between(0, 2),
      fineBalance: rand() > 0.85 ? between(50, 500) : 0,
      status: 'Active',
      registeredOn: dateMinusDays(between(30, 400)),
    })
  }
  for (const f of faculty.filter((x) => x.status === 'Active').slice(0, 40)) {
    members.push({
      id: `LM${String(memSeq++).padStart(4, '0')}`,
      linkedId: f.id,
      name: f.name,
      type: 'Faculty',
      cardNo: `LC-F-${String(memSeq).padStart(5, '0')}`,
      email: f.email,
      maxBooks: 5,
      booksIssued: between(0, 3),
      fineBalance: 0,
      status: 'Active',
      registeredOn: dateMinusDays(between(100, 800)),
    })
  }

  const issues: LibraryIssue[] = []
  for (let i = 0; i < 45; i++) {
    const member = pick(members)
    const book = pick(books)
    const issueDate = dateMinusDays(between(1, 45))
    const dueDate = dateAddDays(between(7, 14))
    const returned = rand() > 0.35
    const overdue = !returned && dueDate < new Date().toISOString().slice(0, 10)
    issues.push({
      id: `LI${String(i + 1).padStart(4, '0')}`,
      bookId: book.id,
      bookTitle: book.title,
      barcode: book.barcode,
      memberId: member.id,
      memberName: member.name,
      memberType: member.type,
      issueDate,
      dueDate,
      returnDate: returned ? dateMinusDays(between(0, 5)) : undefined,
      status: returned ? 'Returned' : overdue ? 'Overdue' : 'Issued',
    })
  }

  const reservations: LibraryReservation[] = []
  for (let i = 0; i < 15; i++) {
    const member = pick(members)
    const outOfStock = books.filter((b) => b.availableCopies === 0)
    const book = pick(outOfStock.length ? outOfStock : books)
    reservations.push({
      id: `LR${String(i + 1).padStart(4, '0')}`,
      bookId: book.id,
      bookTitle: book.title,
      memberId: member.id,
      memberName: member.name,
      memberType: member.type,
      reservedOn: dateMinusDays(between(0, 10)),
      expiresOn: dateAddDays(between(3, 7)),
      status: pick(['Active', 'Active', 'Fulfilled', 'Expired']),
    })
  }

  const fines: LibraryFine[] = []
  for (let i = 0; i < 12; i++) {
    const member = pick(members.filter((m) => m.fineBalance > 0) || members)
    fines.push({
      id: `LF${String(i + 1).padStart(4, '0')}`,
      memberId: member.id,
      memberName: member.name,
      issueId: pick(issues.filter((x) => x.status === 'Overdue'))?.id,
      reason: pick(['Overdue', 'Overdue', 'Lost', 'Damaged']),
      amount: between(50, 800),
      status: pick(['Pending', 'Pending', 'Paid', 'Waived']),
      raisedOn: dateMinusDays(between(1, 30)),
      paidOn: rand() > 0.5 ? dateMinusDays(between(0, 5)) : undefined,
    })
  }

  const digital: LibraryDigitalResource[] = [
    { id: 'LD001', title: 'PubMed Central', type: 'Database', url: 'https://pubmed.ncbi.nlm.nih.gov/', accessLevel: 'All', active: true },
    { id: 'LD002', title: 'NEJM Journal Watch', type: 'Journal', url: 'https://www.jwatch.org/', accessLevel: 'Faculty', publisher: 'NEJM', active: true },
    { id: 'LD003', title: 'ClinicalKey Student', type: 'E-Book', url: 'https://www.clinicalkey.com/', accessLevel: 'Student', publisher: 'Elsevier', active: true },
    { id: 'LD004', title: 'Cochrane Library', type: 'Database', url: 'https://www.cochranelibrary.com/', accessLevel: 'All', active: true },
    { id: 'LD005', title: 'Indian Journal of Medical Research', type: 'Journal', url: 'https://journals.lww.com/ijmr/', accessLevel: 'All', publisher: 'ICMR', active: true },
    { id: 'LD006', title: 'Anatomy Video Atlas', type: 'Video Lecture', author: 'JJMMC Faculty', url: 'https://jjmmc.in/library/videos', accessLevel: 'Student', active: true },
  ]

  const vendors: LibraryVendor[] = [
    { id: 'LV001', name: 'Jaypee Brothers Medical Publishers', contact: 'Sales Desk', phone: '+91 11 2327 1234', email: 'orders@jaypeebrothers.com' },
    { id: 'LV002', name: 'Elsevier India', contact: 'Institutional Sales', phone: '+91 124 411 1234', email: 'india@elsevier.com' },
    { id: 'LV003', name: 'CBS Publishers & Distributors', contact: 'Mr. Sharma', phone: '+91 11 2383 1234', email: 'cbs@cbspd.com' },
  ]

  const purchases: LibraryPurchase[] = []
  for (let i = 0; i < 8; i++) {
    const vendor = pick(vendors)
    const items = Array.from({ length: between(2, 4) }).map(() => {
      const book = pick(books)
      const qty = between(1, 5)
      const price = between(800, 4500)
      return { bookTitle: book.title, quantity: qty, unitPrice: price }
    })
    const total = items.reduce((a, r) => a + r.quantity * r.unitPrice, 0)
    purchases.push({
      id: `LP${String(i + 1).padStart(4, '0')}`,
      vendorId: vendor.id,
      vendorName: vendor.name,
      billNo: `LIB/BILL/${2025}/${100 + i}`,
      purchaseDate: dateMinusDays(between(10, 180)),
      items,
      total,
      status: pick(['Received', 'Received', 'Ordered']),
    })
  }

  const lostDamage: LibraryLostDamage[] = []
  for (let i = 0; i < 6; i++) {
    const book = pick(books)
    const member = pick(members)
    lostDamage.push({
      id: `LLD${String(i + 1).padStart(3, '0')}`,
      bookId: book.id,
      bookTitle: book.title,
      barcode: book.barcode,
      memberId: member.id,
      memberName: member.name,
      type: pick(['Lost', 'Damaged']),
      reportedOn: dateMinusDays(between(5, 90)),
      replacementCost: between(500, 3500),
      status: pick(['Open', 'Resolved', 'Written Off']),
      notes: pick(['Cover torn', 'Not returned after due date', 'Water damage']),
    })
  }

  const libAttendance: LibraryAttendance[] = []
  for (let i = 0; i < 50; i++) {
    const member = pick(members)
    libAttendance.push({
      id: `LAT${String(i + 1).padStart(4, '0')}`,
      date: dateMinusDays(between(0, 14)),
      memberId: member.id,
      memberName: member.name,
      memberType: member.type,
      inTime: `${between(8, 18)}:${pick(['00', '15', '30'])}`,
      outTime: rand() > 0.2 ? `${between(12, 21)}:00` : undefined,
      purpose: pick(['Study', 'Reference', 'Issue/Return', 'Reading Hall']),
    })
  }

  return { books, members, issues, reservations, fines, digital, vendors, purchases, lostDamage, libAttendance }
}

function isSeniorDesignation(f: { designation: string }) {
  return f.designation.includes('Professor') || f.designation.includes('Associate')
}

/** Full demo dataset for local testing — students, faculty, fees, hostel, library, store, etc. */
export function buildDemoSeed(): SeedData {
  seededRandom = 42

  const batches = defaultAcademicBatches()
  const students = buildStudentsForAdmissionBatches(batches)
  applyHandwrittenStudentCleanups(students)
  for (const s of students) {
    if (!s.courseType) s.courseType = 'MBBS'
  }
  students.push(...buildPgStudents())

  const faculty = buildFaculty(45)
  markClinicalFacultyInternshipPermit(faculty)

  const users = buildDemoUsers(faculty, students)
  const admissions = buildAdmissions(25)
  const fees = buildFees(students)
  const timetable = buildTimetable(faculty)
  assignDemoFacultyTimetableSlots(timetable, faculty)
  const attendance = buildAttendance(students)
  const results = buildExamResults(students)
  const subjectProjects = buildSubjectProjects(students)
  const assessments = buildAssessments(15)
  const certificates = buildCertificates(students)
  const internships = buildInternships(students)
  sanitizeInternshipHospitals(internships)
  const postings = buildClinicalPostings(students)
  const payroll = buildPayroll(faculty)
  const storeBundle = buildStore()
  const feedback = buildFeedbacks()
  const feedbackForms = buildFeedbackForms()
  const notifications = buildNotifications()
  const feeLedgers = buildFeeLedgers()
  const feeHeads = buildFeeHeads()
  const examFeeStructures = buildExamFeeStructures()
  const examApplications = buildExamApplications(students)
  const panelFees = buildPanelFees(faculty)
  const examAttemptCertificates = buildExamAttemptCertificates(students)
  const sanctionedPosts = buildSanctionedPosts(faculty)
  const admissionFeePackages = buildAdmissionFeePackages()
  const staffActivities = buildStaffActivities(faculty)
  const internshipSessions = buildInternshipSessions()
  const clinicalSessions = buildClinicalSessions()
  const clinicalUnits = buildClinicalUnits(faculty)
  const iaActivities = buildIAActivities()
  const practicalBatches = buildPracticalBatches(students)
  const academicUnits = rebuildAcademicUnitsFromCohortSizes(students, batches)
  const facultyMonthlyAllocations = buildFacultyMonthlyAllocations(faculty, timetable)
  const lms = buildLMSResources()
  const hostel = buildHostel(students)
  const library = buildLibrary(students, faculty)
  const pgResidentModule = buildPgResidentModuleDemo(students)
  const pgAttendanceModule = buildPgAttendanceDemo(students)
  const pgPostingsDemo = buildPgPostingsDemo(students)
  const pgLogbookDemo = buildPgLogbookDemo(students)
  const pgCompetenciesDemo = buildPgCompetenciesDemo(students)
  const pgAssessmentsDemo = buildPgAssessmentsDemo(students, faculty)
  const pgAcademicActivitiesDemo = buildPgAcademicActivitiesDemo(students, faculty)
  const pgResearchThesesDemo = buildPgResearchThesesDemo(students, faculty)
  const pgExamEligibilityDemo = buildPgExamEligibilityDemo(students)

  return {
    users,
    students,
    faculty,
    admissions,
    admissionFeePackages,
    fees,
    timetable,
    attendance,
    results,
    subjectProjects,
    assessments,
    certificates,
    internships,
    postings,
    payroll,
    store: storeBundle.items,
    storeDepartments: storeBundle.departments,
    storeGroups: storeBundle.groups,
    storeVendors: storeBundle.vendors,
    storeUsers: storeBundle.users,
    storeItems: storeBundle.items,
    storePurchases: storeBundle.purchases,
    storeIndents: storeBundle.indents,
    storeIssues: storeBundle.issues,
    storeLedger: storeBundle.ledger,
    feedback,
    feedbackForms,
    feeLedgers,
    feeHeads,
    examFeeStructures,
    examApplications,
    panelFees,
    examAttemptCertificates,
    sanctionedPosts,
    staffActivities,
    clinicalSessions,
    clinicalUnits,
    iaActivities,
    practicalBatches,
    academicUnits,
    facultyMonthlyAllocations,
    lms,
    notifications,
    clinicalDepartments: [...DEFAULT_CLINICAL_DEPARTMENTS],
    clinicalBatches: [...DEFAULT_CLINICAL_BATCHES],
    internshipDepartments: [...DEFAULT_INTERNSHIP_DEPARTMENTS],
    internshipBatches: [...DEFAULT_INTERNSHIP_BATCHES],
    internshipSessions,
    hostelBlocks: hostel.blocks,
    hostelRooms: hostel.rooms,
    hostelRegistrations: hostel.registrations,
    hostelTransfers: hostel.transfers,
    hostelFees: hostel.fees,
    hostelAttendance: hostel.attendance,
    hostelVisitors: hostel.visitors,
    hostelLeaves: hostel.leaves,
    hostelComplaints: hostel.complaints,
    messMenus: hostel.messMenus,
    hostelStaff: hostel.staff,
    hostelInventory: hostel.inventory,
    libraryBooks: library.books,
    libraryMembers: library.members,
    libraryIssues: library.issues,
    libraryReservations: library.reservations,
    libraryFines: library.fines,
    libraryDigital: library.digital,
    libraryVendors: library.vendors,
    libraryPurchases: library.purchases,
    libraryLostDamage: library.lostDamage,
    libraryAttendance: library.libAttendance,
    pgResidents: pgResidentModule.pgResidents,
    pgAdmissions: pgResidentModule.pgAdmissions,
    pgNeetRecords: [],
    pgJoiningRecords: pgResidentModule.pgJoiningRecords,
    pgDepartmentAllocations: pgResidentModule.pgDepartmentAllocations,
    pgBatches: pgResidentModule.pgBatches,
    pgYearProgressions: pgResidentModule.pgYearProgressions,
    pgAttendance: pgAttendanceModule.pgAttendance,
    pgLeaveAdjustments: pgAttendanceModule.pgLeaveAdjustments,
    pgBiometricDevices: pgAttendanceModule.pgBiometricDevices,
    pgDutyRosters: [],
    pgRotationPostings: [],
    pgPostings: pgPostingsDemo,
    pgLogbookEntries: pgLogbookDemo,
    pgCompetencies: pgCompetenciesDemo,
    pgAssessments: pgAssessmentsDemo,
    pgFacultyEvaluations: [],
    pgAcademicActivities: pgAcademicActivitiesDemo,
    pgResearchTheses: pgResearchThesesDemo,
    pgExamEligibility: pgExamEligibilityDemo,
    departments: [...DEPARTMENTS],
    years: [...YEAR_LEVELS],
    batches,
    rooms: defaultRoomMasters(),
  }
}

/** Empty dataset — upload or import real records via the app. */
export function buildSeed(): SeedData {
  return {
    users: [buildBootstrapAdmin()],
    students: [],
    faculty: [],
    admissions: [],
    fees: [],
    timetable: [],
    attendance: [],
    results: [],
    subjectProjects: [],
    assessments: [],
    certificates: [],
    internships: [],
    postings: [],
    payroll: [],
    store: [],
    storeDepartments: [],
    storeGroups: [],
    storeVendors: [],
    storeUsers: [],
    storeItems: [],
    storePurchases: [],
    storeIndents: [],
    storeIssues: [],
    storeLedger: [],
    storeTransfers: [],
    storeReturns: [],
    storeAssets: [],
    storeBatches: [],
    storeBudgets: [],
    storeAudits: [],
    storeRequisitions: [],
    storeGRNs: [],
    storeLabInventory: [],
    storeDisposals: [],
    storeCompliance: [],
    storeMonthlyExpenditure: [],
    feedback: [],
    feedbackForms: [],
    feeLedgers: [],
    feeHeads: [],
    examFeeStructures: [],
    examApplications: [],
    panelFees: [],
    examAttemptCertificates: [],
    sanctionedPosts: [],
    staffActivities: [],
    admissionFeePackages: [],
    clinicalSessions: [],
    clinicalUnits: [],
    iaActivities: [],
    practicalBatches: [],
    academicUnits: [],
    facultyMonthlyAllocations: [],
    lms: [],
    notifications: [],
    clinicalDepartments: [],
    clinicalBatches: [],
    internshipDepartments: [],
    internshipBatches: [],
    internshipSessions: [],
    hostelBlocks: [],
    hostelRooms: [],
    hostelRegistrations: [],
    hostelTransfers: [],
    hostelFees: [],
    hostelAttendance: [],
    hostelVisitors: [],
    hostelLeaves: [],
    hostelComplaints: [],
    messMenus: [],
    hostelStaff: [],
    hostelInventory: [],
    libraryBooks: [],
    libraryMembers: [],
    libraryIssues: [],
    libraryReservations: [],
    libraryFines: [],
    libraryDigital: [],
    libraryVendors: [],
    libraryPurchases: [],
    libraryLostDamage: [],
    libraryAttendance: [],
    pgResidents: [],
    pgAdmissions: [],
    pgNeetRecords: [],
    pgJoiningRecords: [],
    pgDepartmentAllocations: [],
    pgBatches: [],
    pgYearProgressions: [],
    pgAttendance: [],
    pgLeaveAdjustments: [],
    pgBiometricDevices: [],
    pgDutyRosters: [],
    pgRotationPostings: [],
    pgPostings: [],
    pgLogbookEntries: [],
    pgCompetencies: [],
    pgAssessments: [],
    pgFacultyEvaluations: [],
    pgAcademicActivities: [],
    pgResearchTheses: [],
    pgExamEligibility: [],
    departments: [...DEPARTMENTS],
    years: [...YEAR_LEVELS],
    batches: [],
    rooms: [],
  }
}

function buildLMSResources(): LMSResource[] {
  const now = new Date()
  const iso = (daysAgo: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() - daysAgo)
    return d.toISOString().slice(0, 10)
  }
  return [
    {
      id: 'LMS001',
      title: 'Introduction to Human Anatomy',
      description:
        'Overview of the human body, anatomical planes and terminology. Recommended for 1st year MBBS students.',
      kind: 'video',
      url: 'https://www.youtube.com/watch?v=2uRaUnZPbDI',
      subject: 'Anatomy',
      year: '1st Year',
      department: 'Anatomy',
      tags: ['foundation', 'orientation'],
      visibility: 'unlisted',
      uploadedBy: 'U-FAC0002',
      uploadedByName: 'Dr. Suresh Hanagavadi',
      uploadedAt: iso(8),
      views: 184,
    },
    {
      id: 'LMS002',
      title: 'Cardiovascular Physiology — Lecture 3',
      description:
        'Detailed walkthrough of the cardiac cycle, ECG waveforms and heart sounds.',
      kind: 'video',
      url: 'https://www.youtube.com/watch?v=CWFyxn0qDEU',
      subject: 'Physiology',
      year: '1st Year',
      department: 'Physiology',
      tags: ['heart', 'ECG'],
      visibility: 'unlisted',
      uploadedBy: 'U-FAC0001',
      uploadedByName: 'Dr. Varadendra Kulkarni',
      uploadedAt: iso(5),
      views: 96,
    },
    {
      id: 'LMS003',
      title: 'Histology slides — Epithelial tissue',
      description: 'Reference slide set covering simple, stratified and pseudostratified epithelia.',
      kind: 'image',
      imageData:
        'https://images.unsplash.com/photo-1559757175-08eeb7b5db0a?auto=format&fit=crop&w=1200&q=60',
      subject: 'Anatomy',
      year: '1st Year',
      department: 'Anatomy',
      tags: ['histology', 'slides'],
      visibility: 'public',
      allowDownload: true,
      uploadedBy: 'U-FAC0002',
      uploadedByName: 'Dr. Suresh Hanagavadi',
      uploadedAt: iso(14),
      views: 42,
    },
    {
      id: 'LMS004',
      title: 'Pharmacology Reference — Antihypertensives',
      description: 'External open-access reference from NIH / PubMed for quick revision.',
      kind: 'link',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK554579/',
      subject: 'Pharmacology',
      year: '2nd Year',
      department: 'Pharmacology',
      tags: ['reference', 'revision'],
      visibility: 'public',
      uploadedBy: 'U-admin',
      uploadedByName: 'Administrator',
      uploadedAt: iso(2),
      views: 21,
    },
    {
      id: 'LMS005',
      title: 'OSCE Examination Guidelines — 2025 Batch',
      description:
        'Important instructions for the upcoming OSCE stations. Please read thoroughly before the exam.',
      kind: 'note',
      body:
        'Dear Students,\n\nThe OSCE rotation for the 2025 batch will be held from March 10–20.\n\nStations:\n1. History taking\n2. General examination\n3. System-specific examination\n4. Communication skills\n5. Procedural skill (Suturing / Cannulation)\n\nReport 30 minutes early. Carry hall ticket, ID card, stethoscope and pen-torch.',
      year: 'All',
      department: 'General Medicine',
      visibility: 'restricted',
      tags: ['OSCE', 'exam'],
      uploadedBy: 'U-principal',
      uploadedByName: 'Principal',
      uploadedAt: iso(1),
      views: 211,
    },
  ]
}

