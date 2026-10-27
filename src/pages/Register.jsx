import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'


const rules = [
  { label: 'At least 8 characters',           test: p => p.length >= 8 },
  { label: 'One uppercase letter',             test: p => /[A-Z]/.test(p) },
  { label: 'One lowercase letter',             test: p => /[a-z]/.test(p) },
  { label: 'One number',                       test: p => /\d/.test(p) },
  { label: 'One special character (!@#$%^&*)', test: p => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
]

export default function Register() {
  const { register, googleLogin } = useAuth()
  const navigate                  = useNavigate()
  const [form, setForm]           = useState({ name: '', email: '', password: '' })
  const [error, setError]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [showRules, setShowRules] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const handleGoogle = async (credentialResponse) => {
    setError('')
    setLoading(true)
    try {
      await googleLogin(credentialResponse.credential)
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }
  
  const passwordStrength = rules.filter(r => r.test(form.password)).length
  const strengthColor = passwordStrength <= 2 ? '#C4727A'
    : passwordStrength <= 3 ? '#C49A6C'
    : '#7B9E6B'

  return (
    <div style={{
      minHeight:      '100vh',
      background:     '#FAF5F2',
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      padding:        '20px',
      fontFamily:     "'DM Sans', sans-serif",
    }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>

        {/* LOGO */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{
            width:          '52px',
            height:         '52px',
            borderRadius:   '50%',
            background:     'linear-gradient(135deg, #C4727A, #8B7BA8)',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            margin:         '0 auto 16px',
            fontSize:       '22px',
          }}>
            🌸
          </div>
          <h1 style={{
            fontFamily: 'Georgia, serif',
            fontSize:   '26px',
            color:      '#2D1A1E',
            fontWeight: 400,
            margin:     '0 0 6px',
          }}>
            Create your account
          </h1>
          <p style={{ fontSize: '14px', color: '#B09BA8', margin: 0 }}>
            Your cycle. Your space. Your BloomCycle.
          </p>
        </div>

        {/* CARD */}
        <div style={{
          background:   'white',
          borderRadius: '20px',
          padding:      '32px',
          border:       '0.5px solid rgba(196,114,122,0.2)',
          boxShadow:    '0 4px 24px rgba(0,0,0,0.05)',
        }}>

          {/* GOOGLE */}
          <div style={{ marginBottom: '20px' }}>
            <GoogleLogin
              onSuccess={handleGoogle}
              onError={() => setError('Google sign up failed. Please try again.')}
              theme="outline"
              size="large"
              width="100%"
              text="signup_with"
              shape="pill"
            />
          </div>

          {/* DIVIDER */}
          <div style={{
            display:      'flex',
            alignItems:   'center',
            gap:          '12px',
            marginBottom: '20px',
          }}>
            <div style={{ flex: 1, height: '0.5px', background: 'rgba(196,114,122,0.2)' }}/>
            <p style={{ fontSize: '12px', color: '#B09BA8', margin: 0 }}>or</p>
            <div style={{ flex: 1, height: '0.5px', background: 'rgba(196,114,122,0.2)' }}/>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit}>

            {/* NAME */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{
                fontSize:     '12px',
                color:        '#8C7880',
                fontWeight:   500,
                display:      'block',
                marginBottom: '6px',
              }}>
                Your name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Sakara"
                required
                style={{
                  width:        '100%',
                  padding:      '12px 14px',
                  borderRadius: '12px',
                  border:       '0.5px solid rgba(196,114,122,0.3)',
                  background:   '#FAF5F2',
                  fontSize:     '14px',
                  color:        '#2D1A1E',
                  outline:      'none',
                  boxSizing:    'border-box',
                }}
                onFocus={e => e.target.style.borderColor = '#C4727A'}
                onBlur={e => e.target.style.borderColor = 'rgba(196,114,122,0.3)'}
              />
            </div>

            {/* EMAIL */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{
                fontSize:     '12px',
                color:        '#8C7880',
                fontWeight:   500,
                display:      'block',
                marginBottom: '6px',
              }}>
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                required
                style={{
                  width:        '100%',
                  padding:      '12px 14px',
                  borderRadius: '12px',
                  border:       '0.5px solid rgba(196,114,122,0.3)',
                  background:   '#FAF5F2',
                  fontSize:     '14px',
                  color:        '#2D1A1E',
                  outline:      'none',
                  boxSizing:    'border-box',
                }}
                onFocus={e => e.target.style.borderColor = '#C4727A'}
                onBlur={e => e.target.style.borderColor = 'rgba(196,114,122,0.3)'}
              />
            </div>

            {/* PASSWORD */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                fontSize:     '12px',
                color:        '#8C7880',
                fontWeight:   500,
                display:      'block',
                marginBottom: '6px',
              }}>
                Password
              </label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                onFocus={e => {
                    e.target.style.borderColor = '#C4727A'
                    setShowRules(true)
                }}
                placeholder="Create a strong password"
                required
                style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    border: '0.5px solid rgba(196,114,122,0.3)',
                    background: '#FAF5F2',
                    fontSize: '14px',
                    color: '#2D1A1E',
                    outline: 'none',
                    boxSizing: 'border-box',
                }}
                onBlur={e => e.target.style.borderColor = 'rgba(196,114,122,0.3)'}
                />

              {/* STRENGTH BAR */}
              {form.password.length > 0 && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{
                    height:       '3px',
                    borderRadius: '2px',
                    background:   'rgba(196,114,122,0.15)',
                    overflow:     'hidden',
                    marginBottom: '8px',
                  }}>
                    <div style={{
                      height:     '100%',
                      width:      `${(passwordStrength / 5) * 100}%`,
                      background: strengthColor,
                      borderRadius: '2px',
                      transition: 'all 0.3s',
                    }}/>
                  </div>
                </div>
              )}

              {/* PASSWORD RULES */}
              {showRules && form.password.length > 0 && (
                <div style={{
                  background:   '#FAF5F2',
                  borderRadius: '10px',
                  padding:      '10px 12px',
                  marginTop:    '8px',
                }}>
                  {rules.map((rule, i) => (
                    <div key={i} style={{
                      display:    'flex',
                      alignItems: 'center',
                      gap:        '8px',
                      marginBottom: i < rules.length - 1 ? '5px' : 0,
                    }}>
                      <div style={{
                        width:          '14px',
                        height:         '14px',
                        borderRadius:   '50%',
                        background:     rule.test(form.password) ? '#7B9E6B' : 'rgba(196,114,122,0.2)',
                        display:        'flex',
                        alignItems:     'center',
                        justifyContent: 'center',
                        flexShrink:     0,
                        transition:     'all 0.2s',
                      }}>
                        {rule.test(form.password) && (
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="none"
                            stroke="white" strokeWidth="3" strokeLinecap="round">
                            <path d="M20 6L9 17l-5-5"/>
                          </svg>
                        )}
                      </div>
                      <p style={{
                        fontSize: '11px',
                        color:    rule.test(form.password) ? '#7B9E6B' : '#B09BA8',
                        margin:   0,
                        transition: 'color 0.2s',
                      }}>
                        {rule.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div style={{
                background:   '#FFF0F3',
                border:       '0.5px solid rgba(196,114,122,0.3)',
                borderRadius: '10px',
                padding:      '10px 14px',
                marginBottom: '16px',
              }}>
                <p style={{ fontSize: '13px', color: '#C4727A', margin: 0 }}>
                  {error}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || passwordStrength < 5}
              style={{
                width:         '100%',
                padding:       '13px',
                borderRadius:  '50px',
                background:    loading || passwordStrength < 5 ? '#D4C5CC' : '#2D1A1E',
                color:         'white',
                fontSize:      '14px',
                fontWeight:    500,
                border:        'none',
                cursor:        loading || passwordStrength < 5 ? 'not-allowed' : 'pointer',
                letterSpacing: '0.3px',
                transition:    'all 0.2s',
              }}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        </div>

        {/* LOGIN LINK */}
        <p style={{
          textAlign: 'center',
          marginTop: '20px',
          fontSize:  '13px',
          color:     '#B09BA8',
        }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#C4727A', fontWeight: 500, textDecoration: 'none' }}>
            Sign in
          </Link>
        </p>

      </div>
    </div>
  )
}