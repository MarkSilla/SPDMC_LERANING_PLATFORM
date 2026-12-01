import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, setToken } from '../../api/client'

export default function ViewerLoginPage() {
  const navigate = useNavigate()
  const [registering, setRegistering] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    const form = Object.fromEntries(new FormData(event.currentTarget))
    try {
      const { data } = await api.post(registering ? '/auth/register' : '/auth/login', form)
      setToken(data.token)
      localStorage.setItem('spdmc-user', JSON.stringify(data.user))
      navigate('/videos')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in right now.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="page narrow">
      <section className="viewer-login-card">
        <span className="staff-eyebrow">SPDMC VIDEO LIBRARY</span>
        <h1>{registering ? 'Create your account' : 'User login'}</h1>
        <p>
          {registering
            ? 'Save videos and keep track of your learning.'
            : 'Sign in to save videos and track what you watch.'}
        </p>
        <form onSubmit={submit}>
          {registering && (
            <label>
              Your name
              <input name="name" autoComplete="name" required maxLength="100" />
            </label>
          )}
          <label>
            Email address
            <input name="email" type="email" autoComplete="email" required maxLength="254" />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={registering ? 'new-password' : 'current-password'}
              minLength="10"
              required
            />
          </label>
          {error && <p className="staff-error">{error}</p>}
          <button className="button" disabled={busy}>
            {busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <button
          className="viewer-toggle"
          onClick={() => {
            setRegistering(!registering)
            setError('')
          }}
        >
          {registering ? 'Already have an account? Sign in' : 'New here? Create an account'}
        </button>
        <a className="staff-login-link" href="http://localhost:5174/staff/login">
          Clinic staff? Staff sign-in →
        </a>
      </section>
    </main>
  )
}
