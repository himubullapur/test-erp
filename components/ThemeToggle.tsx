import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/theme/ThemeContext'

/**
 * Compact icon-button that flips between light and dark.
 * Hold-shift click cycles into 'system' to follow OS preference.
 */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolved, setMode, toggle } = useTheme()
  const isDark = resolved === 'dark'

  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    if (e.shiftKey) {
      setMode('system')
      return
    }
    toggle()
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode  ·  Shift+Click = System`}
      aria-label="Toggle color theme"
      className={
        'p-2 rounded-xl text-slate-600 hover:bg-slate-100 border border-transparent dark:text-zinc-400 dark:hover:bg-white/[0.08] dark:hover:text-brand-400 dark:border-zinc-700/40 dark:hover:border-brand-500/30 transition-all ' +
        className
      }
    >
      {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  )
}
