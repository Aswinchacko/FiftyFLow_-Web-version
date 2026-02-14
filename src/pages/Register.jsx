import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Icon } from '../components/Icons'
import './Auth.css'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    setError('')
    setLoading(true)
    try {
      await register(name, email, password)
      navigate('/')
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <p className="logo-text">Kharcha<span>.</span></p>
        </div>
        <h1>Create account</h1>
        <p className="auth-subtitle">Start tracking your expenses</p>
        <form onSubmit={handleSubmit}>
          <div className="auth-input-wrap">
            <Icon name="user" size={20} />
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={e => { setName(e.target.value); setError('') }}
              autoComplete="name"
              required
            />
          </div>
          <div className="auth-input-wrap">
            <Icon name="mail" size={20} />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError('') }}
              autoComplete="email"
              required
            />
          </div>
          <div className="auth-input-wrap auth-password-wrap">
            <Icon name="lock" size={20} />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
            </button>
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Creating account…' : 'Sign up'}</button>
        </form>
        <p className="auth-switch">
          Already have an account?<Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
