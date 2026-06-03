import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export default function PageHeader({
  title,
  subtitle,
  icon: Icon,
  actions,
}: {
  title: string
  subtitle?: string
  icon?: LucideIcon
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 mb-6 sm:mb-8 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex items-start gap-3 sm:gap-4 min-w-0">
        {Icon && (
          <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-2xl bg-gradient-to-br from-brand-50 to-amber-50 text-brand-700 flex items-center justify-center border border-brand-100 shadow-sm dark:border-brand-500/35 dark:bg-gradient-to-br dark:from-brand-500/20 dark:to-orange-600/10 dark:text-brand-300 dark:shadow-lg dark:shadow-orange-950/20">
            <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-[1.75rem] font-extrabold tracking-tight text-slate-900 dark:text-white break-words">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 w-full lg:w-auto lg:shrink-0 [&_button]:justify-center sm:[&_button]:justify-start">
          {actions}
        </div>
      )}
    </div>
  )
}
