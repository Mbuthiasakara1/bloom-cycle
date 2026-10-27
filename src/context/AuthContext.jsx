import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [token, setToken]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedToken = localStorage.getItem('bloomcycle_token')
    if (savedToken) {
      setToken(savedToken)
      authAPI.me()
        .then(data => setUser(data.user))
        .catch(() => {
          localStorage.removeItem('bloomcycle_token')
          setToken(null)
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    const data = await authAPI.login(email, password)
    localStorage.setItem('bloomcycle_token', data.token)
    localStorage.setItem('bloomcycle_name', data.user.name)
    setToken(data.token)
    setUser(data.user)
    return data
  }

  const register = async (name, email, password) => {
    const data = await authAPI.register(name, email, password)
    localStorage.setItem('bloomcycle_token', data.token)
    localStorage.setItem('bloomcycle_name', data.user.name)
    setToken(data.token)
    setUser(data.user)
    return data
  }

  const googleLogin = async (credential) => {
    const data = await authAPI.googleAuth(credential)
    localStorage.setItem('bloomcycle_token', data.token)
    localStorage.setItem('bloomcycle_name', data.user.name)
    setToken(data.token)
    setUser(data.user)
    return data
  }

  const logout = () => {
    localStorage.removeItem('bloomcycle_token')
    localStorage.removeItem('bloomcycle_name')
    setToken(null)
    setUser(null)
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: '#FAF5F2' }}>
        <div className="text-center">
          <div className="w-12 h-12 rounded-full mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg, #C4727A, #8B7BA8)' }}/>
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

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}