import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import styles from './Auth.module.css'

export default function Auth() {
  const [tab, setTab] = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user, signIn, signUp } = useAuth()
  const navigate = useNavigate()

  // If already logged in, redirect straight to app
  useEffect(() => {
    if (user) navigate('/app', { replace: true })
  }, [user, navigate])

  const [loginEmail, setLoginEmail] = useState('')
  const [loginPw, setLoginPw] = useState('')
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPw, setRegPw] = useState('')
  const [regPw2, setRegPw2] = useState('')

  async function handleLogin(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    const { error } = await signIn({ email: loginEmail, password: loginPw })
    setLoading(false)
    if (error) setError(error.message)
    else navigate('/app')
  }

  async function handleRegister(e) {
    e.preventDefault()
    setError('')
    if (!regName.trim()) return setError('Please enter your name.')
    if (regPw.length < 6) return setError('Password must be at least 6 characters.')
    if (regPw !== regPw2) return setError('Passwords do not match.')
    setLoading(true)
    const { error } = await signUp({ email: regEmail, password: regPw, name: regName.trim() })
    setLoading(false)
    if (error) setError(error.message)
    else navigate('/app')
  }

  return (
    <div className={styles.page}>
      <div className={styles.bg} />
      <div className={styles.grid} />
      <div className={styles.wrap}>
        <div className={styles.logo}>
          <h1>GARAGE LOG</h1>
          <p>Your Digital Service Book</p>
        </div>

        <div className={styles.card}>
          <div className={styles.tabs}>
            <button className={`${styles.tab} ${tab === 'login' ? styles.tabActive : ''}`} onClick={() => { setTab('login'); setError('') }}>Sign In</button>
            <button className={`${styles.tab} ${tab === 'register' ? styles.tabActive : ''}`} onClick={() => { setTab('register'); setError('') }}>Create Account</button>
          </div>

          {error && <div className="form-error">{error}</div>}

          {tab === 'login' ? (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" placeholder="you@example.com" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required autoComplete="email" />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" placeholder="••••••••" value={loginPw} onChange={e => setLoginPw(e.target.value)} required autoComplete="current-password" />
              </div>
              <button className={`btn btn-primary ${styles.btnFull}`} type="submit" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" placeholder="Your name" value={regName} onChange={e => setRegName(e.target.value)} required autoComplete="name" />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" placeholder="you@example.com" value={regEmail} onChange={e => setRegEmail(e.target.value)} required autoComplete="email" />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" placeholder="At least 6 characters" value={regPw} onChange={e => setRegPw(e.target.value)} required autoComplete="new-password" />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input type="password" placeholder="Repeat password" value={regPw2} onChange={e => setRegPw2(e.target.value)} required autoComplete="new-password" />
              </div>
              <button className={`btn btn-primary ${styles.btnFull}`} type="submit" disabled={loading}>
                {loading ? 'Creating account…' : 'Create Account'}
              </button>
            </form>
          )}
        </div>

        <p className={styles.footnote}>
          Your data is stored securely in the cloud.<br />
          Each account is private and encrypted.
        </p>
      </div>
    </div>
  )
}
