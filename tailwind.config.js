/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  /** Login / medical motion utilities must survive purge (dynamic routes, etc.). */
  safelist: [
    'animate-login-shell',
    'animate-login-rise',
    'animate-login-mesh',
    'animate-care-float-slow',
    'animate-care-float-mid',
    'animate-care-float-delayed',
    'animate-vital-glow',
    'animate-hero-orb',
    'animate-ecg-draw',
    'animate-ecg-loop',
    'animate-login-pillar-slide',
    'animate-heartbeat-soft',
    'animate-cross-pulse',
    'animate-login-btn-sheen',
    'animate-pulse',
    'animate-splash-orb-a',
    'animate-splash-orb-b',
    'animate-splash-rise',
  ],
  theme: {
    extend: {
      colors: {
        // Warm orange accent (readable on dark + light).
        brand: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
          950: '#431407',
        },
        surface: {
          50: '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#a1a1aa',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          900: '#18181b',
          950: '#09090b',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 8px rgba(15, 23, 42, 0.06)',
        card: '0 4px 16px rgba(15, 23, 42, 0.08)',
        'soft-dark': '0 1px 0 rgba(255,255,255,0.04) inset, 0 8px 32px rgba(0, 0, 0, 0.35)',
        'card-dark': '0 0 0 1px rgba(255,255,255,0.06), 0 12px 40px -12px rgba(0, 0, 0, 0.5)',
        'glow-brand': '0 0 40px -8px rgba(249, 115, 22, 0.35)',
      },
      keyframes: {
        loginShell: {
          '0%': { opacity: '0', transform: 'translateY(18px) scale(0.985)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        loginFadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        careFloat: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-9px)' },
        },
        vitalGlow: {
          '0%, 100%': { opacity: '1', filter: 'brightness(1)' },
          '50%': { opacity: '0.92', filter: 'brightness(1.08)' },
        },
        heroOrb: {
          '0%, 100%': { transform: 'translate(0%, 0%) scale(1)' },
          '40%': { transform: 'translate(3%, -2%) scale(1.03)' },
          '70%': { transform: 'translate(-2%, 2%) scale(0.98)' },
        },
        ecgDraw: {
          from: { strokeDashoffset: '240' },
          to: { strokeDashoffset: '0' },
        },
        /** Repeating rhythm strip — continuous “ward monitor” feel */
        ecgLoop: {
          '0%': { strokeDashoffset: '1' },
          '55%': { strokeDashoffset: '0' },
          '100%': { strokeDashoffset: '1' },
        },
        /** Orange bar slides under Clinical → Records → Analytics on the sign-in hero */
        loginPillarSlide: {
          '0%, 18%': { transform: 'translateX(0)' },
          '28%, 48%': { transform: 'translateX(100%)' },
          '58%, 78%': { transform: 'translateX(200%)' },
          '88%, 100%': { transform: 'translateX(0)' },
        },
        loginMesh: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)', opacity: '0.45' },
          '33%': { transform: 'translate(2%, -1%) scale(1.02)', opacity: '0.55' },
          '66%': { transform: 'translate(-1%, 1%) scale(0.99)', opacity: '0.5' },
        },
        heartbeatSoft: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.9' },
          '14%': { transform: 'scale(1.08)', opacity: '1' },
          '28%': { transform: 'scale(1)', opacity: '0.9' },
          '42%': { transform: 'scale(1.1)', opacity: '1' },
          '56%': { transform: 'scale(1)', opacity: '0.9' },
        },
        crossPulse: {
          '0%, 100%': { opacity: '0.12', transform: 'scale(1)' },
          '50%': { opacity: '0.22', transform: 'scale(1.05)' },
        },
        loginBtnSheen: {
          '0%': { transform: 'translateX(-120%) skewX(-16deg)' },
          '100%': { transform: 'translateX(220%) skewX(-16deg)' },
        },
        splashOrbA: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)', opacity: '0.35' },
          '50%': { transform: 'translate(-3%, 2%) scale(1.06)', opacity: '0.5' },
        },
        splashOrbB: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)', opacity: '0.25' },
          '50%': { transform: 'translate(2%, -2%) scale(1.04)', opacity: '0.38' },
        },
        splashRise: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'login-shell': 'loginShell 0.8s cubic-bezier(0.22, 1, 0.36, 1) both',
        'login-rise': 'loginFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'care-float-slow': 'careFloat 5.5s ease-in-out infinite',
        'care-float-mid': 'careFloat 6.2s ease-in-out infinite',
        'care-float-delayed': 'careFloat 5.8s ease-in-out 0.35s infinite',
        'vital-glow': 'vitalGlow 2.6s ease-in-out infinite',
        'hero-orb': 'heroOrb 22s ease-in-out infinite',
        'ecg-draw': 'ecgDraw 2.2s cubic-bezier(0.45, 0, 0.55, 1) 0.65s both',
        'ecg-loop': 'ecgLoop 3.2s cubic-bezier(0.45, 0, 0.55, 1) infinite',
        'login-pillar-slide': 'loginPillarSlide 5s cubic-bezier(0.45, 0, 0.55, 1) infinite',
        'login-mesh': 'loginMesh 20s ease-in-out infinite',
        'heartbeat-soft': 'heartbeatSoft 2.8s ease-in-out infinite',
        'cross-pulse': 'crossPulse 4s ease-in-out infinite',
        'login-btn-sheen': 'loginBtnSheen 1.8s ease-in-out infinite',
        'splash-orb-a': 'splashOrbA 14s ease-in-out infinite',
        'splash-orb-b': 'splashOrbB 18s ease-in-out infinite',
        'splash-rise': 'splashRise 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
}
