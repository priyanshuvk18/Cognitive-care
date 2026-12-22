import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, Loader2, ShieldCheck, Sparkles, Trophy } from 'lucide-react'
import { getApiErrorMessage } from '../lib/api-client'
import { loginUser, registerUser } from '../services/cognitive-api'
import { useAuthStore } from '../store/auth-store'

export function AuthView() {
  const setSession = useAuthStore(s => s.setSession)

  const [isRegister, setIsRegister] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    const trimmedEmail = email.trim()
    const trimmedName = fullName.trim()

    if (isRegister && trimmedName.length < 2) {
      setError('Please enter your full name (at least 2 characters).')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    setBusy(true)
    try {
      // Both /register and /login return a full AuthResponse with JWT + refresh token.
      const auth = isRegister
        ? await registerUser(trimmedName, trimmedEmail, password)
        : await loginUser(trimmedEmail, password)

      setSession(auth.accessToken, auth.refreshToken, auth.user)
      setPassword('')
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          isRegister
            ? 'Unable to create your account. Please try again.'
            : 'Invalid email or password. Please try again.'
        )
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-layout">
        <section className="auth-brand-panel" aria-label="About Cognitive Care">
          <div className="auth-logo">
            <span className="auth-logo-mark" aria-hidden="true">🧠</span>
            <span>Cognitive Care</span>
          </div>
          <h1>Play. Remember. Grow.</h1>
          <p className="auth-lead">
            A culturally rooted cognitive wellness platform with six interactive 2D and 3D games,
            180 progressive levels, and personalized AI insights grounded in your real gameplay.
          </p>

          <ul className="auth-highlights">
            <li>
              <Sparkles size={18} aria-hidden="true" />
              <span>AI-personalized next activity based on your real accuracy and trends</span>
            </li>
            <li>
              <Trophy size={18} aria-hidden="true" />
              <span>6 games · 180 levels · XP, stars &amp; duplicate-proof achievements</span>
            </li>
            <li>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>JWT security, role-based access &amp; strict private data isolation</span>
            </li>
          </ul>
        </section>

        <form className="panel auth-form" onSubmit={e => void handleSubmit(e)} noValidate>
          <span className="eyebrow">{isRegister ? 'NEW ACCOUNT' : 'WELCOME BACK'}</span>
          <h2>{isRegister ? 'Create your account' : 'Sign in to continue'}</h2>
          <p className="auth-subtitle">
            {isRegister
              ? 'Start your personalized cognitive wellness journey.'
              : 'Pick up right where you left off across all 180 levels.'}
          </p>

          {isRegister && (
            <label>
              Full name
              <input
                type="text"
                autoComplete="name"
                required
                maxLength={150}
                placeholder="e.g. Priya Sharma"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                disabled={busy}
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              disabled={busy}
            />
          </label>

          <label>
            Password
            <div className="password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
                minLength={8}
                maxLength={72}
                placeholder={isRegister ? 'Minimum 8 characters' : 'Enter your password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={busy}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(prev => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {error && (
            <p className="error-banner" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy}>
            {busy ? (
              <span className="btn-inline">
                <Loader2 size={18} className="spin" />
                {isRegister ? 'Creating account...' : 'Signing in...'}
              </span>
            ) : isRegister ? (
              'Create account'
            ) : (
              'Sign in'
            )}
          </button>

          <button
            type="button"
            className="secondary"
            disabled={busy}
            onClick={() => {
              setIsRegister(prev => !prev)
              setError('')
            }}
          >
            {isRegister ? 'Already registered? Sign in' : 'New here? Create an account'}
          </button>

          <p className="auth-note">
            For cognitive exercise and recreation only. Not a medical assessment.
          </p>
        </form>
      </div>
    </main>
  )
}
