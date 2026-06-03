/** PG Resident Management — data types. */

export type PgAdmissionCategory = 'All India Quota' | 'State Quota' | 'Management' | 'NRI' | 'In-Service'
export type PgAdmissionStatus = 'Applied' | 'Provisional' | 'Confirmed' | 'Cancelled'
export type PgNeetExamType = 'NEET-PG' | 'NEET-SS'
export type PgJoiningDocs = 'Pending' | 'Partial' | 'Complete'
export type PgAllocationStatus = 'Active' | 'Transferred' | 'Completed'
export type PgProgressionStatus = 'Promoted' | 'Detained' | 'Extended' | 'Graduated'

export interface PgAdmissionRecord {
  id: string
  studentId: string
  applicationNo: string
  admissionCategory: PgAdmissionCategory
  admissionDate: string
  program: string
  session: string
  status: PgAdmissionStatus
  counsellingRound?: string
  remarks?: string
}

export interface PgNeetRecord {
  id: string
  studentId: string
  examType: PgNeetExamType
  rollNo: string
  rank: number
  score: number
  percentile?: number
  examYear: string
  allIndiaRank?: number
  category: string
}

export interface PgJoiningRecord {
  id: string
  studentId: string
  admissionYear: string
  reportingDate: string
  bondSubmitted: boolean
  documentVerification: PgJoiningDocs
  idCardIssued: boolean
  orientationCompleted: boolean
  remarks?: string
}

export interface PgDepartmentAllocation {
  id: string
  studentId: string
  department: string
  unit?: string
  allocatedDate: string
  effectiveFrom: string
  guideName?: string
  hodName?: string
  status: PgAllocationStatus
}

export interface PgBatch {
  id: string
  name: string
  program: string
  session: string
  startYear: number
  durationYears: number
  capacity: number
  enrolled: number
  status: 'Active' | 'Completed' | 'Upcoming'
}

export interface PgYearProgression {
  id: string
  studentId: string
  academicYear: string
  pgYear: string
  promotionDate: string
  status: PgProgressionStatus
  remarks?: string
}

/** Extended resident profile linked to Student.id */
export interface PgResidentProfile {
  id: string
  studentId: string
  registrationNo: string
  program: string
  currentPgYear: string
  batchId?: string
  guideName?: string
  emergencyContact?: string
  emergencyPhone?: string
  medicalCouncilRegNo?: string
  thesisTopic?: string
  profileStatus: 'Complete' | 'Incomplete'
  updatedAt: string
}

export type PgAttendanceSessionType = 'Daily' | 'Duty'
export type PgAttendanceSource = 'Manual' | 'Biometric'
export type PgAttendanceStatus = 'Present' | 'Absent' | 'Leave' | 'On Duty'

export interface PgAttendanceRecord {
  id: string
  studentId: string
  date: string
  status: PgAttendanceStatus
  sessionType: PgAttendanceSessionType
  source: PgAttendanceSource
  department?: string
  dutyType?: string
  timeIn?: string
  timeOut?: string
  remarks?: string
  markedBy?: string
  markedAt?: string
  biometricDeviceId?: string
}

export interface PgLeaveAdjustment {
  id: string
  studentId: string
  fromDate: string
  toDate: string
  leaveType: string
  days: number
  reason: string
  status: 'Pending' | 'Approved' | 'Rejected'
  adjustedBy?: string
  adjustedAt?: string
  remarks?: string
}

export interface PgBiometricDevice {
  id: string
  name: string
  location: string
  department?: string
  status: 'Online' | 'Offline' | 'Maintenance'
  lastSyncAt?: string
}

export interface PgDutyRosterEntry {
  id: string
  studentId: string
  department: string
  startDate: string
  endDate: string
  dutyType?: string
  notes?: string
}

export type PgPostingType =
  | 'Unit Posting'
  | 'Specialty Rotation'
  | 'Emergency Duty'
  | 'ICU Posting'
  | 'Night Duty'

export type PgPostingStatus = 'Scheduled' | 'Active' | 'Completed' | 'Cancelled'

export type PgPostingShift = 'Morning' | 'Evening' | 'Night' | 'Full Day' | '24 Hours'

/** Unified Duty Roster & Rotation Posting record. */
export interface PgPosting {
  id: string
  studentId: string
  postingType: PgPostingType
  department: string
  unit?: string
  location?: string
  startDate: string
  endDate: string
  shift?: PgPostingShift
  supervisor?: string
  status: PgPostingStatus
  notes?: string
  createdBy?: string
  createdAt?: string
}

export type PgLogbookEntryType =
  | 'Case Record'
  | 'Procedure'
  | 'Surgery'
  | 'Clinical Encounter'
  | 'Weekly Log'

export type PgLogbookStatus =
  | 'Draft'
  | 'Submitted'
  | 'Faculty Verified'
  | 'HOD Approved'
  | 'Rejected'

export type PgSurgeryRole = 'Assisted' | 'Performed'

export interface PgLogbookEntry {
  id: string
  studentId: string
  entryType: PgLogbookEntryType
  date: string
  title: string
  description?: string
  department?: string
  diagnosis?: string
  procedureName?: string
  surgeryRole?: PgSurgeryRole
  encounterType?: string
  patientAge?: string
  patientGender?: string
  weekStart?: string
  weekEnd?: string
  facultyVerifier?: string
  facultyVerifiedAt?: string
  hodApprover?: string
  hodApprovedAt?: string
  status: PgLogbookStatus
  remarks?: string
  createdBy?: string
  createdAt?: string
}

export type PgCompetencyCategory =
  | 'Competency Mapping'
  | 'Skill Achievement'
  | 'Procedure Competency'
  | 'Clinical Competency Assessment'
  | 'Milestone Tracking'

export type PgCompetencyAchievementLevel =
  | 'Not Started'
  | 'In Progress'
  | 'Achieved'
  | 'Verified'

export type PgCompetencyStatus = 'Draft' | 'In Progress' | 'Achieved' | 'Verified' | 'Not Met'

export interface PgCompetencyRecord {
  id: string
  studentId: string
  category: PgCompetencyCategory
  competencyCode: string
  competencyTitle: string
  department?: string
  /** CBME level e.g. K1, K2, P1, P2, SH */
  level?: string
  achievementLevel?: PgCompetencyAchievementLevel
  targetLevel?: string
  /** Competency mapping — curriculum / subject linkage */
  mappedToCurriculum?: string
  /** Skill achievement */
  skillName?: string
  /** Procedure competency */
  procedureName?: string
  requiredCount?: number
  achievedCount?: number
  /** Clinical competency assessment */
  clinicalDomain?: string
  assessmentDate?: string
  score?: number
  maxScore?: number
  /** Milestone tracking */
  milestoneYear?: string
  milestonePeriod?: string
  milestoneTarget?: string
  achievedAt?: string
  verifiedBy?: string
  verifiedAt?: string
  status: PgCompetencyStatus
  remarks?: string
  createdBy?: string
  createdAt?: string
}

export interface PgRotationPosting {
  id: string
  studentId: string
  department: string
  startDate: string
  endDate: string
  unit?: string
  notes?: string
}

export type PgAssessmentCategory =
  | 'Formative Assessment'
  | 'Internal Assessment'
  | 'Workplace-Based Assessment'
  | 'Faculty Feedback'
  | 'Resident Performance Report'

export type PgAssessmentStatus = 'Draft' | 'Submitted' | 'Reviewed' | 'Published'

export interface PgAssessment {
  id: string
  studentId: string
  category: PgAssessmentCategory
  title: string
  assessmentDate: string
  department?: string
  /** WPBA tool or legacy assessment type label */
  type?: string
  facultyId?: string
  facultyName?: string
  score?: number
  maxScore?: number
  grade?: string
  feedback?: string
  reportPeriod?: string
  reportSummary?: string
  status: PgAssessmentStatus
  remarks?: string
  createdBy?: string
  createdAt?: string
}

/** @deprecated Migrated into pgAssessments — kept for legacy Firestore loads */
export interface PgFacultyEvaluation {
  id: string
  studentId: string
  facultyId: string
  assessmentDate: string
  score?: number
  remarks?: string
  status: 'Draft' | 'Submitted' | 'Reviewed'
}

export type PgAcademicActivityCategory =
  | 'Seminar Record'
  | 'Journal Club'
  | 'Case Presentation'
  | 'Mortality Meeting'
  | 'CME Participation'
  | 'Academic Attendance'

export type PgAcademicActivityStatus = 'Scheduled' | 'Completed' | 'Cancelled' | 'Recorded'

export interface PgAcademicActivity {
  id: string
  category: PgAcademicActivityCategory
  title: string
  date: string
  department?: string
  topic?: string
  presenterId?: string
  presenterType?: 'student' | 'faculty'
  presenterName?: string
  facultyModeratorId?: string
  facultyModeratorName?: string
  journalReference?: string
  caseSummary?: string
  mortalityCaseNo?: string
  cmeOrganizer?: string
  cmeCredits?: number
  cmeLocation?: string
  sessionType?: string
  attendeeIds?: string[]
  attendanceCount?: number
  expectedCount?: number
  status: PgAcademicActivityStatus
  remarks?: string
  /** @deprecated legacy — migrated to category */
  type?: string
  createdBy?: string
  createdAt?: string
}

export type PgThesisCategory =
  | 'Thesis Registration'
  | 'Guide Allocation'
  | 'Ethics Approval Tracking'
  | 'Progress Review'
  | 'Thesis Submission'
  | 'Dissertation Status'

export type PgThesisRecordStatus =
  | 'Draft'
  | 'Pending'
  | 'Approved'
  | 'Submitted'
  | 'Completed'
  | 'Rejected'

export type PgEthicsStatus = 'Pending' | 'Approved' | 'Rejected' | 'Revision Required'

export type PgDissertationStatus =
  | 'Registered'
  | 'In Progress'
  | 'Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'

export interface PgResearchThesis {
  id: string
  studentId: string
  category: PgThesisCategory
  title: string
  department?: string
  date: string
  registrationNo?: string
  registeredAt?: string
  guideId?: string
  coGuideId?: string
  guideName?: string
  coGuideName?: string
  allocatedAt?: string
  ethicsCommitteeNo?: string
  ethicsStatus?: PgEthicsStatus
  ethicsApprovedAt?: string
  protocolTitle?: string
  reviewRound?: string
  reviewerName?: string
  progressSummary?: string
  reviewOutcome?: string
  reviewDate?: string
  submittedAt?: string
  submissionType?: string
  documentRef?: string
  dissertationStatus?: PgDissertationStatus
  vivaDate?: string
  finalGrade?: string
  universityStatus?: string
  status: PgThesisRecordStatus
  remarks?: string
  createdBy?: string
  createdAt?: string
}

export type PgExamEligibilityCategory =
  | 'Attendance Verification'
  | 'Logbook Completion Status'
  | 'Competency Completion Status'
  | 'Thesis Submission Verification'
  | 'Eligibility Certification'

export type PgExamEligibilityStatus = 'Pending' | 'Verified' | 'Not Met' | 'Certified' | 'Rejected'

export interface PgExamEligibility {
  id: string
  studentId: string
  category: PgExamEligibilityCategory
  examName: string
  department?: string
  checkedAt: string
  requiredAttendancePct?: number
  actualAttendancePct?: number
  attendanceMet?: boolean
  requiredLogbookEntries?: number
  completedLogbookEntries?: number
  logbookMet?: boolean
  requiredCompetencies?: number
  completedCompetencies?: number
  competencyMet?: boolean
  thesisSubmitted?: boolean
  thesisVerifiedAt?: string
  thesisDocumentRef?: string
  eligible: boolean
  certifiedBy?: string
  certifiedAt?: string
  certificateNo?: string
  status: PgExamEligibilityStatus
  remarks?: string
  createdBy?: string
  createdAt?: string
}

export interface PgResidentModuleData {
  pgResidents: PgResidentProfile[]
  pgAdmissions: PgAdmissionRecord[]
  pgJoiningRecords: PgJoiningRecord[]
  pgDepartmentAllocations: PgDepartmentAllocation[]
  pgBatches: PgBatch[]
  pgYearProgressions: PgYearProgression[]
}
