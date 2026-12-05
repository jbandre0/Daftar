import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { saveDisplayName } from '../lib/account'
import { signInProblem } from '../lib/signIn'
import { useAuth } from '../auth'
import { Logo } from '../components/Logo'

export function Onboarding() {
  const { session, profile, refresh } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Signed in and named: straight to the desk.
  if (session && profile && profile.display_name) return <Navigate to="/" replace />
  // Signed in but unnamed: the name step.
  const showName = !!session && !!profile && !profile.display_name

  // There is no sign-up here: accounts are invite-only (created in the Supabase dashboard) and shared with
  // the owner's other apps on the same project, so one email and password opens them all.
  async function signIn(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    // on success the auth listener supplies the session and this screen moves on
    if (error) setError(signInProblem(error))
  }

  async function saveName(e: FormEvent) {
    e.preventDefault()
    if (!session || !name.trim()) return
    setBusy(true)
    const { error } = await saveDisplayName(session.user.id, name)
    if (error) {
      setBusy(false)
      setError("Couldn't save that. Try again.")
      return
    }
    await refresh()
    navigate('/write', { replace: true })
  }

  return (
    <div className="screen auth">
      <Logo size={72} className="auth-logo" />
      <h1 className="screen-title">Daftar</h1>
      <p className="screen-sub">The journal you actually own.</p>

      {showName ? (
        <form className="card stack" onSubmit={saveName}>
          <h2>What should we call you?</h2>
          <label className="field">
            <span className="sr-only">Your name</span>
            <input dir="auto" autoFocus autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={busy || !name.trim()}>
            Continue
          </button>
        </form>
      ) : (
        <form className="card stack" onSubmit={signIn}>
          <h2>Sign in</h2>
          <label className="field">
            <span className="sr-only">Email address</span>
            <input type="email" required autoFocus autoComplete="username" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field">
            <span className="sr-only">Password</span>
            <input type="password" required autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={busy || !email || !password}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="fine">Forgot your password? Ask whoever set up your account for a new one.</p>
        </form>
      )}
    </div>
  )
}
