import type { Role } from '@/types'
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  UserCog,
  Wallet,
  CalendarDays,
  ClipboardCheck,
  FileText,
  Award,
  Building2,
  Stethoscope,
  Banknote,
  MessageSquare,
  BookOpenCheck,
  Briefcase,
  type LucideIcon,
  BadgePercent,
  UserCircle2,
  PlayCircle,
  ListChecks,
  FileSpreadsheet,
  Landmark,
  BedDouble,
  Library as LibraryIcon,
  Layers,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  group?: string
  roles: Role[]
  /** Sidebar sort: Dashboard = 0, My Profile = 1; student Feedback = 999 */
  sortKey?: number
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'principal', 'hod', 'faculty', 'student', 'parent'], sortKey: 0 },

  // Admin/Principal/HOD
  { label: 'Admissions', to: '/admissions', icon: BadgePercent, group: 'Academics', roles: ['admin', 'principal'] },
  { label: 'Students', to: '/students', icon: Users, group: 'Academics', roles: ['admin', 'principal', 'hod', 'faculty'] },
  { label: 'Batches', to: '/batches', icon: Layers, group: 'Academics', roles: ['admin', 'principal', 'hod', 'faculty'] },
  {
    label: 'Phase promotion',
    to: '/phase-promotion',
    icon: ListChecks,
    group: 'Academics',
    roles: ['admin'],
  },
  { label: 'Faculty', to: '/faculty', icon: UserCog, group: 'Academics', roles: ['admin', 'principal', 'hod'] },
  { label: 'Staff Establishment', to: '/establishment', icon: Landmark, group: 'Academics', roles: ['admin', 'principal'] },
  { label: 'Timetable', to: '/timetable', icon: CalendarDays, group: 'Academics', roles: ['admin', 'principal', 'hod', 'faculty'] },
  { label: 'Attendance', to: '/attendance', icon: ClipboardCheck, group: 'Academics', roles: ['admin', 'principal', 'hod', 'faculty'] },
  { label: 'Assessments', to: '/assessments', icon: BookOpenCheck, group: 'Academics', roles: ['admin', 'principal', 'hod', 'faculty'] },
  { label: 'Examinations', to: '/examinations', icon: FileText, group: 'Academics', roles: ['admin', 'principal', 'hod', 'faculty'] },
  { label: 'Exam Finance', to: '/exam-finance', icon: FileSpreadsheet, group: 'Finance', roles: ['admin', 'principal'] },
  { label: 'Certificates', to: '/certificates', icon: Award, group: 'Academics', roles: ['admin', 'principal'] },
  { label: 'LMS', to: '/lms', icon: PlayCircle, group: 'Academics', roles: ['admin', 'principal', 'hod', 'faculty'] },
  { label: 'Library', to: '/me/library', icon: LibraryIcon, group: 'Academics', roles: ['student', 'parent'] },

  { label: 'Fees', to: '/fees', icon: Wallet, group: 'Finance', roles: ['admin', 'principal'] },
  { label: 'Payroll', to: '/payroll', icon: Banknote, group: 'Finance', roles: ['admin', 'principal'] },

  { label: 'Internship', to: '/internship', icon: Briefcase, group: 'Clinical', roles: ['admin', 'principal', 'hod', 'faculty'] },
  { label: 'Clinical Posting', to: '/clinical', icon: Stethoscope, group: 'Clinical', roles: ['admin', 'principal', 'hod', 'faculty'] },

  { label: 'Hostel', to: '/hostel', icon: BedDouble, group: 'Operations', roles: ['admin', 'principal'] },

  { label: 'Library', to: '/library', icon: LibraryIcon, group: 'Operations', roles: ['admin', 'principal'] },

  { label: 'Feedback', to: '/feedback', icon: MessageSquare, group: 'Engagement', roles: ['admin', 'principal', 'hod', 'faculty', 'parent'] },

  // Faculty-specific
  { label: 'My Profile', to: '/me/profile', icon: UserCircle2, group: 'My Classes', roles: ['faculty'], sortKey: 1 },
  { label: 'Mentorship', to: '/mentor', icon: UserCircle2, group: 'My Classes', roles: ['faculty'] },

  // HOD-specific
  { label: 'My Profile', to: '/me/profile', icon: UserCircle2, group: 'My Department', roles: ['hod'], sortKey: 1 },
  { label: 'Mentorship', to: '/mentor', icon: UserCircle2, group: 'My Department', roles: ['hod'] },

  // Student
  { label: 'My Profile', to: '/me/profile', icon: GraduationCap, group: 'Student', roles: ['student'], sortKey: 1 },
  { label: 'My Mentor', to: '/me/mentor', icon: UserCircle2, group: 'Student', roles: ['student', 'parent'] },
  { label: 'My Batch', to: '/me/batches', icon: Layers, group: 'Student', roles: ['student', 'parent'] },
  { label: 'My Fees', to: '/me/fees', icon: Wallet, group: 'Student', roles: ['student', 'parent'] },
  { label: 'My Timetable', to: '/me/timetable', icon: CalendarDays, group: 'Student', roles: ['student', 'parent'] },
  { label: 'My Attendance', to: '/me/attendance', icon: ClipboardCheck, group: 'Student', roles: ['student', 'parent'] },
  { label: 'My Results', to: '/me/results', icon: ListChecks, group: 'Student', roles: ['student', 'parent'] },
  { label: 'Assignments', to: '/me/assessments', icon: BookOpenCheck, group: 'Student', roles: ['student'] },
  { label: 'Internship', to: '/me/internship', icon: Briefcase, group: 'Student', roles: ['student', 'parent'] },
  { label: 'Clinical Posting', to: '/me/clinical', icon: Stethoscope, group: 'Student', roles: ['student'] },
  { label: 'My Hostel', to: '/me/hostel', icon: BedDouble, group: 'Student', roles: ['student', 'parent'] },
  { label: 'Feedback', to: '/feedback', icon: MessageSquare, group: 'Student', roles: ['student', 'parent'], sortKey: 999 },
]
export const BRAND = {
  name: 'JJMMC ERP',
  sub: 'Medical College',
  icon: Building2,
}
