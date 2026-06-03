import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/auth/AuthContext'
import {
  canUseAcademicModule,
  canUsePgModule,
  canUseStoreModule,
  getLoginModule,
  setLoginModule,
} from '@/auth/loginModule'
import PgLayout from '@/layout/PgLayout'
import PgRouter from '@/pages/pg/PgRouter'
import PgStudentDetailPage from '@/pages/pg/PgStudentDetailPage'
import PgMyProfilePage from '@/pages/pg/PgMyProfilePage'
import PgResidentManagementPage from '@/pages/pg/modules/PgResidentManagementPage'
import PgStudentsManagementPage from '@/pages/pg/modules/PgStudentsManagementPage'
import PgFacultyManagementPage from '@/pages/pg/modules/PgFacultyManagementPage'
import PgAttendanceManagementPage from '@/pages/pg/modules/PgAttendanceManagementPage'
import PgDutyRosterRotationPage from '@/pages/pg/modules/PgDutyRosterRotationPage'
import PgDigitalELogbookPage from '@/pages/pg/modules/PgDigitalELogbookPage'
import PgCompetencyTrackingPage from '@/pages/pg/modules/PgCompetencyTrackingPage'
import PgAssessmentFacultyPage from '@/pages/pg/modules/PgAssessmentFacultyPage'
import PgAcademicActivityManagementPage from '@/pages/pg/modules/PgAcademicActivityManagementPage'
import PgResearchThesisManagementPage from '@/pages/pg/modules/PgResearchThesisManagementPage'
import PgExaminationEligibilityPage from '@/pages/pg/modules/PgExaminationEligibilityPage'
import RedirectLegacyPgStudent from '@/pages/pg/RedirectLegacyPgStudent'
import RedirectLegacyPgResidentRoutes from '@/pages/pg/RedirectLegacyPgResidentRoutes'
import LoginPage from '@/pages/LoginPage'
import AppLayout from '@/layout/AppLayout'
import StoreLayout from '@/layout/StoreLayout'
import StoreDashboardPage from '@/pages/store/StoreDashboardPage'
import DepartmentMasterPage from '@/pages/store/DepartmentMasterPage'
import ItemMasterPage from '@/pages/store/ItemMasterPage'
import PurchaseManagementPage from '@/pages/store/PurchaseManagementPage'
import StockManagementPage from '@/pages/store/StockManagementPage'
import IndentManagementPage from '@/pages/store/IndentManagementPage'
import MaterialIssueReturnPage from '@/pages/store/MaterialIssueReturnPage'
import InterDeptTransferPage from '@/pages/store/InterDeptTransferPage'
import AssetEquipmentPage from '@/pages/store/AssetEquipmentPage'
import LabConsumablesPage from '@/pages/store/LabConsumablesPage'
import ExpiryBatchPage from '@/pages/store/ExpiryBatchPage'
import BudgetMonitoringPage from '@/pages/store/BudgetMonitoringPage'
import AuditVerificationPage from '@/pages/store/AuditVerificationPage'
import DashboardRouter from '@/pages/DashboardRouter'
import AdmissionsPage from '@/pages/AdmissionsPage'
import StudentsPage from '@/pages/StudentsPage'
import StudentDetailPage from '@/pages/StudentDetailPage'
import PhasePromotionPage from '@/pages/PhasePromotionPage'
import FacultyPage from '@/pages/FacultyPage'
import FacultyDetailPage from '@/pages/FacultyDetailPage'
import FeesPage from '@/pages/FeesPage'
import BatchesPage from '@/pages/BatchesPage'
import TimetablePage from '@/pages/TimetablePage'
import AttendancePage from '@/pages/AttendancePage'
import AssessmentsPage from '@/pages/AssessmentsPage'
import ExaminationsPage from '@/pages/ExaminationsPage'
import CertificatesPage from '@/pages/CertificatesPage'
import InternshipPage from '@/pages/InternshipPage'
import ClinicalPostingPage from '@/pages/ClinicalPostingPage'
import PayrollPage from '@/pages/PayrollPage'
import FeedbackPage from '@/pages/FeedbackPage'
import HostelPage from '@/pages/HostelPage'
import LibraryPage from '@/pages/LibraryPage'
import ExamFinancePage from '@/pages/ExamFinancePage'
import StaffEstablishmentPage from '@/pages/StaffEstablishmentPage'
import LMSPage from '@/pages/LMSPage'
import NotificationsPage from '@/pages/NotificationsPage'
import SettingsPage from '@/pages/SettingsPage'
import MyFeesPage from '@/pages/student/MyFeesPage'
import MyTimetablePage from '@/pages/student/MyTimetablePage'
import MyBatchPage from '@/pages/student/MyBatchPage'
import MyAttendancePage from '@/pages/student/MyAttendancePage'
import MyExamsPage from '@/pages/student/MyExamsPage'
import MyAssessmentsPage from '@/pages/student/MyAssessmentsPage'
import MyInternshipPage from '@/pages/student/MyInternshipPage'
import MyClinicalPage from '@/pages/student/MyClinicalPage'
import MyHostelPage from '@/pages/student/MyHostelPage'
import MyLibraryPage from '@/pages/student/MyLibraryPage'
import MyMentorPage from '@/pages/student/MyMentorPage'
import MentorshipPage from '@/pages/faculty/MentorshipPage'
import AssignedStudentsPage from '@/pages/faculty/AssignedStudentsPage'
import MyProfileRouter from '@/pages/MyProfileRouter'

function Protected({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function ProtectedAcademic({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!canUseAcademicModule(user.role, user)) {
    if (canUsePgModule(user.role, user)) {
      setLoginModule('pg')
      return <Navigate to="/pg" replace />
    }
    if (canUseStoreModule(user.role)) {
      setLoginModule('store')
      return <Navigate to="/store" replace />
    }
    return <Navigate to="/login" replace />
  }
  const mod = getLoginModule()
  if (mod === 'store' && canUseStoreModule(user.role)) {
    return <Navigate to="/store" replace />
  }
  if (mod === 'pg' && canUsePgModule(user.role, user)) {
    return <Navigate to={user.role === 'student' ? '/pg/me/profile' : '/pg'} replace />
  }
  return <>{children}</>
}

function ProtectedPg({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  if (!user) {
    return <Navigate to="/login?module=pg" replace />
  }
  if (!canUsePgModule(user.role, user)) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

function ProtectedStore({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  if (!user) {
    return <Navigate to="/login?module=store" replace />
  }
  if (!canUseStoreModule(user.role)) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/store"
        element={
          <ProtectedStore>
            <StoreLayout />
          </ProtectedStore>
        }
      >
        <Route index element={<StoreDashboardPage />} />
        <Route path="department-master" element={<DepartmentMasterPage />} />
        <Route path="item-master" element={<ItemMasterPage />} />
        <Route path="purchase-management" element={<PurchaseManagementPage />} />
        <Route path="stock-management" element={<StockManagementPage />} />
        <Route path="indent-management" element={<IndentManagementPage />} />
        <Route path="material-issue-return" element={<MaterialIssueReturnPage />} />
        <Route path="inter-dept-transfer" element={<InterDeptTransferPage />} />
        <Route path="asset-equipment" element={<AssetEquipmentPage />} />
        <Route path="lab-consumables" element={<LabConsumablesPage />} />
        <Route path="expiry-batch" element={<ExpiryBatchPage />} />
        <Route path="budget-monitoring" element={<BudgetMonitoringPage />} />
        <Route path="audit-verification" element={<AuditVerificationPage />} />
      </Route>

      <Route
        path="/pg"
        element={
          <ProtectedPg>
            <PgLayout />
          </ProtectedPg>
        }
      >
        <Route index element={<PgRouter />} />
        <Route path="pg-students" element={<PgStudentsManagementPage />} />
        <Route path="pg-faculty" element={<PgFacultyManagementPage />} />
        <Route path="resident-management" element={<PgResidentManagementPage />} />
        <Route path="resident-management/:id" element={<PgStudentDetailPage />} />
        <Route path="attendance" element={<PgAttendanceManagementPage />} />
        <Route path="duty-roster-rotation" element={<PgDutyRosterRotationPage />} />
        <Route path="e-logbook" element={<PgDigitalELogbookPage />} />
        <Route path="competency" element={<PgCompetencyTrackingPage />} />
        <Route path="assessment-faculty" element={<PgAssessmentFacultyPage />} />
        <Route path="academic-activities" element={<PgAcademicActivityManagementPage />} />
        <Route path="research-thesis" element={<PgResearchThesisManagementPage />} />
        <Route path="exam-eligibility" element={<PgExaminationEligibilityPage />} />
        <Route path="me/profile" element={<PgMyProfilePage />} />
        {/* Legacy paths */}
        <Route path="residents" element={<RedirectLegacyPgResidentRoutes />} />
        <Route path="residents/:id" element={<RedirectLegacyPgStudent />} />
        <Route path="students" element={<RedirectLegacyPgResidentRoutes />} />
        <Route path="students/:id" element={<RedirectLegacyPgStudent />} />
        <Route path="duty-roster" element={<Navigate to="/pg/duty-roster-rotation" replace />} />
        <Route path="rotation-posting" element={<Navigate to="/pg/duty-roster-rotation" replace />} />
        <Route path="assessment" element={<Navigate to="/pg/assessment-faculty" replace />} />
        <Route path="faculty-evaluation" element={<Navigate to="/pg/assessment-faculty" replace />} />
      </Route>

      <Route
        path="/"
        element={
          <ProtectedAcademic>
            <AppLayout />
          </ProtectedAcademic>
        }
      >
        <Route index element={<DashboardRouter />} />
        <Route path="dashboard" element={<DashboardRouter />} />

        <Route path="admissions" element={<AdmissionsPage />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="students/:id" element={<StudentDetailPage />} />
        <Route path="batches" element={<BatchesPage />} />
        <Route path="phase-promotion" element={<PhasePromotionPage />} />
        <Route path="faculty" element={<FacultyPage />} />
        <Route path="faculty/:id" element={<FacultyDetailPage />} />
        <Route path="fees" element={<FeesPage />} />
        <Route path="timetable" element={<TimetablePage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="assessments" element={<AssessmentsPage />} />
        <Route path="examinations" element={<ExaminationsPage />} />
        <Route path="exam-finance" element={<ExamFinancePage />} />
        <Route path="establishment" element={<StaffEstablishmentPage />} />
        <Route path="certificates" element={<CertificatesPage />} />
        <Route path="internship" element={<InternshipPage />} />
        <Route path="clinical" element={<ClinicalPostingPage />} />
        <Route path="payroll" element={<PayrollPage />} />
        <Route path="feedback" element={<FeedbackPage />} />
        <Route path="hostel" element={<HostelPage />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="lms" element={<LMSPage />} />

        <Route path="mentor" element={<MentorshipPage />} />
        <Route path="assigned" element={<AssignedStudentsPage />} />

        <Route path="me/profile" element={<MyProfileRouter />} />
        <Route path="me/fees" element={<MyFeesPage />} />
        <Route path="me/timetable" element={<MyTimetablePage />} />
        <Route path="me/batches" element={<MyBatchPage />} />
        <Route path="me/attendance" element={<MyAttendancePage />} />
        <Route path="me/results" element={<MyExamsPage />} />
        <Route path="me/exams" element={<Navigate to="/me/results" replace />} />
        <Route path="me/assessments" element={<MyAssessmentsPage />} />
        <Route path="me/internship" element={<MyInternshipPage />} />
        <Route path="me/clinical" element={<MyClinicalPage />} />
        <Route path="me/hostel" element={<MyHostelPage />} />
        <Route path="me/library" element={<MyLibraryPage />} />
        <Route path="me/mentor" element={<MyMentorPage />} />

        <Route path="profile" element={<MyProfileRouter />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />

        {/* Legacy path — store is a separate module now */}
        <Route path="store" element={<Navigate to="/store" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
