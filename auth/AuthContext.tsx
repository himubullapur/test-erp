import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Role, User } from '@/types'
import { getData, subscribe } from '@/data/store'

interface AuthContextValue {
  user: User | null
  login: (role: Role) => void
  loginByEmail: (email: string, _password: string) => { ok: boolean; message?: string }
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)
const STORAGE_KEY = 'jjmmc-erp-auth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? (JSON.parse(raw) as User) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    else localStorage.removeItem(STORAGE_KEY)
  }, [user])

  /**
   * Session user is persisted in `jjmmc-erp-auth`; ERP `users` in the data store can be repaired
   * on load (e.g. demo `linkedId` → correct faculty row). Re-merge so My Profile and header use
   * the same canonical user row as `getData().users`.
   */
  useEffect(() => {
    if (!user) return
    function pullCanonicalUser() {
      setUser((prev) => {
        if (!prev) return prev
        const fresh = getData().users.find((u) => u.id === prev.id)
        if (!fresh) return prev
        if (
          fresh.linkedId !== prev.linkedId ||
          fresh.department !== prev.department ||
          fresh.name !== prev.name ||
          fresh.email !== prev.email ||
          fresh.phone !== prev.phone
        ) {
          return fresh
        }
        return prev
      })
    }
    pullCanonicalUser()
    return subscribe(pullCanonicalUser)
  }, [user?.id])

  const value: AuthContextValue = useMemo(
    () => ({
      user,
      login: (role: Role) => {
        const users = getData().users
        const found = users.find((u) => u.role === role)
        if (found) setUser(found)
      },
      loginByEmail: (email, password) => {
        const users = getData().users
        const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
        if (!found) return { ok: false, message: 'No account found for this email.' }
        if (found.password && password && found.password !== password) {
          return { ok: false, message: 'Incorrect password.' }
        }
        setUser(found)
        return { ok: true }
      },
      logout: () => setUser(null),
    }),
    [user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
