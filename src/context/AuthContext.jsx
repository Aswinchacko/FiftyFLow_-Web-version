import { createContext, useContext, useState, useEffect } from 'react'
import { api, setTokens, clearTokens } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const onExpired = () => setUser(null)
    window.addEventListener('auth:session-expired', onExpired)
    return () => window.removeEventListener('auth:session-expired', onExpired)
  }, [])

  useEffect(() => {
    let cancelled = false
    const init = async () => {
      const token = localStorage.getItem('expense_tracker_access_token')
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const u = await api.authMe()
        if (!cancelled && u) setUser(u)
        else if (!u) clearTokens()
      } catch {
        if (!cancelled) clearTokens()
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    init()
    return () => { cancelled = true }
  }, [])

  const login = async (email, password) => {
    const { user: u, accessToken, refreshToken } = await api.authLogin(email, password)
    setTokens(accessToken, refreshToken)
    setUser(u)
    return u
  }

  const register = async (name, email, password) => {
    const { user: u, accessToken, refreshToken } = await api.authRegister(name, email, password)
    setTokens(accessToken, refreshToken)
    setUser(u)
    return u
  }

  const logout = async () => {
    await api.authLogout()
    setUser(null)
  }

  const updateUser = (u) => setUser(prev => prev ? { ...prev, ...u } : null)

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
