import { Building2, Stethoscope, Activity } from 'lucide-react'

const MESSAGES = [
  'Initializing clinical modules…',
  'Syncing academic records…',
  'Preparing dashboards…',
]

interface SplashScreenProps {
  exiting?: boolean
  progress: number
}

export default function SplashScreen({ exiting = false, progress }: SplashScreenProps) {
  const msgIndex = Math.min(MESSAGES.length - 1, Math.floor((progress / 100) * MESSAGES.length))

  return (
    <div
      className={`splash-root fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-zinc-950 text-white transition-opacity duration-500 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading JJMMC ERP"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-1/4 -top-1/3 h-[70vh] w-[70vh] rounded-full bg-gradient-to-br from-brand-500/25 to-orange-600/10 blur-3xl animate-splash-orb-a motion-reduce:animate-none" />
        <div className="absolute -bottom-1/4 -left-1/4 h-[60vh] w-[60vh] rounded-full bg-gradient-to-tr from-emerald-500/10 to-teal-600/5 blur-3xl animate-splash-orb-b motion-reduce:animate-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#09090b_72%)]" />
        <div className="splash-grid absolute bottom-0 left-1/2 h-[45vh] w-[140vw] -translate-x-1/2 motion-reduce:opacity-30" />
      </div>

      <div className="splash-scene relative z-10 flex flex-col items-center">
        <div className="splash-stage" style={{ perspective: '900px' }}>
          <div className="splash-orbit splash-orbit-1 motion-reduce:animate-none">
            <span className="splash-orbit-dot" />
          </div>
          <div className="splash-orbit splash-orbit-2 motion-reduce:animate-none">
            <span className="splash-orbit-dot splash-orbit-dot-2" />
          </div>

          <div className="splash-cube-wrap motion-reduce:animate-none">
            <div className="splash-cube">
              <div className="splash-face splash-face-front">
                <Building2 className="h-8 w-8 text-white" strokeWidth={2} />
              </div>
              <div className="splash-face splash-face-back">
                <Stethoscope className="h-8 w-8 text-white" strokeWidth={2} />
              </div>
              <div className="splash-face splash-face-right">
                <Activity className="h-7 w-7 text-white" strokeWidth={2} />
              </div>
              <div className="splash-face splash-face-left">
                <span className="text-xs font-bold tracking-widest text-white/90">ERP</span>
              </div>
              <div className="splash-face splash-face-top">
                <span className="text-[10px] font-bold text-white/80">JJ</span>
              </div>
              <div className="splash-face splash-face-bottom">
                <span className="text-[10px] font-bold text-white/80">MC</span>
              </div>
            </div>
          </div>

          <div className="splash-shadow" />
        </div>

        <div className="mt-10 animate-splash-rise text-center motion-reduce:animate-none">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            <span className="bg-gradient-to-r from-white via-orange-100 to-brand-300 bg-clip-text text-transparent">
              JJMMC ERP
            </span>
          </h1>
          <p className="mt-1 text-sm font-medium text-zinc-400">Medical College Management System</p>
        </div>

        <div className="mt-8 w-56 animate-splash-rise motion-reduce:animate-none sm:w-64 [animation-delay:120ms]">
          <div className="h-1 overflow-hidden rounded-full bg-zinc-800 ring-1 ring-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 via-orange-400 to-brand-300 shadow-[0_0_12px_rgba(249,115,22,0.6)] transition-[width] duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-3 text-center text-xs tabular-nums text-zinc-500">
            {MESSAGES[msgIndex]}
            <span className="ml-1 text-brand-400">{Math.round(progress)}%</span>
          </p>
        </div>
      </div>

      <p className="absolute bottom-6 text-[10px] uppercase tracking-[0.2em] text-zinc-600">
        Jawaharlal Nehru Medical College
      </p>
    </div>
  )
}
