type Tab = { id: string; label: string }

type Props = {
  tabs: readonly Tab[]
  active: string
  onChange: (id: string) => void
  className?: string
}

export default function StoreSubTabs({ tabs, active, onChange, className = '' }: Props) {
  return (
    <div className={`card p-1 mb-4 inline-flex gap-1 flex-wrap ${className}`}>
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={`px-3 py-2 rounded-lg text-xs font-semibold transition ${
            active === t.id ? 'bg-brand-700 text-white' : 'text-slate-600 hover:bg-slate-100 dark:hover:bg-zinc-800'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
