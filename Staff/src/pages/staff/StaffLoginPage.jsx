import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, setToken } from '../../api/client'
import logo from '../../assets/Short_Logo.png'

export default function StaffLoginPage() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { data } = await api.post(
        '/auth/login',
        Object.fromEntries(new FormData(event.currentTarget)),
      )
      if (data.user.role !== 'admin') {
        setError('This sign-in is for authorized SPDMC staff only.')
        return
      }
      setToken(data.token)
      localStorage.setItem('spdmc-user', JSON.stringify(data.user))
      navigate('/staff')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page narrow">
      <section className="viewer-login-card">
        <div className="staff-login-brand">
          <img className="staff-login-logo" src={logo} alt="" />
          <span>
            <b>SPDMC</b>
            <small>Samuel P. Dizon Medical Clinic</small>
            <small>Integrative Medicine &amp; Wellness Center</small>
          </span>
        </div>
        <span className="staff-eyebrow">SPDMC STAFF PORTAL</span>
        <h1>Staff sign in</h1>
        <p>Sign in to manage clinic videos and learning resources.</p>
        <form onSubmit={submit}>
          <label>
            Work email
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Password
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          {error && (
            <p className="staff-error" role="alert">
              {error}
            </p>
          )}
          <button className="button" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in to staff portal'}
          </button>
        </form>
      </section>
    </main>
  )
}
