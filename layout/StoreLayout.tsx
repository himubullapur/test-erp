import { useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { clearLoginModule } from '@/auth/loginModule'
import ThemeToggle from '@/components/ThemeToggle'
import { BRAND } from '@/layout/nav'
import { STORE_NAV_ITEMS } from '@/layout/storeNav'
import { LogOut, Package, ArrowLeft, Menu, X } from 'lucide-react'

export default function StoreLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  const items = useMemo(() => {
    if (!user) return []
    return STORE_NAV_ITEMS.filter((n) => n.roles.includes(user.role)).sort(
      (a, b) => (a.sortKey ?? 100) - (b.sortKey ?? 100)
    )
  }, [user])

  function handleLogout() {
    clearLoginModule()
    logout()
    navigate('/login', { replace: true })
  }

  if (!user) return null

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-transparent">
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[17.5rem] shrink-0 border-r border-slate-200 bg-white dark:border-zinc-800/50 dark:bg-zinc-950/55 dark:backdrop-blur-2xl flex flex-col transition-transform ${
          open ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-4 py-5 border-b border-slate-100 dark:border-zinc-800/60">
          <Link to="/store" className="flex items-center gap-3 group min-w-0" onClick={() => setOpen(false)}>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-lg shadow-orange-900/35 ring-2 ring-amber-400/25 shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold tracking-tight text-slate-800 dark:text-white truncate">
                Store & Inventory
              </div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-500 font-medium -mt-0.5 truncate">
                {BRAND.name}
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4">
          <div className="text-[10px] uppercase tracking-[0.14em] text-slate-400 dark:text-zinc-500 px-3 mb-2 font-bold">
            Department Store ({items.length})
          </div>
          <ul className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/store'}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all min-h-[2.5rem] ${
                        isActive
                          ? 'bg-amber-50 text-amber-900 border border-amber-200 font-semibold dark:border-amber-500/50 dark:bg-zinc-800 dark:text-white dark:shadow-[inset_3px_0_0_0_#f59e0b]'
                          : 'text-slate-600 border border-transparent hover:bg-slate-50 dark:text-zinc-400 dark:hover:bg-white/[0.06]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0 opacity-90" />
                    <span className="leading-snug">{item.label}</span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="px-3 py-4 border-t border-slate-100 dark:border-zinc-800/60">
          <Link
            to="/login"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-white/[0.06]"
            onClick={() => clearLoginModule()}
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            Switch module
          </Link>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800/50 dark:bg-zinc-950/70">
          <div className="h-full px-4 lg:px-6 flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              className="lg:hidden shrink-0 h-10 w-10 inline-flex items-center justify-center rounded-xl"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-slate-800 dark:text-white truncate">{user.name}</div>
              <div className="text-[11px] text-slate-500 truncate">
                Store · {user.role === 'storekeeper' ? 'Store Keeper' : user.role}
              </div>
            </div>
            <ThemeToggle className="!p-0 h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl" />
            <button type="button" className="btn-secondary !py-2 !px-3 !text-xs hidden sm:inline-flex" onClick={handleLogout}>
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </header>

        <main className="flex-1 px-3 sm:px-4 lg:px-8 py-4 sm:py-6 max-w-[1600px] w-full mx-auto min-w-0">
          <div key={location.pathname}>
            <Outlet />
          </div>
        </main>

        <footer className="px-6 py-4 text-center text-[11px] text-slate-400 border-t border-slate-200 dark:border-zinc-800/40">
          © {new Date().getFullYear()} JJMMC Store · {BRAND.name}
        </footer>
      </div>

      {open && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}
    </div>
  )
}
