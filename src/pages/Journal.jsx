
import { useState, useEffect, useRef } from 'react'
import { getFromStorage, saveToStorage } from '../utils/storage'

const PHASE_CONFIG = {
  menstrual: {
    color:       '#C4727A',
    bg:          '#FAF5F2',
    cardBg:      '#F5EEF0',
    name:        'Menstrual Phase',
    description: 'A time of rest, release and inward turning.',
    prompt:      'What does your body need most from you today?',
    greeting:    'Be gentle with yourself today.',
  },
  follicular: {
    color:       '#7B9E6B',
    bg:          '#F5FAF5',
    cardBg:      '#EBF3EB',
    name:        'Follicular Phase',
    description: 'A time of new energy, ideas and becoming.',
    prompt:      'How is your mind and body feeling today?',
    greeting:    'Your energy is building.',
  },
  ovulation: {
    color:       '#C49A6C',
    bg:          '#FAF7F2',
    cardBg:      '#F5EFE6',
    name:        'Ovulation Phase',
    description: 'A time of confidence, connection and peak energy.',
    prompt:      'Where do you feel most alive and powerful today?',
    greeting:    'You are in full bloom.',
  },
  luteal: {
    color:       '#8B7BA8',
    bg:          '#F7F5FA',
    cardBg:      '#EDE8F5',
    name:        'Luteal Phase',
    description: 'A time of slowing down and turning inward.',
    prompt:      'What feels heavy today and how can you hold yourself gently?',
    greeting:    'You are allowed to slow down.',
  },
}

const getPhaseFromStorage = () => {
  const savedDate     = getFromStorage('bloomcycle_period_start')
  const savedDuration = parseInt(getFromStorage('bloomcycle_period_duration') || 4)
  const savedLength   = parseInt(getFromStorage('bloomcycle_cycle_length') || 28)
  if (!savedDate) return 'follicular'
  const start = new Date(savedDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  start.setHours(0, 0, 0, 0)
  const diffDays     = Math.floor((today - start) / (1000 * 60 * 60 * 24))
  const day          = (diffDays % savedLength) + 1
  const ovulationDay = Math.round(savedLength / 2)
  if (day <= savedDuration)    return 'menstrual'
  if (day < ovulationDay - 1)  return 'follicular'
  if (day <= ovulationDay + 1) return 'ovulation'
  return 'luteal'
}

const getCycleDay = () => {
  const savedDate   = getFromStorage('bloomcycle_period_start')
  const savedLength = parseInt(getFromStorage('bloomcycle_cycle_length') || 28)
  if (!savedDate) return null
  const start = new Date(savedDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  start.setHours(0, 0, 0, 0)
  const diffDays = Math.floor((today - start) / (1000 * 60 * 60 * 24))
  return (diffDays % savedLength) + 1
}

const getGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

const getTimeLabel = () => {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}

const getTodayKey = () => new Date().toISOString().split('T')[0]

const FONT_SIZES = {
  S: { size: '14px', lineHeight: '28px', label: 'S' },
  M: { size: '16px', lineHeight: '32px', label: 'M' },
  L: { size: '20px', lineHeight: '40px', label: 'L' },
}

export default function Journal() {
  const [phase, setPhase]             = useState('follicular')
  const [cycleDay, setCycleDay]       = useState(null)
  const [cycleLength, setCycleLength] = useState(28)
  const [note, setNote]               = useState('')
  const [fontKey, setFontKey]         = useState('M')
  const [wordCount, setWordCount]     = useState(0)
  const [saved, setSaved]             = useState(false)
  const [saving, setSaving]           = useState(false)
  const [lastSaved, setLastSaved]     = useState(null)
  const [showPhaseDetail, setShowPhaseDetail] = useState(false)
  const textareaRef = useRef(null)
  const linesRef    = useRef(null)
  const name        = getFromStorage('bloomcycle_name') || 'Beautiful'

  const countWords = (text) =>
    text.trim() === '' ? 0 : text.trim().split(/\s+/).length

  useEffect(() => {
    const p  = getPhaseFromStorage()
    const d  = getCycleDay()
    const cl = parseInt(getFromStorage('bloomcycle_cycle_length') || 28)
    setPhase(p)
    setCycleDay(d)
    setCycleLength(cl)

    const todayKey   = getTodayKey()
    const allEntries = getFromStorage('bloomcycle_journal_entries') || {}
    const todayEntry = allEntries[todayKey]
    if (todayEntry) {
      setNote(todayEntry.note || '')
      setFontKey(todayEntry.font_size || 'M')
      setLastSaved(todayEntry.updated_at)
      setWordCount(countWords(todayEntry.note || ''))
    }
  }, [])

  useEffect(() => {
    drawLines()
  }, [fontKey, note])

  const config = PHASE_CONFIG[phase]

  const handleNoteChange = (e) => {
    const val = e.target.value
    setNote(val)
    setWordCount(countWords(val))
    setSaved(false)
    autoResize()
  }

  const autoResize = () => {
    if (!textareaRef.current) return
    textareaRef.current.style.height = 'auto'
    textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px'
    drawLines()
  }

  const drawLines = () => {
    if (!linesRef.current || !textareaRef.current) return
    const lh = parseInt(FONT_SIZES[fontKey].lineHeight)
    const h  = Math.max(textareaRef.current.scrollHeight, 320) + 80
    let html = ''
    for (let i = lh; i < h; i += lh) {
      html += `<div style="position:absolute;left:0;right:0;top:${i}px;height:0.5px;background:${config.color}18;"></div>`
    }
    linesRef.current.innerHTML = html
  }

  const saveEntry = async () => {
    if (!note.trim()) return
    setSaving(true)

    const todayKey   = getTodayKey()
    const now        = new Date().toISOString()
    const allEntries = getFromStorage('bloomcycle_journal_entries') || {}

    allEntries[todayKey] = {
      date:       todayKey,
      note:       note,
      font_size:  fontKey,
      phase:      phase,
      cycle_day:  cycleDay,
      updated_at: now,
    }

    saveToStorage('bloomcycle_journal_entries', allEntries)
    setLastSaved(now)
    setSaved(true)
    setSaving(false)
  }

  const cycleFont = () => {
    const keys = Object.keys(FONT_SIZES)
    const idx  = keys.indexOf(fontKey)
    setFontKey(keys[(idx + 1) % keys.length])
  }

  const formatSaved = (iso) => {
    if (!iso) return null
    const d = new Date(iso)
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  }

  return (
    <>
      <div className="min-h-screen" style={{ background: config.bg, fontFamily: "'DM Sans', sans-serif" }}>

        {/* ── TOP BAR ── */}
        <div
          className="flex items-center justify-between px-5 pt-5 pb-3"
          style={{ position: 'sticky', top: 0, background: config.bg, zIndex: 20 }}>
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              style={{ background: 'rgba(255,255,255,0.7)', border: `0.5px solid ${config.color}25` }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke={config.color} strokeWidth="2" strokeLinecap="round">
                <path d="M19 12H5M12 5l-7 7 7 7"/>
              </svg>
            </div>
            <div>
              <p style={{ fontSize: '11px', color: config.color, fontWeight: 500,
                letterSpacing: '1.5px', textTransform: 'uppercase', margin: 0 }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </div>
          </div>

          <button
            onClick={saveEntry}
            disabled={!note.trim() || saving}
            style={{
              background:    note.trim() ? '#2D1A1E' : 'rgba(0,0,0,0.08)',
              color:         note.trim() ? 'white' : '#B09BA8',
              border:        'none',
              borderRadius:  '50px',
              padding:       '8px 22px',
              fontSize:      '13px',
              fontWeight:    500,
              cursor:        note.trim() ? 'pointer' : 'not-allowed',
              transition:    'all 0.2s',
              letterSpacing: '0.3px',
            }}>
            {saving ? 'Saving...' : saved ? 'Saved ✓' : 'Save'}
          </button>
        </div>

        {/* ── GREETING ── */}
        <div className="px-5 pt-3 pb-4" style={{ position: 'relative', overflow: 'hidden' }}>

          {/* Watercolor botanical — top right */}
          <div style={{
            position:      'absolute',
            right:         '-10px',
            top:           '-10px',
            width:         '140px',
            opacity:       0.18,
            pointerEvents: 'none',
          }}>
            <svg viewBox="0 0 140 160" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%' }}>
              <ellipse cx="70" cy="60" rx="50" ry="50" fill={config.color} opacity="0.4"/>
              <path d="M70 10 C55 25 45 50 52 75 C58 98 70 115 70 130"
                stroke={config.color} strokeWidth="1.5" fill="none"/>
              <path d="M70 10 C85 25 95 50 88 75 C82 98 70 115 70 130"
                stroke={config.color} strokeWidth="1.5" fill="none"/>
              <path d="M52 40 C59 32 65 27 70 25" stroke={config.color} strokeWidth="1" fill="none" opacity="0.6"/>
              <path d="M88 40 C81 32 75 27 70 25" stroke={config.color} strokeWidth="1" fill="none" opacity="0.6"/>
              <path d="M48 62 C57 52 65 47 70 45" stroke={config.color} strokeWidth="1" fill="none" opacity="0.5"/>
              <path d="M92 62 C83 52 75 47 70 45" stroke={config.color} strokeWidth="1" fill="none" opacity="0.5"/>
              <circle cx="55" cy="20" r="3" fill={config.color} opacity="0.5"/>
              <circle cx="85" cy="14" r="2" fill={config.color} opacity="0.4"/>
              <circle cx="45" cy="38" r="1.5" fill={config.color} opacity="0.3"/>
              <circle cx="100" cy="30" r="2" fill={config.color} opacity="0.35"/>
            </svg>
          </div>

          <p style={{ fontSize: '13px', color: '#B09BA8', margin: '0 0 6px', fontWeight: 400 }}>
            {config.greeting}
          </p>
          <h1 style={{
            fontFamily: 'Georgia, serif',
            fontSize:   '30px',
            color:      '#2D1A1E',
            margin:     '0 0 2px',
            fontWeight: 400,
            lineHeight: 1.2,
          }}>
            {getGreeting()},
          </h1>
          <h1 style={{
            fontFamily: 'Georgia, serif',
            fontSize:   '32px',
            color:      config.color,
            margin:     '0 0 12px',
            fontWeight: 400,
            lineHeight: 1.2,
            fontStyle:  'italic',
          }}>
            {name}
          </h1>
          <p style={{
            fontSize:      '10px',
            color:         '#B09BA8',
            letterSpacing: '2px',
            textTransform: 'uppercase',
            margin:        0,
          }}>
            Let's check in with you.
          </p>
        </div>

        {/* ── PHASE CARD ── */}
        <div className="px-5 mb-5">
          <div
            onClick={() => setShowPhaseDetail(!showPhaseDetail)}
            className="flex items-center gap-0 rounded-2xl overflow-hidden cursor-pointer"
            style={{
              border:    `0.5px solid ${config.color}25`,
              boxShadow: '0 1px 8px rgba(0,0,0,0.04)',
            }}>

            {/* Left panel — botanical illustration */}
            <div
              className="flex items-center justify-center"
              style={{
                width:      '110px',
                minHeight:  '90px',
                background: config.cardBg,
                flexShrink: 0,
                padding:    '16px',
              }}>
              <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" style={{ width: '64px', height: '64px' }}>
                <circle cx="40" cy="40" r="30" fill="none"
                  stroke={config.color} strokeWidth="0.6" strokeDasharray="2.5 2.5" opacity="0.5"/>
                {/* Cycle dot position */}
                {cycleDay && (
                  <circle
                    cx={40 + 30 * Math.cos((cycleDay / cycleLength) * 2 * Math.PI - Math.PI / 2)}
                    cy={40 + 30 * Math.sin((cycleDay / cycleLength) * 2 * Math.PI - Math.PI / 2)}
                    r="4.5"
                    fill={config.color}
                    opacity="0.85"
                  />
                )}
                {/* Botanical stem */}
                <path d="M40 65 C40 65 28 55 25 42 C22 30 32 18 40 14"
                  stroke={config.color} strokeWidth="1.2" fill="none" opacity="0.6"/>
                <path d="M40 65 C40 65 52 55 55 42 C58 30 48 18 40 14"
                  stroke={config.color} strokeWidth="1.2" fill="none" opacity="0.6"/>
                <path d="M30 34 C34 28 38 25 40 23" stroke={config.color} strokeWidth="0.8" fill="none" opacity="0.5"/>
                <path d="M50 34 C46 28 42 25 40 23" stroke={config.color} strokeWidth="0.8" fill="none" opacity="0.5"/>
                <path d="M27 47 C33 40 38 37 40 36" stroke={config.color} strokeWidth="0.8" fill="none" opacity="0.4"/>
                <path d="M53 47 C47 40 42 37 40 36" stroke={config.color} strokeWidth="0.8" fill="none" opacity="0.4"/>
              </svg>
            </div>

            {/* Right panel — phase info */}
            <div
              className="flex-1"
              style={{
                background: 'white',
                padding:    '14px 16px',
              }}>
              <p style={{
                fontSize:      '9px',
                color:         config.color,
                fontWeight:    600,
                letterSpacing: '2px',
                textTransform: 'uppercase',
                margin:        '0 0 5px',
              }}>
                Your current phase
              </p>
              <p style={{
                fontFamily: 'Georgia, serif',
                fontSize:   '17px',
                color:      '#2D1A1E',
                fontWeight: 400,
                margin:     '0 0 3px',
              }}>
                {config.name}
              </p>
              <p style={{ fontSize: '12px', color: config.color, fontWeight: 500, margin: '0 0 6px' }}>
                Day {cycleDay || '—'} of {cycleLength}
              </p>
              <p style={{ fontSize: '12px', color: '#8C7880', margin: 0, lineHeight: 1.5 }}>
                {config.description}
              </p>
            </div>

            <div style={{ padding: '0 14px', color: config.color, opacity: 0.5 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke={config.color} strokeWidth="2" strokeLinecap="round">
                <path d={showPhaseDetail ? 'M18 15l-6-6-6 6' : 'M6 9l6 6 6-6'}/>
              </svg>
            </div>
          </div>

          {/* Phase detail drawer */}
          {showPhaseDetail && (
            <div
              className="rounded-b-2xl px-5 py-4"
              style={{
                background: 'white',
                border:     `0.5px solid ${config.color}20`,
                borderTop:  'none',
                marginTop:  '-2px',
              }}>
              <p style={{ fontSize: '12px', color: '#8C7880', lineHeight: 1.7, margin: 0 }}>
                {phase === 'menstrual' && 'Estrogen and progesterone are at their lowest. Your body is doing important work. Rest is productive. Be as soft with yourself as you would with someone you love deeply.'}
                {phase === 'follicular' && 'Estrogen is rising. Your brain fog is lifting. This is your window for starting new things, making plans, learning and creating. Your mind is sharp and ready.'}
                {phase === 'ovulation' && 'Estrogen peaks and testosterone surges. You are at your most magnetic, articulate and energetic. Use this window for your most important conversations and creative work.'}
                {phase === 'luteal' && 'Progesterone rises then both hormones drop. If you have PMDD this is when symptoms intensify. Your body needs more — more rest, more nourishment, more compassion. You are not broken. You are cycling.'}
              </p>
            </div>
          )}
        </div>

        {/* ── JOURNAL CARD ── */}
        <div className="px-5 mb-5">
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              background: 'white',
              border:     `0.5px solid ${config.color}20`,
              boxShadow:  '0 2px 16px rgba(0,0,0,0.04)',
              position:   'relative',
            }}>

            {/* Card header */}
            <div
              className="flex items-center justify-between"
              style={{
                padding:      '14px 18px 12px',
                borderBottom: `0.5px solid ${config.color}12`,
              }}>
              <div className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke={config.color} strokeWidth="2" strokeLinecap="round">
                  {getTimeLabel() === 'morning'
                    ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></>
                    : getTimeLabel() === 'afternoon'
                    ? <><path d="M17 12h5M2 12h5M12 2v5M12 17v5"/><circle cx="12" cy="12" r="4"/></>
                    : <><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></>
                  }
                </svg>
                <span style={{
                  fontSize:      '10px',
                  color:         config.color,
                  fontWeight:    600,
                  letterSpacing: '2px',
                  textTransform: 'uppercase',
                }}>
                  {getTimeLabel()} reflection
                </span>
              </div>
              <span style={{
                fontFamily: 'Georgia, serif',
                fontSize:   '12px',
                color:      '#C4B8BC',
                fontStyle:  'italic',
              }}>
                {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' })}
              </span>
            </div>

            {/* Prompt */}
            <div style={{ padding: '18px 18px 8px' }}>
              <h2 style={{
                fontFamily: 'Georgia, serif',
                fontSize:   '21px',
                color:      '#2D1A1E',
                fontWeight: 400,
                lineHeight: 1.35,
                margin:     '0 0 10px',
              }}>
                {config.prompt}
              </h2>
              <p style={{
                fontSize:      '10px',
                color:         '#B09BA8',
                letterSpacing: '1.5px',
                textTransform: 'uppercase',
                margin:        '0 0 18px',
                lineHeight:    1.6,
              }}>
                Write whatever is on your heart.<br/>
                There are no right or wrong answers.
              </p>
            </div>

            {/* Writing area */}
            <div style={{ padding: '0 18px', position: 'relative' }}>
              <div ref={linesRef} style={{ position: 'absolute', left: '18px', right: '18px', top: 0, pointerEvents: 'none', zIndex: 1 }}/>
              <textarea
                ref={textareaRef}
                value={note}
                onChange={handleNoteChange}
                placeholder="Start writing..."
                style={{
                  width:      '100%',
                  minHeight:  '260px',
                  border:     'none',
                  background: 'transparent',
                  fontFamily: 'Georgia, serif',
                  fontSize:   FONT_SIZES[fontKey].size,
                  color:      '#2D1A1E',
                  lineHeight: FONT_SIZES[fontKey].lineHeight,
                  resize:     'none',
                  outline:    'none',
                  padding:    '4px 0 80px',
                  boxSizing:  'border-box',
                  position:   'relative',
                  zIndex:     2,
                  caretColor: config.color,
                }}
                onFocus={autoResize}
              />

              {/* Botanical leaf — bottom right inside card */}
              <div style={{
                position:      'absolute',
                bottom:        '60px',
                right:         0,
                width:         '90px',
                pointerEvents: 'none',
                opacity:       0.1,
                zIndex:        1,
              }}>
                <svg viewBox="0 0 90 130" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%' }}>
                  <path d="M45 120 C45 120 18 95 16 65 C14 36 32 12 45 8 C58 12 76 36 74 65 C72 95 45 120 45 120Z"
                    fill={config.color}/>
                  <path d="M45 120 L45 8" stroke="white" strokeWidth="1.2" fill="none" opacity="0.4"/>
                  <path d="M45 40 C36 47 28 56 24 67" stroke="white" strokeWidth="0.8" fill="none" opacity="0.3"/>
                  <path d="M45 62 C36 68 30 77 27 87" stroke="white" strokeWidth="0.8" fill="none" opacity="0.3"/>
                  <path d="M45 40 C54 47 62 56 66 67" stroke="white" strokeWidth="0.8" fill="none" opacity="0.3"/>
                  <path d="M45 62 C54 68 60 77 63 87" stroke="white" strokeWidth="0.8" fill="none" opacity="0.3"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* ── MEDITATION LINK ── */}
        <div className="px-5 mb-5">
          <a
            href="https://youtu.be/p8fCtf1B268?si=_8e05r5B-N07kh51"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display:        'flex',
              alignItems:     'center',
              gap:            '14px',
              background:     'white',
              borderRadius:   '16px',
              padding:        '14px 18px',
              border:         `0.5px solid ${config.color}20`,
              textDecoration: 'none',
              boxShadow:      '0 1px 8px rgba(0,0,0,0.03)',
            }}
          >
            <div style={{
              width:          '36px',
              height:         '36px',
              borderRadius:   '50%',
              background:     config.cardBg,
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              flexShrink:     0,
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill={config.color}>
                <path d="M5 3l14 9-14 9V3z"/>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '13px', fontWeight: 500, color: '#2D1A1E', margin: '0 0 2px' }}>
                Guided meditations
              </p>
              <p style={{ fontSize: '11px', color: '#B09BA8', margin: 0 }}>
                Phase-aware playlist · Opens YouTube
              </p>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke={config.color} strokeWidth="2" strokeLinecap="round" opacity="0.5">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
              <polyline points="15 3 21 3 21 9"/>
              <line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
          </a>
        </div>

        <div style={{ height: '100px' }}/>

        {/* ── BOTTOM BAR ── */}
        <div style={{
          position:   'fixed',
          bottom:     0,
          left:       '50%',
          transform:  'translateX(-50%)',
          width:      '100%',
          maxWidth:   '768px',
          background: config.bg,
          borderTop:  `0.5px solid ${config.color}15`,
          padding:    '12px 20px 24px',
          boxSizing:  'border-box',
          zIndex:     20,
        }}>
          <div className="flex items-center justify-between">

            {/* Font size */}
            <div className="flex items-center gap-3">
              <span style={{
                fontFamily: 'Georgia, serif',
                fontSize:   '18px',
                color:      '#2D1A1E',
                fontWeight: 400,
                cursor:     'pointer',
              }}
                onClick={cycleFont}>
                Aa
              </span>
              <div className="flex gap-1.5">
                {Object.keys(FONT_SIZES).map(key => (
                  <button
                    key={key}
                    onClick={() => setFontKey(key)}
                    style={{
                      width:          '24px',
                      height:         '24px',
                      borderRadius:   '50%',
                      border:         fontKey === key ? `1.5px solid ${config.color}` : `0.5px solid ${config.color}35`,
                      background:     fontKey === key ? config.cardBg : 'transparent',
                      display:        'flex',
                      alignItems:     'center',
                      justifyContent: 'center',
                      cursor:         'pointer',
                      transition:     'all 0.15s',
                    }}>
                    <span style={{
                      fontSize:   '9px',
                      color:      fontKey === key ? config.color : '#B09BA8',
                      fontWeight: fontKey === key ? 600 : 400,
                    }}>
                      {key}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Word count + saved time */}
            <div className="text-center">
              <p style={{
                fontFamily: 'Georgia, serif',
                fontSize:   '12px',
                color:      '#C4B8BC',
                fontStyle:  'italic',
                margin:     0,
              }}>
                {wordCount > 0 ? `${wordCount} word${wordCount === 1 ? '' : 's'}` : ''}
              </p>
              {lastSaved && (
                <p style={{ fontSize: '10px', color: '#D4C5CC', margin: '2px 0 0' }}>
                  Saved {formatSaved(lastSaved)}
                </p>
              )}
            </div>

            {/* Save button */}
            <button
              onClick={saveEntry}
              disabled={!note.trim() || saving}
              style={{
                background:    note.trim() ? '#2D1A1E' : 'rgba(0,0,0,0.06)',
                color:         note.trim() ? 'white' : '#B09BA8',
                border:        'none',
                borderRadius:  '50px',
                padding:       '9px 24px',
                fontSize:      '13px',
                fontWeight:    500,
                cursor:        note.trim() ? 'pointer' : 'not-allowed',
                letterSpacing: '0.3px',
                transition:    'all 0.2s',
              }}>
              {saving ? 'Saving...' : saved ? 'Saved ✓' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

