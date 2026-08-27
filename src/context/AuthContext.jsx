
import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../api/client'
import { saveToStorage } from '../utils/storage'

// ─── CREATE CONTEXT ───────────────────────────────────────────────────────────
const AuthContext = createContext(null)

// ─── PROVIDER ─────────────────────────────────────────────────────────────────
// Wrap the whole app with this so every page can access auth state.
export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [token, setToken]     = useState(null)
  const [loading, setLoading] = useState(true)

  // On app load — check if a token exists in localStorage
  // If it does, fetch the user's profile to confirm it is still valid
  useEffect(() => {
    const savedToken = localStorage.getItem('bloomcycle_token')
    if (savedToken) {
      setToken(savedToken)
      authAPI.me()
        .then(data => setUser(data.user))
        .catch(() => {
          // Token is invalid or expired — clear it
          saveToStorage.removeItem('bloomcycle_token')
          setToken(null)
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  // ─── LOGIN ────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const data = await authAPI.login(email, password)
    saveToStorage.setItem('bloomcycle_token', data.token)
    setToken(data.token)
    setUser(data.user)
    // Also save name to localStorage so existing pages that read it still work
    localStorage.setItem('bloomcycle_name', data.user.name)
    return data
  }

  // ─── REGISTER ─────────────────────────────────────────────────────────────
  const register = async (name, email, password) => {
    const data = await authAPI.register(name, email, password)
    saveToStorage.setItem('bloomcycle_token', data.token)
    setToken(data.token)
    setUser(data.user)
    localStorage.setItem('bloomcycle_name', data.user.name)
    return data
  }

  // ─── LOGOUT ───────────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('bloomcycle_token')
    setToken(null)
    setUser(null)
  }
  const googleLogin = async (credential) => {
  const data = await authAPI.googleAuth(credential)
  localStorage.setItem('bloomcycle_token', data.token)
  setToken(data.token)
  setUser(data.user)
  localStorage.setItem('bloomcycle_name', data.user.name)
  return data
}

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    register,
    googleLogin,
    logout,
  }

  // Show nothing while checking the token on app load
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: '#FAF5F2' }}>
        <div className="text-center">
          <div
            className="w-12 h-12 rounded-full mx-auto mb-4"
            style={{
              background: 'linear-gradient(135deg, #C4727A, #8B7BA8)',
              animation:  'pulse 1.5s infinite',
            }}
          />
          <p style={{ fontSize: '13px', color: '#B09BA8' }}>Loading BloomCycle...</p>
        </div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// ─── HOOK ─────────────────────────────────────────────────────────────────────
// Every page uses this hook to access auth state.
// Usage: const { user, login, logout, isAuthenticated } = useAuth()
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}