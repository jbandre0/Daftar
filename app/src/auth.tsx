import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import { cachedAccount, loadAccount, type License, type Profile } from './lib/account'
import { preview } from './lib/preview'

export type AuthState = {
  /** undefined while the first session check is running */
  session: Session | null | undefined
  profile: Profile | null
  license: License | null
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)
const Ctx = AuthContext

/** Preview mode (dev only) supplies a fixed signed-in user; otherwise the real Supabase session. */
export function AuthProvider({ children }: { children: ReactNode }) {
  if (preview.active && preview.auth) return <Ctx.Provider value={preview.auth}>{children}</Ctx.Provider>
  return <RealAuthProvider>{children}</RealAuthProvider>
}

function RealAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [license, setLicense] = useState<License | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  const refresh = useCallback(async () => {
    if (!userId) {
      setProfile(null)
      setLicense(null)
      return
    }
    const cached = cachedAccount(userId)
    if (cached.profile) setProfile(cached.profile)
    if (cached.license) setLicense(cached.license)
    try {
      const a = await loadAccount(userId)
      setProfile(a.profile)
      setLicense(a.license)
    } catch {
      /* offline: the cached copy stands */
    }
  }, [userId])

  useEffect(() => {
    void refresh()
  }, [refresh])

  // A long-open app would otherwise keep showing the profile it loaded at start
  // (e.g. "Last backup" stamped by the nightly job). Reload when the tab comes back.
  useEffect(() => {
    if (!userId) return
    let last = Date.now()
    const onVisible = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < 30_000) return
      last = Date.now()
      void refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
    }
  }, [userId, refresh])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const value = useMemo(() => ({ session, profile, license, refresh, signOut }), [session, profile, license, refresh, signOut])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth outside AuthProvider')
  return ctx
}
