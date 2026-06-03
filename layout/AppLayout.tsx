import { useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { clearLoginModule } from '@/auth/loginModule'
import { useData } from '@/data/store'
import { NAV_ITEMS, BRAND } from './nav'
import { canAccessClinicalPostingNav, canAccessInternshipForUser, phaseLabelForYear } from '@/data/academic'
import { headerUserSubtitle, resolveUserDepartment, roleLabel, userInitials } from '@/data/userDisplay'
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react'
import ThemeToggle from '@/components/ThemeToggle'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const faculty = useData((d) => d.faculty)
  const linkedStudent = useData((d) => {
    if (!user?.linkedId) return undefined
    if (user.role !== 'student' && user.role !== 'parent') return undefined
    return d.students.find((s) => s.id === user.linkedId)
  })
  const headerDepartment = useMemo(
    () => resolveUserDepartment(user, faculty),
    [user, faculty]
  )
  const roleDeptSubtitle = useMemo(() => {
    if (!user) return ''
    if ((user.role === 'student' || user.role === 'parent') && linkedStudent) {
      return `${roleLabel(user.role)} · ${phaseLabelForYear(linkedStudent.year)}`
    }
    return headerUserSubtitle(user, headerDepartment)
  }, [user, headerDepartment, linkedStudent])
  const [open, setOpen] = useState(false)
  const [userMenu, setUserMenu] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const items = useMemo(() => {
    if (!user) return []
    const internshipPaths = new Set(['/internship'])
    const clinicalPaths = new Set(['/clinical', '/me/clinical'])
    const internshipOk = canAccessInternshipForUser(user, faculty)
    const clinicalOk = canAccessClinicalPostingNav(user.role, user.department, linkedStudent?.year)
    return NAV_ITEMS.filter((n) => {
      if (!n.roles.includes(user.role)) return false
      if (internshipPaths.has(n.to) && !internshipOk) return false
      if (clinicalPaths.has(n.to) && !clinicalOk) return false
      return true
    })
  }, [user, faculty, linkedStudent?.year])

  const grouped = useMemo(() => {
    const sortNav = (list: typeof items) =>
      [...list].sort((a, b) => {
        const ak = a.sortKey ?? (a.to === '/dashboard' ? 0 : a.to === '/me/profile' ? 1 : 100)
        const bk = b.sortKey ?? (b.to === '/dashboard' ? 0 : b.to === '/me/profile' ? 1 : 100)
        if (ak !== bk) return ak - bk
        return a.label.localeCompare(b.label)
      })
    const g: Record<string, typeof items> = {}
    for (const it of items) {
      const key = it.group || 'Main'
      g[key] = g[key] || []
      g[key].push(it)
    }
    for (const key of Object.keys(g)) {
      g[key] = sortNav(g[key]!)
    }
    const mainOrder = ['Main', 'My Department', 'My Classes', 'Academics', 'Finance', 'Clinical', 'Operations', 'Engagement', 'Student']
    const ordered: Record<string, typeof items> = {}
    for (const key of mainOrder) {
      if (g[key]) ordered[key] = g[key]
    }
    for (const key of Object.keys(g)) {
      if (!ordered[key]) ordered[key] = g[key]!
    }
    return ordered
  }, [items])

  function handleLogout() {
    clearLoginModule()
    logout()
    navigate('/login', { replace: true })
  }

  if (!user) return null

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-transparent">
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[17.5rem] shrink-0 border-r border-slate-200 bg-white dark:border-zinc-800/50 dark:bg-zinc-950/55 dark:backdrop-blur-2xl dark:shadow-[4px_0_40px_-16px_rgba(0,0,0,0.45)] flex flex-col transition-transform ${
          open ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-4 py-5 border-b border-slate-100 dark:border-zinc-800/60">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-orange-600 text-white flex items-center justify-center shadow-lg shadow-orange-900/35 ring-2 ring-brand-400/25 transition group-hover:ring-brand-400/50">
              <BRAND.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-slate-800 dark:text-white">{BRAND.name}</div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-500 font-medium -mt-0.5">{BRAND.sub}</div>
            </div>
          </Link>
          <button onClick={() => setOpen(false)} className="lg:hidden p-2 rounded-xl text-slate-500 dark:text-zinc-500 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-brand-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4">
          {Object.entries(grouped).map(([group, list]) => (
            <div key={group} className="mb-6">
              <div className="text-[10px] uppercase tracking-[0.14em] text-slate-400 dark:text-zinc-500 px-3 mb-2 font-bold">
                {group}
              </div>
              <ul className="space-y-1">
                {list.map((it) => {
                  const Icon = it.icon
                  return (
                    <li key={it.to}>
                      <NavLink
                        to={it.to}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 min-h-[2.5rem] ${
                            isActive
                              ? 'bg-brand-50 text-brand-900 shadow-sm border border-brand-100 font-semibold dark:border-brand-500/50 dark:bg-zinc-800 dark:text-white dark:shadow-[inset_3px_0_0_0_#f97316]'
                              : 'text-slate-600 border border-transparent hover:bg-slate-50 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0 opacity-90" />
                        <span className="leading-snug">{it.label}</span>
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col dark:bg-transparent">
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800/50 dark:bg-zinc-950/70 dark:backdrop-blur-xl">
          <div className="h-full px-4 lg:px-6 flex items-center gap-2 sm:gap-3 min-h-14 sm:min-h-16">
            <button
              type="button"
              className="lg:hidden shrink-0 h-10 w-10 inline-flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-white/[0.08]"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex flex-1 items-center min-w-0 max-w-md">
              <div className="relative w-full group">
                <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-brand-500 transition-colors" />
                <input
                  className="w-full h-10 pl-10 pr-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 outline-none transition dark:border-zinc-700/50 dark:bg-zinc-900/50 dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:border-brand-500/80 dark:focus:ring-brand-500/20"
                  placeholder="Search students, faculty, fees…"
                />
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 h-10">
              <ThemeToggle className="!p-0 h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl" />
              <Link
                to="/notifications"
                className="relative shrink-0 h-10 w-10 inline-flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-white/[0.08]"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-gradient-to-br from-brand-400 to-orange-500 ring-2 ring-white dark:ring-zinc-950" />
              </Link>
              <div className="relative h-10 flex items-center">
              <button
                type="button"
                onClick={() => setUserMenu((o) => !o)}
                className="flex h-10 items-center gap-2 pl-1 pr-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
              >
                <div className="w-9 h-9 shrink-0 rounded-full bg-gradient-to-br from-brand-500 to-orange-600 text-white text-xs font-bold flex items-center justify-center shadow-md shadow-orange-900/30 ring-2 ring-brand-400/20">
                  {userInitials(user.name)}
                </div>
                <div className="hidden sm:block text-left min-w-0 max-w-[11rem] md:max-w-[18rem] lg:max-w-[22rem]">
                  <div
                    className="text-xs font-bold text-slate-800 dark:text-zinc-100 leading-snug line-clamp-2 break-words"
                    title={user.name}
                  >
                    {user.name}
                  </div>
                  <div
                    className="text-[11px] text-slate-500 dark:text-zinc-500 leading-snug line-clamp-2 break-words"
                    title={roleDeptSubtitle}
                  >
                    {roleDeptSubtitle}
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 shrink-0 text-slate-500 dark:text-zinc-600 hidden sm:block" />
              </button>
              {userMenu && (
                <div
                  className="absolute right-0 mt-2 w-56 bg-white dark:bg-zinc-900/95 dark:backdrop-blur-xl border border-slate-200 dark:border-zinc-700/50 rounded-xl shadow-2xl shadow-black/20 py-1 z-50 overflow-hidden"
                  onMouseLeave={() => setUserMenu(false)}
                >
                  <div className="px-3 py-3 border-b border-slate-100 dark:border-zinc-800/80 bg-gradient-to-br dark:from-zinc-800/30 dark:to-transparent">
                    <div className="text-sm font-bold dark:text-white leading-snug break-words">{user.name}</div>
                    <div className="text-xs text-slate-500 dark:text-zinc-500 mt-0.5">{roleDeptSubtitle}</div>
                    <div className="text-xs text-slate-500 dark:text-zinc-500 mt-1 break-all">{user.email}</div>
                  </div>
                  <Link
                    to="/me/profile"
                    onClick={() => setUserMenu(false)}
                    className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-zinc-200 dark:hover:bg-white/[0.06]"
                  >
                    <User className="w-4 h-4" /> My Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setUserMenu(false)}
                    className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-zinc-200 dark:hover:bg-white/[0.06]"
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <LogOut className="w-4 h-4" /> Log out
                  </button>
                </div>
              )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-3 sm:px-4 lg:px-8 py-4 sm:py-6 lg:py-7 dark:bg-transparent max-w-[1600px] w-full mx-auto min-w-0">
          <div key={location.pathname}>
            <Outlet />
          </div>
        </main>

        <footer className="px-6 py-4 text-center text-[11px] text-slate-400 dark:text-zinc-600 border-t border-slate-200 dark:border-zinc-800/40 bg-white/80 dark:bg-transparent backdrop-blur-sm">
          © {new Date().getFullYear()} JJMMC ERP · Demo build · v1.0.0
        </footer>
      </div>

      {open && <div className="fixed inset-0 bg-slate-900/40 dark:bg-zinc-950/80 backdrop-blur-sm z-30 lg:hidden" onClick={() => setOpen(false)} />}
    </div>
  )
}
