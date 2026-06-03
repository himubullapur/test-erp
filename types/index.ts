export type Role =
  | 'admin'
  | 'principal'
  | 'hod'
  | 'faculty'
  | 'student'
  | 'parent'
  | 'storekeeper'
  | 'pgcoordinator'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  department?: string
  avatar?: string
  phone?: string
  linkedId?: string
  password?: string
  passwordIssued?: string
  mustChangePassword?: boolean
}

export type YearLevel = '1st Year' | '2nd Year' | '3rd Year' | '4th Year' | 'Final Year' | 'Internship'

/** Master: physical teaching space (lecture hall / lab). */
export interface RoomMaster {
  id: string
  name: string
  building?: string
  capacity: number
  type: 'Lecture Hall' | 'Laboratory' | 'Seminar' | 'Clinical Skills' | 'Tutorial'
}

/** Master: MBBS admission batch with optional sub-cohort sizes (e.g. 60+60+60+60). */
export interface AcademicBatch {
  id: string
  name: string
  /** Sub-group sizes within the batch (e.g. [60,60,60,60] for Batch 1). */
  cohortSizes: number[]
  academicYearLabel?: string
}

export interface Student {
  id: string
  rollNo: string
  name: string
  email: string
  phone: string
  year: YearLevel
  department: string
  admissionDate: string
  dob: string
  gender: 'Male' | 'Female' | 'Other'
  bloodGroup: string
  address: string
  parentName: string
  parentPhone: string
  photo?: string
  status: 'Active' | 'Dropped' | 'On Leave'
  feesDue: number
  feesPaid: number
  mentor?: string
  /** Faculty user/faculty row id for mentorship */
  mentorId?: string
  documentsVerified: boolean

  courseType?: string
  batch?: string
  /** Linked academic unit from Batches → Units */
  academicUnitId?: string
  /** Practical/lab groups assigned in Batches → Practical Batches */
  practicalBatchIds?: string[]
  seatAlloted?: string
  /** Phase I (1st Year): home department among mandatory Phase I subjects (Anatomy, Physiology, Biochemistry, Community Medicine). */
  subjectAlloted?: string
  pucRegNo?: string
  motherTongue?: string
  religion?: string
  city?: string
  pinCode?: string
  aadharNumber?: string
  panCardNo?: string
  permanentAddress?: string
  permanentCity?: string
  state?: string
  permanentPincode?: string
  fatherName?: string
  fatherMobile?: string
  fatherAadhar?: string
  fatherPanCard?: string
  fatherEmail?: string
  motherName?: string
  motherMobile?: string
  motherEmail?: string
  studentWhatsapp?: string
  fatherWhatsapp?: string
  motherWhatsapp?: string
  applicationNo?: string
  feesReceiptNo?: string
  permanentState?: string
  /**
   * Phase promotion only: per subject, force cleared (true) or pending (false).
   * Omitted keys use Final / University exam rows as usual.
   */
  phaseSummativeOverrides?: Partial<Record<string, boolean>>
}

/** Medical educational qualification row (MBBS, MD/MS, DM/MCh, PhD) */
export interface MedicalQualification {
  degree: string
  subject: string
  year: string
  college: string
  registrationNo: string
  stateMedicalCouncil: string
}

/** Teaching experience entry for faculty or residents */
export interface TeachingExperience {
  designation: string
  department: string
  institution: string
  from: string
  to: string
  totalYears: number
  totalMonths: number
}

/** NMC inspection record */
export interface NMCInspectionRecord {
  designation: string
  subject: string
  college: string
  dates: string
}

/** Research publication entry */
export interface ResearchPublication {
  title: string
  journal: string
  year: string
  volume: string
  issn: string
  role: string
}

/** Document upload record */
export interface EmployeeDocument {
  type: string
  status: 'Uploaded' | 'Pending' | 'Verified' | 'Rejected'
  fileName?: string
  uploadedAt?: string
}

/** Asset assignment record */
export interface AssignedAsset {
  type: string
  identifier: string
  assignedDate?: string
}

export interface Faculty {
  id: string
  empId: string
  name: string
  email: string
  phone: string
  department: string
  designation: string
  qualification: string
  experience: number
  joinDate: string
  dob: string
  gender: 'Male' | 'Female' | 'Other'
  address: string
  bankAccount: string
  ifsc: string
  pan: string
  photo?: string
  salary: number
  status: 'Active' | 'Retired'
  assignedYears: YearLevel[]
  mentorFor: string[]
  publications: number
  isHOD?: boolean
  isPrincipal?: boolean
  /** Clinical faculty allowed to access Internship module (others are hidden). */
  permittedForInternship?: boolean

  // ── Section 1: Basic Employee Information (extended) ──
  employeeCode?: string
  firstName?: string
  middleName?: string
  lastName?: string
  bloodGroup?: string
  maritalStatus?: string
  nationality?: string
  aadhaarNumber?: string
  passportNumber?: string

  // ── Section 2: Contact Information (extended) ──
  alternateMobile?: string
  emergencyContactName?: string
  emergencyContactNumber?: string
  presentAddress?: string
  permanentAddress?: string
  city?: string
  state?: string
  country?: string
  pinCode?: string

  // ── Section 3: Employment Details (extended) ──
  companyName?: string
  branch?: string
  employeeType?: string
  employmentStatus?: string
  confirmationDate?: string
  reportingManager?: string
  workLocation?: string
  shift?: string
  weeklyOff?: string
  noticePeriod?: string
  probationPeriod?: string
  exitDate?: string
  exitReason?: string

  // ── Section 4: Payroll Extended ──
  salaryStructure?: string
  basicSalary?: number
  hra?: number
  specialAllowance?: number
  pfApplicable?: boolean
  pfNumber?: string
  esiApplicable?: boolean
  esiNumber?: string
  uanNumber?: string
  professionalTax?: number
  tdsApplicable?: boolean
  bankName?: string
  branchName?: string
  paymentMode?: string

  // ── Section 5: Attendance & Biometric ──
  attendanceType?: string
  biometricId?: string
  faceRecognitionEnabled?: boolean
  gpsTrackingEnabled?: boolean
  geoFencingEnabled?: boolean
  allowedRadius?: number
  deviceId?: string
  shiftTiming?: string
  overtimeEligible?: boolean

  // ── Section 6 & 7: Education & Experience ──
  educationDetails?: MedicalQualification[]
  previousCompany?: string
  previousDesignation?: string
  skills?: string

  // ── Section 8: Documents ──
  documents?: EmployeeDocument[]

  // ── Section 9: System & Login ──
  username?: string
  portalAccess?: boolean
  mobileAppAccess?: boolean
  loginRole?: string
  loginPermissions?: string
  lastLogin?: string

  // ── Section 10: Leave Management ──
  casualLeaveBalance?: number
  sickLeaveBalance?: number
  earnedLeaveBalance?: number
  maternityLeave?: number
  leaveApprover?: string

  // ── Section 11: Assets Assigned ──
  assignedAssets?: AssignedAsset[]

  // ── Section 12: Performance ──
  kpiRating?: number
  lastAppraisalDate?: string
  promotionStatus?: string
  trainingCompleted?: string

  // ── Medical-specific: Teaching experience, NMC, Research ──
  teachingExperience?: TeachingExperience[]
  residentExperience?: TeachingExperience[]
  nmcInspections?: NMCInspectionRecord[]
  researchPublications?: ResearchPublication[]
  publicationsAsAssistant?: number
  publicationsAsAssociate?: number
  publicationsAsProfessor?: number

  spouseName?: string
  spouseOccupation?: string
  fatherName?: string
  motherName?: string
  dependents?: { name: string; relation: string; dob?: string }[]
  dissertationTitle?: string
  dissertationGuide?: string
  dissertationStatus?: 'In Progress' | 'Submitted' | 'Awarded'
}

export interface AdmissionDocumentItem {
  name: string
  status: 'Pending' | 'Uploaded' | 'Verified' | 'Rejected'
  uploadedAt?: string
  fileName?: string
}

export interface AdmissionFeePackage {
  id: string
  name: string
  description?: string
  amount: number
  quotaType?: string
  status: 'Active' | 'Inactive'
}

export interface Admission {
  id: string
  applicationNo: string
  name: string
  email: string
  phone: string
  course: string
  appliedOn: string
  status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | 'Enrolled'
  documentsUploaded: number
  documentsVerified: number
  documentChecklist?: AdmissionDocumentItem[]
  feePackage?: string
  paymentStatus: 'Pending' | 'Paid' | 'Partial'
  remarks?: string
  idCardIssued?: boolean
  idCardNo?: string
}

export type FeeCategory =
  | 'Admission'
  | 'Tuition'
  | 'Examination'
  | 'Hostel'
  | 'Mess'
  | 'Re-totalling'
  | 'Library'
  | 'General'

export interface FeeTransaction {
  id: string
  studentId: string
  studentName: string
  category: FeeCategory
  amount: number
  dueDate: string
  paidDate?: string
  status: 'Paid' | 'Pending' | 'Overdue' | 'Partial'
  mode?: 'Online' | 'Cash' | 'Cheque' | 'NEFT'
  receiptNo?: string
  academicYear: string
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Leave' | 'Late'

export interface AttendanceRecord {
  id: string
  studentId: string
  studentName: string
  date: string
  /** Optional session label, e.g. "08:30–09:30" or "Practical AM". */
  sessionTime?: string
  subject: string
  status: AttendanceStatus
  markedBy: string
  markedVia: 'Mobile' | 'Manual'
}

export interface TimetableSlot {
  id: string
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'
  startTime: string
  endTime: string
  subject: string
  /** Display name (kept in sync with roster when `facultyId` is set). */
  faculty: string
  /** When set, “my timetable” views filter on this id instead of parsing `faculty` text. */
  facultyId?: string
  room: string
  year: YearLevel
  type: 'Lecture' | 'Practical' | 'Clinical' | 'Tutorial' | 'Seminar'
  /** Admission batch name when class is scoped to a cohort */
  admissionBatch?: string
  unitId?: string
  practicalBatchId?: string
  /** Display label e.g. unit name or practical batch name */
  groupLabel?: string
}

export type ExamType = 'Internal Assessment' | 'Final' | 'Practical' | 'Viva' | 'University'

export interface ExamResult {
  id: string
  studentId: string
  studentName: string
  subject: string
  examType: ExamType
  maxMarks: number
  marksObtained: number
  grade: string
  academicYear: string
  examDate: string
  year: YearLevel
}

/** Subject-linked student project (IA / practical portfolio / seminar, etc.). */
export interface SubjectProject {
  id: string
  studentId: string
  studentName: string
  subject: string
  title: string
  year: YearLevel
}

export interface Assessment {
  id: string
  title: string
  subject: string
  assignedBy: string
  year: YearLevel
  dueDate: string
  totalMarks: number
  /** Component-wise marks e.g. MCQ 20 + Written 30 */
  marksConfig?: { component: string; maxMarks: number }[]
  submissions: number
  totalStudents: number
  status: 'Open' | 'Closed' | 'Graded'
  createdOn: string
  activityType?: 'Assignment' | 'Case Study' | 'Lab Report' | 'Seminar' | 'OSCE' | 'Unit Test'
  /** Scope cohort beyond whole year */
  groupScope?: 'year' | 'admissionBatch' | 'unit' | 'practical'
  groupLabel?: string
  admissionBatch?: string
  unitId?: string
  practicalBatchId?: string
  /** Instructions / task description shown to students in View Brief */
  brief?: string
}

/** Internal assessment activity master */
export interface IAActivity {
  id: string
  name: string
  subject: string
  year: YearLevel
  type: 'Written' | 'MCQ' | 'Practical' | 'OSCE' | 'Viva' | 'Seminar'
  weightage: number
  maxMarks: number
  active: boolean
}

export interface Certificate {
  id: string
  studentId: string
  studentName: string
  type:
    | 'Transfer Certificate'
    | 'Character Certificate'
    | 'Bonafide'
    | 'Internship Completion'
    | 'NOC'
    | 'DCI'
    | 'RGUHS'
    | 'Fees Paid'
    | 'Fees Certificate'
    | 'Fees Expenditure'
    | 'Fees Demand'
  issuedDate: string
  status: 'Requested' | 'Approved' | 'Issued' | 'Rejected'
  remarks?: string
  certificateNo: string
}

export interface Internship {
  id: string
  studentId: string
  studentName: string
  department: string
  batch: string
  startDate: string
  endDate: string
  status: 'Upcoming' | 'In Progress' | 'Completed'
  mentor: string
  hospital: string
  rating?: number
}

/** Scheduled CRMI posting block for an internship batch (timetable). */
export interface InternshipSession {
  id: string
  name: string
  department: string
  batch: string
  startDate: string
  endDate: string
  mentor?: string
  hospital?: string
  status: 'Active' | 'Upcoming' | 'Completed'
}

export interface ClinicalPosting {
  id: string
  studentId: string
  studentName: string
  department: string
  unit: string
  batch: string
  startDate: string
  endDate: string
  staff: string
  hoursCompleted: number
  totalHours: number
}

export interface PayrollEntry {
  id: string
  facultyId: string
  facultyName: string
  month: string
  basic: number
  hra: number
  da: number
  allowances: number
  deductions: number
  pf: number
  tax: number
  netPay: number
  status: 'Pending' | 'Paid' | 'Processed'
  paidOn?: string
}

/* ============================================================
 * STORE & INVENTORY
 * Main Store + Sub Store workflow
 * ==========================================================*/

export type StoreLocation = 'Main Store' | 'Sub Store'

/** Master: purchasing / issuing department. */
export interface StoreDepartment {
  id: string
  name: string
  code?: string
  details?: string
  head?: string
  hodName?: string
  hodEmail?: string
  hodPhone?: string
  storeInCharge?: string
  contact?: string
  budgetAllocation?: number
  costCenterCode?: string
  location: StoreLocation
  createdAt: string
}

/** Master: category/group an item belongs to. */
export interface StoreGroup {
  id: string
  name: string
  description?: string
  createdAt: string
}

/** Master: vendor / supplier. */
export interface StoreVendor {
  id: string
  name: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  gstin?: string
  createdAt: string
}

/** Master: store module user (store keeper, pharmacist, department in-charge). */
export interface StoreUser {
  id: string
  name: string
  username: string
  role: 'Store Keeper' | 'Pharmacist' | 'Store Assistant' | 'Department In-charge'
  department: string
  location: StoreLocation
  phone?: string
  email?: string
  status: 'Active' | 'Inactive'
  createdAt: string
}

export type StoreItemType = 'Consumable' | 'Non-Consumable'

/** Master: item. Stock is tracked separately via ledger but we keep a denormalized current value. */
export interface StoreItem {
  id: string
  name: string
  code?: string
  group: string
  category?: string
  unit: string
  itemType?: StoreItemType
  manufacturer?: string
  manufacturerContact?: string
  preferredVendorId?: string
  preferredVendorName?: string
  batchNo?: string
  expiryDate?: string
  storageLocation?: string
  minStock: number
  maxStock?: number
  reorderLevel?: number
  openingStock?: number
  unitPrice: number
  hsnCode?: string
  /** Current on-hand stock in the MAIN store. */
  mainStock: number
  /** Current on-hand stock in the SUB store (pharmacy / consumables). */
  subStock: number
  lastPurchase?: string
  notes?: string
}

/** Purchase (inwarding) from a vendor to Main Store. */
export interface StorePurchase {
  id: string
  billNo: string
  vendorId: string
  vendorName: string
  purchaseDate: string
  items: {
    itemId: string
    itemName: string
    quantity: number
    unitPrice: number
    amount: number
  }[]
  subtotal: number
  gst: number
  total: number
  status: 'Draft' | 'Received' | 'Paid' | 'Cancelled'
  remarks?: string
  createdBy: string
}

/** Indent raised by a department / sub-store to Main Store. */
export interface StoreIndent {
  id: string
  indentNo: string
  raisedBy: string
  department: string
  source: 'Department' | 'Sub Store'
  /** Periodicity for sub-store indents. */
  period?: 'Monthly' | 'Half-Yearly' | 'Yearly' | 'Adhoc'
  raisedOn: string
  requiredBy?: string
  items: {
    itemId: string
    itemName: string
    requestedQty: number
    issuedQty?: number
    unit: string
  }[]
  status: 'Pending' | 'Approved' | 'Partially Issued' | 'Issued' | 'Rejected'
  approvedBy?: string
  remarks?: string
}

export type StoreIssueRecipient =
  | 'Faculty'
  | 'PG Resident'
  | 'UG Practical Lab'
  | 'Hospital Unit'
  | 'Department'
  | 'Sub Store'
  | 'Patient'

/** Issue note — stock moving out of a store. */
export interface StoreIssue {
  id: string
  issueNo: string
  from: StoreLocation
  toType: 'Department' | 'Sub Store' | 'Patient'
  recipientCategory?: StoreIssueRecipient
  toName: string
  /** Linked indent if applicable (sub-store / department issue). */
  indentId?: string
  /** Linked patient id / OPD no for sub-store → patient issues. */
  patientId?: string
  issuedOn: string
  issuedBy: string
  items: {
    itemId: string
    itemName: string
    quantity: number
    unit: string
    unitPrice: number
    amount: number
  }[]
  total: number
  remarks?: string
}

/** A single stock-ledger movement. */
export interface StoreLedgerEntry {
  id: string
  date: string
  itemId: string
  itemName: string
  location: StoreLocation
  type: 'Purchase' | 'Issue-Dept' | 'Issue-SubStore' | 'Issue-Patient' | 'Adjustment' | 'Opening'
  reference?: string
  inQty: number
  outQty: number
  balance: number
  note?: string
}

export interface Feedback {
  id: string
  respondentType: 'Student' | 'Faculty' | 'Parent' | 'Alumni' | 'Other'
  respondent: string
  subject: string
  rating: number
  comment: string
  date: string
  category: string
  formId?: string
  responses?: { question: string; rating: number }[]
}

export interface Notification {
  id: string
  title: string
  message: string
  date: string
  read: boolean
  type: 'info' | 'success' | 'warning' | 'error'
  targetRole?: Role
}

export type LMSResourceKind = 'video' | 'image' | 'link' | 'note'

export type LMSVisibility = 'public' | 'unlisted' | 'restricted'

export interface LMSResource {
  id: string
  title: string
  description?: string
  kind: LMSResourceKind
  /** For video/link: external URL. Ignored for note (uses `body`). */
  url?: string
  /** For image: base64 data URI or remote URL. */
  imageData?: string
  /** Optional poster/thumbnail for videos (base64 or URL). */
  thumbnail?: string
  /** Note body (markdown-lite plain text). */
  body?: string
  subject?: string
  year?: YearLevel | 'All'
  department?: string
  tags?: string[]
  visibility: LMSVisibility
  allowDownload?: boolean
  uploadedBy: string
  uploadedByName: string
  uploadedAt: string
  /** For tracking plays/views locally. */
  views?: number
}

/* ============================================================
 * FEES — LEDGERS & HEADS
 * ==========================================================*/

export interface FeeHead {
  id: string
  name: string
  ledgerId: string
  ledgerName: string
  category: FeeCategory
  defaultAmount: number
  active: boolean
}

export interface FeeLedger {
  id: string
  name: string
  description?: string
  academicYear: string
  active: boolean
}

/* ============================================================
 * EXAMINATION FINANCIAL MANAGEMENT
 * ==========================================================*/

export interface ExamFeeStructure {
  id: string
  term: string
  academicYear: string
  year: YearLevel
  examType: ExamType
  feeAmount: number
  lateFee?: number
  dueDate: string
  active: boolean
}

export interface ExamApplication {
  id: string
  studentId: string
  studentName: string
  rollNo: string
  year: YearLevel
  term: string
  subjects: string[]
  feeAmount: number
  feeStatus: 'Paid' | 'Pending' | 'Partial'
  hallTicketNo?: string
  appliedOn: string
  status: 'Submitted' | 'Approved' | 'Rejected'
}

export interface PanelFee {
  id: string
  facultyId: string
  facultyName: string
  department: string
  examType: ExamType
  term: string
  sessions: number
  ratePerSession: number
  totalAmount: number
  status: 'Pending' | 'Processed' | 'Paid'
  paidOn?: string
}

export interface ExamAttemptCertificate {
  id: string
  studentId: string
  studentName: string
  rollNo: string
  examType: ExamType
  term: string
  academicYear: string
  attemptNo: number
  issuedDate: string
  certificateNo: string
}

/* ============================================================
 * STAFF ESTABLISHMENT
 * ==========================================================*/

export interface SanctionedPost {
  id: string
  department: string
  designation: string
  sanctioned: number
  filled: number
  vacant: number
}

export interface StaffActivity {
  id: string
  facultyId: string
  facultyName: string
  type:
    | 'Others'
    | 'Orientation'
    | 'Refresher'
    | 'Value-added'
    | 'Guest Lecture'
    | 'Seminar'
    | 'Conference'
    | 'Workshop'
    | 'Paper Presentation'
    | 'Poster Presentation'
  title: string
  venue?: string
  date: string
  duration?: string
}

/* ============================================================
 * CLINICAL POSTING — SESSIONS & UNITS
 * ==========================================================*/

export interface ClinicalSession {
  id: string
  name: string
  academicYear: string
  startDate: string
  endDate: string
  status: 'Active' | 'Upcoming' | 'Completed'
}

export interface ClinicalUnit {
  id: string
  department: string
  name: string
  batch: string
  staffId?: string
  staffName?: string
  capacity: number
}

/* ============================================================
 * FEEDBACK — CUSTOM FORMS
 * ==========================================================*/

export interface FeedbackForm {
  id: string
  title: string
  targetAudience: ('Student' | 'Faculty' | 'Parent' | 'Alumni' | 'Other')[]
  questions: string[]
  active: boolean
  createdOn: string
}

/** Practical batch for lab/clinical sessions */
export interface PracticalBatch {
  id: string
  name: string
  year: YearLevel
  subject: string
  batch: string
  studentCount: number
  capacity: number
  facultyId?: string
  facultyName?: string
  unitId?: string
  studentIds?: string[]
}

/** Academic unit (teaching cohort within a batch) */
export interface AcademicUnit {
  id: string
  name: string
  year: YearLevel
  batch: string
  studentCount: number
  rollFrom?: string
  rollTo?: string
  facultyId?: string
  facultyName?: string
  studentIds?: string[]
}

/** Monthly faculty teaching allocation (hours / sessions per subject) */
export interface FacultyMonthlyAllocation {
  id: string
  month: string
  year: YearLevel
  subject: string
  facultyId: string
  facultyName: string
  sessions: number
  hours: number
  notes?: string
}

/* ============================================================
 * HOSTEL MANAGEMENT
 * ==========================================================*/

export interface HostelBlock {
  id: string
  name: string
  type: 'Boys' | 'Girls'
  floors: number
  warden?: string
  createdAt: string
}

export interface HostelRoom {
  id: string
  blockId: string
  blockName: string
  roomNo: string
  floor: number
  capacity: number
  occupied: number
  type: 'Single' | 'Double' | 'Triple' | 'Dormitory'
  status: 'Available' | 'Partial' | 'Full' | 'Maintenance'
}

export interface HostelRegistration {
  id: string
  studentId: string
  studentName: string
  rollNo?: string
  year: string
  blockId: string
  blockName: string
  roomId: string
  roomNo: string
  bedNo: string
  registeredOn: string
  status: 'Active' | 'Checked Out' | 'Pending'
  academicYear: string
}

export interface HostelTransfer {
  id: string
  registrationId: string
  studentId: string
  studentName: string
  fromRoom: string
  toRoomId: string
  toRoom: string
  fromBed: string
  toBed: string
  requestedOn: string
  approvedOn?: string
  status: 'Pending' | 'Approved' | 'Rejected'
  reason?: string
}

export interface HostelFeeRecord {
  id: string
  studentId: string
  studentName: string
  type: 'Hostel' | 'Mess'
  amount: number
  dueDate: string
  paidOn?: string
  status: 'Pending' | 'Paid' | 'Overdue'
  academicYear: string
}

export interface HostelAttendance {
  id: string
  date: string
  studentId: string
  studentName: string
  roomNo: string
  status: 'Present' | 'Absent' | 'On Leave'
  markedBy?: string
}

export interface HostelVisitor {
  id: string
  visitorName: string
  relation: string
  studentId: string
  studentName: string
  roomNo: string
  visitDate: string
  inTime: string
  outTime?: string
  idProof?: string
  status: 'Inside' | 'Checked Out'
  approvedBy?: string
}

export interface HostelLeave {
  id: string
  studentId: string
  studentName: string
  roomNo: string
  fromDate: string
  toDate: string
  reason: string
  status: 'Pending' | 'Approved' | 'Rejected'
  requestedOn: string
  approvedBy?: string
}

export interface HostelComplaint {
  id: string
  studentId: string
  studentName: string
  category: string
  subject: string
  description: string
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed'
  raisedOn: string
  resolvedOn?: string
  assignedTo?: string
}

export interface MessMenu {
  id: string
  day: string
  meal: 'Breakfast' | 'Lunch' | 'Snacks' | 'Dinner'
  items: string[]
  effectiveFrom: string
}

export interface HostelStaff {
  id: string
  name: string
  role: 'Warden' | 'Caretaker' | 'Security' | 'Cook' | 'Cleaner'
  blockId?: string
  blockName?: string
  phone: string
  shift?: string
  status: 'Active' | 'Inactive'
  joinedOn: string
}

export interface HostelInventoryItem {
  id: string
  name: string
  category: string
  quantity: number
  unit: string
  minStock: number
  location: string
  lastRestocked?: string
}

/* ============================================================
 * LIBRARY MANAGEMENT
 * ==========================================================*/

export interface LibraryBook {
  id: string
  title: string
  author: string
  isbn?: string
  barcode: string
  qrCode: string
  category: string
  publisher?: string
  edition?: string
  totalCopies: number
  availableCopies: number
  shelfLocation?: string
  status: 'Available' | 'Limited' | 'Out of Stock'
}

export interface LibraryIssue {
  id: string
  bookId: string
  bookTitle: string
  barcode: string
  memberId: string
  memberName: string
  memberType: 'Student' | 'Faculty'
  issueDate: string
  dueDate: string
  returnDate?: string
  status: 'Issued' | 'Returned' | 'Overdue'
}

export interface LibraryReservation {
  id: string
  bookId: string
  bookTitle: string
  memberId: string
  memberName: string
  memberType: 'Student' | 'Faculty'
  reservedOn: string
  expiresOn: string
  status: 'Active' | 'Fulfilled' | 'Expired' | 'Cancelled'
}

export interface LibraryFine {
  id: string
  memberId: string
  memberName: string
  issueId?: string
  reason: 'Overdue' | 'Lost' | 'Damaged'
  amount: number
  status: 'Pending' | 'Paid' | 'Waived'
  raisedOn: string
  paidOn?: string
}

export interface LibraryDigitalResource {
  id: string
  title: string
  type: 'E-Book' | 'Journal' | 'Database' | 'Video Lecture'
  author?: string
  url: string
  accessLevel: 'Student' | 'Faculty' | 'All'
  publisher?: string
  active: boolean
}

export interface LibraryMember {
  id: string
  linkedId: string
  name: string
  type: 'Student' | 'Faculty'
  cardNo: string
  email?: string
  maxBooks: number
  booksIssued: number
  fineBalance: number
  status: 'Active' | 'Suspended'
  registeredOn: string
}

export interface LibraryVendor {
  id: string
  name: string
  contact?: string
  phone?: string
  email?: string
}

export interface LibraryPurchase {
  id: string
  vendorId: string
  vendorName: string
  billNo: string
  purchaseDate: string
  items: { bookTitle: string; quantity: number; unitPrice: number }[]
  total: number
  status: 'Ordered' | 'Received' | 'Cancelled'
}

export interface LibraryLostDamage {
  id: string
  bookId: string
  bookTitle: string
  barcode: string
  memberId: string
  memberName: string
  type: 'Lost' | 'Damaged'
  reportedOn: string
  replacementCost: number
  status: 'Open' | 'Resolved' | 'Written Off'
  notes?: string
}

export interface LibraryAttendance {
  id: string
  date: string
  memberId: string
  memberName: string
  memberType: 'Student' | 'Faculty'
  inTime: string
  outTime?: string
  purpose?: string
}
