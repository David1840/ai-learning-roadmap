import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Combined login/signup screen. There's no auth webhook yet, so both modes do
// the same thing: store the entered "Username" (the user's email) as identity.
export default function Login() {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from?.pathname || '/create-plan'

  function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!username.trim()) {
      setError('Username is required.')
      return
    }
    if (!password) {
      setError('Password is required.')
      return
    }

    // No real auth backend yet — persist identity and continue.
    login(username)
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h1 className="brand">AI Learning Roadmap</h1>
        <p className="subtitle">
          {mode === 'login'
            ? 'Sign in to continue building your plan.'
            : 'Create an account to get started.'}
        </p>

        <form onSubmit={handleSubmit} className="form">
          <label className="field">
            <span>Username</span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="you@example.com"
              autoComplete="username"
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
            />
          </label>

          {error && <div className="error">{error}</div>}

          <button type="submit" className="btn btn-primary">
            {mode === 'login' ? 'Log in' : 'Sign up'}
          </button>
        </form>

        <div className="toggle-row">
          {mode === 'login' ? (
            <span>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                className="link"
                onClick={() => {
                  setMode('signup')
                  setError('')
                }}
              >
                Sign up
              </button>
            </span>
          ) : (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                className="link"
                onClick={() => {
                  setMode('login')
                  setError('')
                }}
              >
                Log in
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
