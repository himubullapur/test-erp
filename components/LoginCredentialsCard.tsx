import { useState } from 'react'
import { Copy, Eye, EyeOff, KeyRound } from 'lucide-react'

export default function LoginCredentialsCard({
  title,
  copyText,
  email,
  password,
}: {
  title: string
  copyText: string
  email: string
  password: string
}) {
  const [revealed, setRevealed] = useState(true)
  const loginUrl = `${window.location.origin}/login`

  function copyCredentials() {
    navigator.clipboard.writeText(copyText).then(
      () => alert('Login credentials copied'),
      () => alert('Could not copy to clipboard')
    )
  }

  return (
    <div className="card p-4 mb-4 border border-brand-200 bg-brand-50/50 dark:bg-brand-950/20 dark:border-brand-800">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-brand-900 dark:text-brand-100">
          <KeyRound className="w-4 h-4" /> {title}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-ghost !py-1 !px-2 text-xs"
            onClick={() => setRevealed((r) => !r)}
          >
            {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {revealed ? 'Hide' : 'Show'}
          </button>
          <button type="button" className="btn-secondary !py-1 !px-2 text-xs" onClick={copyCredentials}>
            <Copy className="w-3.5 h-3.5" /> Copy
          </button>
        </div>
      </div>
      <dl className="grid sm:grid-cols-3 gap-3 text-sm">
        <div>
          <dt className="text-xs text-slate-500 uppercase tracking-wide">Username</dt>
          <dd className="font-mono text-slate-800 dark:text-slate-100 mt-0.5">{email}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 uppercase tracking-wide">Password</dt>
          <dd className="font-mono font-semibold text-rose-700 dark:text-rose-300 mt-0.5">
            {revealed ? password : '••••••••'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 uppercase tracking-wide">Login URL</dt>
          <dd className="font-mono text-xs text-slate-700 dark:text-slate-200 mt-0.5 truncate">{loginUrl}</dd>
        </div>
      </dl>
    </div>
  )
}
