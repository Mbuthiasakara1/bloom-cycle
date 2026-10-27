import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../api/client'
import { getFromStorage, saveToStorage } from '../utils/storage'

export default function Profile() {
  const { user, logout }      = useAuth()
  const navigate              = useNavigate()
  const savedName             = getFromStorage('bloomcycle_name') || user?.name || ''

  const [name, setName]               = useState(savedName)
  const [nameSuccess, setNameSuccess] = useState('')
  const [nameError, setNameError]     = useState('')
  const [nameLoading, setNameLoading] = useState(false)

  const [passwords, setPasswords]     = useState({
    current: '', new_pass: '', confirm: '',
  })
  const [showCurrent, setShowCurrent]     = useState(false)
  const [showNew, setShowNew]             = useState(false)
  const [passSuccess, setPassSuccess]     = useState('')
  const [passError, setPassError]         = useState('')
  const [passLoading, setPassLoading]     = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const handleSaveName = async () => {
    if (!name.trim()) {
      setNameError('Name cannot be empty')
      return
    }
    setNameLoading(true)
    setNameError('')
    setNameSuccess('')
    try {
      saveToStorage('bloomcycle_name', name.trim())
      localStorage.setItem('bloomcycle_name', name.trim())
      setNameSuccess('Name updated successfully')
      setTimeout(() => setNameSuccess(''), 3000)
    } catch (err) {
      setNameError('Failed to update name')
    }
    setNameLoading(false)
  }

  const handleChangePassword = async () => {
    setPassError('')
    setPassSuccess('')

    if (!passwords.current || !passwords.new_pass || !passwords.confirm) {
      setPassError('All fields are required')
      return
    }
    if (passwords.new_pass !== passwords.confirm) {
      setPassError('New passwords do not match')
      return
    }
    if (passwords.new_pass.length < 8) {
      setPassError('New password must be at least 8 characters')
      return
    }

    setPassLoading(true)
    try {
      await authAPI.changePassword(passwords.current, passwords.new_pass)
      setPassSuccess('Password changed successfully')
      setPasswords({ current: '', new_pass: '', confirm: '' })
      setTimeout(() => setPassSuccess(''), 3000)
    } catch (err) {
      setPassError(err.message)
    }
    setPassLoading(false)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const inputStyle = {
    width:        '100%',
    padding:      '12px 14px',
    borderRadius: '12px',
    border:       '0.5px solid rgba(196,114,122,0.3)',
    background:   '#FAF5F2',
    fontSize:     '14px',
    color:        '#2D1A1E',
    outline:      'none',
    boxSizing:    'border-box',
    fontFamily:   "'DM Sans', sans-serif",
  }

  const labelStyle = {
    fontSize:     '12px',
    color:        '#8C7880',
    fontWeight:   500,
    display:      'block',
    marginBottom: '8px',
  }

  const cardStyle = {
    background:   'white',
    borderRadius: '20px',
    padding:      '28px',
    border:       '0.5px solid rgba(196,114,122,0.15)',
    boxShadow:    '0 2px 16px rgba(0,0,0,0.04)',
    marginBottom: '16px',
  }

  return (
    <div style={{
      minHeight:  '100vh',
      background: '#FAF5F2',
      padding:    '32px 20px 80px',
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{ maxWidth: '520px', margin: '0 auto' }}>

        {/* HEADER */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{
            fontFamily: 'Georgia, serif',
            fontSize:   '28px',
            color:      '#2D1A1E',
            fontWeight: 400,
            margin:     '0 0 6px',
          }}>
            Your profile
          </h1>
          <p style={{ fontSize: '13px', color: '#B09BA8', margin: 0 }}>
            Manage your account and preferences.
          </p>
        </div>

        {/* ACCOUNT INFO */}
        <div style={cardStyle}>
          <p style={{
            fontSize:      '10px',
            color:         '#C4727A',
            fontWeight:    600,
            letterSpacing: '1.5px',
            textTransform: 'uppercase',
            margin:        '0 0 20px',
          }}>
            Account
          </p>

          <div style={{
            display:       'flex',
            alignItems:    'center',
            gap:           '16px',
            paddingBottom: '20px',
            borderBottom:  '0.5px solid rgba(196,114,122,0.1)',
            marginBottom:  '20px',
          }}>
            <div style={{
              width:          '52px',
              height:         '52px',
              borderRadius:   '50%',
              background:     'linear-gradient(135deg, #C4727A, #8B7BA8)',
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              color:          'white',
              fontSize:       '20px',
              fontWeight:     600,
              flexShrink:     0,
              fontFamily:     'Georgia, serif',
            }}>
              {savedName?.charAt(0)?.toUpperCase() || '🌸'}
            </div>
            <div>
              <p style={{ fontSize: '15px', fontWeight: 600, color: '#2D1A1E', margin: '0 0 3px' }}>
                {savedName || 'Beautiful'}
              </p>
              <p style={{ fontSize: '13px', color: '#B09BA8', margin: 0 }}>
                {user?.email || ''}
              </p>
              {user?.has_google && (
                <div style={{
                  display:        'inline-flex',
                  alignItems:     'center',
                  gap:            '5px',
                  marginTop:      '6px',
                  padding:        '3px 10px',
                  borderRadius:   '50px',
                  background:     '#F0F4FF',
                  border:         '0.5px solid rgba(66,133,244,0.3)',
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span style={{ fontSize: '11px', color: '#4285F4', fontWeight: 500 }}>
                    Google account
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* CHANGE NAME */}
          <div>
            <label style={labelStyle}>
              What should Bloom call you?
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your preferred name"
                style={{ ...inputStyle, flex: 1 }}
                onFocus={e => e.target.style.borderColor = '#C4727A'}
                onBlur={e => e.target.style.borderColor = 'rgba(196,114,122,0.3)'}
              />
              <button
                onClick={handleSaveName}
                disabled={nameLoading}
                style={{
                  padding:      '12px 20px',
                  borderRadius: '12px',
                  background:   '#2D1A1E',
                  color:        'white',
                  fontSize:     '13px',
                  fontWeight:   500,
                  border:       'none',
                  cursor:       'pointer',
                  flexShrink:   0,
                  whiteSpace:   'nowrap',
                }}>
                {nameLoading ? 'Saving...' : 'Save'}
              </button>
            </div>
            {nameSuccess && (
              <p style={{ fontSize: '12px', color: '#7B9E6B', margin: '8px 0 0' }}>
                ✓ {nameSuccess}
              </p>
            )}
            {nameError && (
              <p style={{ fontSize: '12px', color: '#C4727A', margin: '8px 0 0' }}>
                {nameError}
              </p>
            )}
          </div>
        </div>

        {/* CHANGE PASSWORD — only show if not Google only account */}
        {!user?.has_google && (
          <div style={cardStyle}>
            <p style={{
              fontSize:      '10px',
              color:         '#C4727A',
              fontWeight:    600,
              letterSpacing: '1.5px',
              textTransform: 'uppercase',
              margin:        '0 0 20px',
            }}>
              Change password
            </p>

            {/* CURRENT */}
            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Current password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showCurrent ? 'text' : 'password'}
                  value={passwords.current}
                  onChange={e => setPasswords({ ...passwords, current: e.target.value })}
                  placeholder="Your current password"
                  style={{ ...inputStyle, paddingRight: '44px' }}
                  onFocus={e => e.target.style.borderColor = '#C4727A'}
                  onBlur={e => e.target.style.borderColor = 'rgba(196,114,122,0.3)'}
                />
                <button type="button" onClick={() => setShowCurrent(!showCurrent)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#B09BA8' }}>
                  {showCurrent
                    ? <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>

            {/* NEW */}
            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>New password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showNew ? 'text' : 'password'}
                  value={passwords.new_pass}
                  onChange={e => setPasswords({ ...passwords, new_pass: e.target.value })}
                  placeholder="New password"
                  style={{ ...inputStyle, paddingRight: '44px' }}
                  onFocus={e => e.target.style.borderColor = '#C4727A'}
                  onBlur={e => e.target.style.borderColor = 'rgba(196,114,122,0.3)'}
                />
                <button type="button" onClick={() => setShowNew(!showNew)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#B09BA8' }}>
                  {showNew
                    ? <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>

            {/* CONFIRM */}
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Confirm new password</label>
              <input
                type="password"
                value={passwords.confirm}
                onChange={e => setPasswords({ ...passwords, confirm: e.target.value })}
                placeholder="Repeat new password"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#C4727A'}
                onBlur={e => e.target.style.borderColor = 'rgba(196,114,122,0.3)'}
              />
            </div>

            {passSuccess && (
              <p style={{ fontSize: '12px', color: '#7B9E6B', margin: '0 0 12px' }}>✓ {passSuccess}</p>
            )}
            {passError && (
              <p style={{ fontSize: '12px', color: '#C4727A', margin: '0 0 12px' }}>{passError}</p>
            )}

            <button
              onClick={handleChangePassword}
              disabled={passLoading}
              style={{
                width:        '100%',
                padding:      '13px',
                borderRadius: '50px',
                background:   passLoading ? '#D4C5CC' : '#2D1A1E',
                color:        'white',
                fontSize:     '14px',
                fontWeight:   500,
                border:       'none',
                cursor:       passLoading ? 'not-allowed' : 'pointer',
              }}>
              {passLoading ? 'Updating...' : 'Update password'}
            </button>
          </div>
        )}

        {/* LOGOUT */}
        <div style={cardStyle}>
          <p style={{
            fontSize:      '10px',
            color:         '#C4727A',
            fontWeight:    600,
            letterSpacing: '1.5px',
            textTransform: 'uppercase',
            margin:        '0 0 16px',
          }}>
            Account actions
          </p>

          {!showLogoutConfirm ? (
            <button
              onClick={() => setShowLogoutConfirm(true)}
              style={{
                width:        '100%',
                padding:      '13px',
                borderRadius: '50px',
                background:   'transparent',
                color:        '#C4727A',
                fontSize:     '14px',
                fontWeight:   500,
                border:       '1px solid rgba(196,114,122,0.4)',
                cursor:       'pointer',
                transition:   'all 0.2s',
              }}>
              Sign out
            </button>
          ) : (
            <div>
              <p style={{
                fontSize:   '13px',
                color:      '#2D1A1E',
                margin:     '0 0 14px',
                textAlign:  'center',
              }}>
                Are you sure you want to sign out?
              </p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  style={{
                    flex:         1,
                    padding:      '12px',
                    borderRadius: '50px',
                    background:   'transparent',
                    color:        '#B09BA8',
                    fontSize:     '13px',
                    fontWeight:   500,
                    border:       '0.5px solid rgba(196,114,122,0.3)',
                    cursor:       'pointer',
                  }}>
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  style={{
                    flex:         1,
                    padding:      '12px',
                    borderRadius: '50px',
                    background:   '#C4727A',
                    color:        'white',
                    fontSize:     '13px',
                    fontWeight:   500,
                    border:       'none',
                    cursor:       'pointer',
                  }}>
                  Yes, sign out
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}