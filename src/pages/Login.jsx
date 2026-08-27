import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login, googleLogin } = useAuth()
  const navigate               = useNavigate()
  const [form, setForm]        = useState({ email: '', password: '' })
  const [error, setError]      = useState('')
  const [loading, setLoading]  = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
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
            Welcome back
          </h1>
          <p style={{ fontSize: '14px', color: '#B09BA8', margin: 0 }}>
            Sign in to continue to BloomCycle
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
              onError={() => setError('Google sign in failed. Please try again.')}
              theme="outline"
              size="large"
              width="100%"
              text="signin_with"
              shape="pill"
            />
          </div>

          {/* DIVIDER */}
          <div style={{
            display:       'flex',
            alignItems:    'center',
            gap:           '12px',
            marginBottom:  '20px',
          }}>
            <div style={{ flex: 1, height: '0.5px', background: 'rgba(196,114,122,0.2)' }}/>
            <p style={{ fontSize: '12px', color: '#B09BA8', margin: 0 }}>or</p>
            <div style={{ flex: 1, height: '0.5px', background: 'rgba(196,114,122,0.2)' }}/>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{
                fontSize:    '12px',
                color:       '#8C7880',
                fontWeight:  500,
                display:     'block',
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

            <div style={{ marginBottom: '24px' }}>
              <label style={{
                fontSize:    '12px',
                color:       '#8C7880',
                fontWeight:  500,
                display:     'block',
                marginBottom: '6px',
              }}>
                Password
              </label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="Your password"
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
              disabled={loading}
              style={{
                width:         '100%',
                padding:       '13px',
                borderRadius:  '50px',
                background:    loading ? '#D4C5CC' : '#2D1A1E',
                color:         'white',
                fontSize:      '14px',
                fontWeight:    500,
                border:        'none',
                cursor:        loading ? 'not-allowed' : 'pointer',
                letterSpacing: '0.3px',
                transition:    'all 0.2s',
              }}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>

        {/* REGISTER LINK */}
        <p style={{
          textAlign:  'center',
          marginTop:  '20px',
          fontSize:   '13px',
          color:      '#B09BA8',
        }}>
          New to BloomCycle?{' '}
          <Link to="/register" style={{ color: '#C4727A', fontWeight: 500, textDecoration: 'none' }}>
            Create an account
          </Link>
        </p>

      </div>
    </div>
  )
}