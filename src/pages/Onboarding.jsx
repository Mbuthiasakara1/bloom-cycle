import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { saveToStorage } from '../utils/storage'
import { cycleAPI } from '../api/client'

export default function Onboarding() {
  const { user } = useAuth()
  const navigate  = useNavigate()
  const [step, setStep]     = useState(1)
  const [form, setForm]     = useState({
    name:            '',
    period_start:    '',
    cycle_length:    28,
    period_duration: 5,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const handleFinish = async () => {
    if (!form.period_start) {
      setError('Please enter your last period start date')
      return
    }
    setLoading(true)
    setError('')
    try {
      // Save name
      const displayName = form.name.trim() || user?.name || 'Beautiful'
      saveToStorage('bloomcycle_name', displayName)
      localStorage.setItem('bloomcycle_name', displayName)

      // Save cycle data to localStorage for existing pages
      saveToStorage('bloomcycle_period_start', form.period_start)
      saveToStorage('bloomcycle_period_duration', form.period_duration)
      saveToStorage('bloomcycle_cycle_length', form.cycle_length)

      // Save to backend
      await cycleAPI.setup(
        form.period_start,
        form.cycle_length,
        form.period_duration,
      )

      navigate('/')
    } catch (err) {
      // Even if API fails save locally and continue
      navigate('/')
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
      <div style={{ width: '100%', maxWidth: '420px' }}>

        {/* LOGO */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width:          '52px',
            height:         '52px',
            borderRadius:   '50%',
            background:     'linear-gradient(135deg, #C4727A, #8B7BA8)',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            margin:         '0 auto 14px',
            fontSize:       '22px',
          }}>
            🌸
          </div>
          <h1 style={{
            fontFamily: 'Georgia, serif',
            fontSize:   '24px',
            color:      '#2D1A1E',
            fontWeight: 400,
            margin:     '0 0 6px',
          }}>
            Let's set up your cycle
          </h1>
          <p style={{ fontSize: '13px', color: '#B09BA8', margin: 0 }}>
            This helps BloomCycle personalise everything for you.
          </p>
        </div>

        {/* PROGRESS DOTS */}
        <div style={{
          display:        'flex',
          justifyContent: 'center',
          gap:            '8px',
          marginBottom:   '28px',
        }}>
          {[1, 2].map(s => (
            <div key={s} style={{
              width:        s === step ? '24px' : '8px',
              height:       '8px',
              borderRadius: '50px',
              background:   s <= step ? '#C4727A' : 'rgba(196,114,122,0.2)',
              transition:   'all 0.3s',
            }}/>
          ))}
        </div>

        {/* CARD */}
        <div style={{
          background:   'white',
          borderRadius: '20px',
          padding:      '32px',
          border:       '0.5px solid rgba(196,114,122,0.2)',
          boxShadow:    '0 4px 24px rgba(0,0,0,0.05)',
        }}>

          {step === 1 && (
            <>
              <p style={{
                fontSize:   '11px',
                color:      '#C4727A',
                fontWeight: 600,
                letterSpacing: '1.5px',
                textTransform: 'uppercase',
                margin:     '0 0 20px',
              }}>
                Step 1 — Your name
              </p>

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  fontSize:     '12px',
                  color:        '#8C7880',
                  fontWeight:   500,
                  display:      'block',
                  marginBottom: '8px',
                }}>
                  What should Bloom call you?
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="What should Bloom call you?"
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
                <p style={{ fontSize: '11px', color: '#B09BA8', margin: '8px 0 0' }}>
                  Leave blank to use {user?.name || 'your account name'}.
                </p>
              </div>

              <button
                onClick={() => setStep(2)}
                style={{
                  width:         '100%',
                  padding:       '13px',
                  borderRadius:  '50px',
                  background:    '#2D1A1E',
                  color:         'white',
                  fontSize:      '14px',
                  fontWeight:    500,
                  border:        'none',
                  cursor:        'pointer',
                  letterSpacing: '0.3px',
                }}>
                Continue →
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <p style={{
                fontSize:      '11px',
                color:         '#C4727A',
                fontWeight:    600,
                letterSpacing: '1.5px',
                textTransform: 'uppercase',
                margin:        '0 0 20px',
              }}>
                Step 2 — Your cycle
              </p>

              {/* PERIOD START */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  fontSize:     '12px',
                  color:        '#8C7880',
                  fontWeight:   500,
                  display:      'block',
                  marginBottom: '8px',
                }}>
                  When did your last period start?
                </label>
                <input
                  type="date"
                  value={form.period_start}
                  onChange={e => setForm({ ...form, period_start: e.target.value })}
                  max={new Date().toISOString().split('T')[0]}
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

              {/* CYCLE LENGTH */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  fontSize:     '12px',
                  color:        '#8C7880',
                  fontWeight:   500,
                  display:      'block',
                  marginBottom: '8px',
                }}>
                  How long is your cycle? <span style={{ color: '#C4727A', fontWeight: 600 }}>
                    {form.cycle_length} days
                  </span>
                </label>
                <input
                  type="range"
                  min={21}
                  max={60}
                  value={form.cycle_length}
                  onChange={e => setForm({ ...form, cycle_length: parseInt(e.target.value) })}
                  style={{ width: '100%', accentColor: '#C4727A' }}
                />
                <div style={{
                  display:        'flex',
                  justifyContent: 'space-between',
                  fontSize:       '11px',
                  color:          '#B09BA8',
                  marginTop:      '4px',
                }}>
                  <span>21 days</span>
                  <span>60 days</span>
                </div>
              </div>

              {/* PERIOD DURATION */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  fontSize:     '12px',
                  color:        '#8C7880',
                  fontWeight:   500,
                  display:      'block',
                  marginBottom: '8px',
                }}>
                  How many days does your period last? <span style={{ color: '#C4727A', fontWeight: 600 }}>
                    {form.period_duration} days
                  </span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={form.period_duration}
                  onChange={e => setForm({ ...form, period_duration: parseInt(e.target.value) })}
                  style={{ width: '100%', accentColor: '#C4727A' }}
                />
                <div style={{
                  display:        'flex',
                  justifyContent: 'space-between',
                  fontSize:       '11px',
                  color:          '#B09BA8',
                  marginTop:      '4px',
                }}>
                  <span>1 day</span>
                  <span>10 days</span>
                </div>
              </div>

              {error && (
                <div style={{
                  background:   '#FFF0F3',
                  borderRadius: '10px',
                  padding:      '10px 14px',
                  marginBottom: '16px',
                }}>
                  <p style={{ fontSize: '13px', color: '#C4727A', margin: 0 }}>
                    {error}
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setStep(1)}
                  style={{
                    flex:          1,
                    padding:       '13px',
                    borderRadius:  '50px',
                    background:    'transparent',
                    color:         '#B09BA8',
                    fontSize:      '14px',
                    fontWeight:    500,
                    border:        '0.5px solid rgba(196,114,122,0.3)',
                    cursor:        'pointer',
                  }}>
                  ← Back
                </button>
                <button
                  onClick={handleFinish}
                  disabled={loading}
                  style={{
                    flex:          2,
                    padding:       '13px',
                    borderRadius:  '50px',
                    background:    loading ? '#D4C5CC' : '#2D1A1E',
                    color:         'white',
                    fontSize:      '14px',
                    fontWeight:    500,
                    border:        'none',
                    cursor:        loading ? 'not-allowed' : 'pointer',
                    letterSpacing: '0.3px',
                  }}>
                  {loading ? 'Setting up...' : 'Start my journey 🌸'}
                </button>
              </div>
            </>
          )}
        </div>

        <p style={{
          textAlign:  'center',
          marginTop:  '16px',
          fontSize:   '11px',
          color:      '#B09BA8',
          lineHeight: 1.6,
        }}>
          You can update your cycle details anytime in the Cycle Tracker.
        </p>

      </div>
    </div>
  )
}