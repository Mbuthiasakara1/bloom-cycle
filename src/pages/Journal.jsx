

import { useState, useEffect, useRef } from 'react'
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Moon,
  Sun,
  Sunrise,
  Save,
  Play,
  Sparkles,
  Calendar as CalendarIcon,
  X,
} from 'lucide-react'
import { getFromStorage } from '../utils/storage'
import { cycleAPI, journalAPI } from '../api/client'

const PHASE_CONFIG = {
  menstrual: {
    color: '#A95F68',   
    bg: '#F7F1EF',       
    cardBg: '#EEE1E2',
    soft: '#E8D4D6',
    name: 'Menstrual Phase',
    shortName: 'Menstrual',
    description: 'A time of rest, release and inward turning.',
    prompt: 'What does your body need most from you today?',
    greeting: 'Be gentle with yourself today.',
    number: '01',
  },

  follicular: {
    color: '#A95F68',   
    bg: '#F7F1EF',       
    cardBg: '#E4EBDD',
    soft: '#D5E0CD',
    name: 'Follicular Phase',
    shortName: 'Follicular',
    description: 'A time of new energy, ideas and becoming.',
    prompt: 'How is your mind and body feeling today?',
    greeting: 'Your energy is building.',
    number: '02',
  },

  ovulation: {
    color: '#A77B4C',   
    bg: '#F7F3EC', 
    cardBg: '#EDE2D1',
    soft: '#E4D4BB',
    name: 'Ovulation Phase',
    shortName: 'Ovulation',
    description: 'A time of confidence, connection and peak energy.',
    prompt: 'Where do you feel most alive and powerful today?',
    greeting: 'You are in full bloom.',
    number: '03',
  },

  luteal: {
    color: '#75658F',  
    bg: '#F3F1F6',
    cardBg: '#E5DFED',
    soft: '#D7CEE2',
    name: 'Luteal Phase',
    shortName: 'Luteal',
    description: 'A time of slowing down and turning inward.',
    prompt: 'What feels heavy today and how can you hold yourself gently?',
    greeting: 'You are allowed to slow down.',
    number: '04',
  },
}

const FONT_SIZES = {
  S: { size: '15px', lineHeight: '30px' },
  M: { size: '17px', lineHeight: '34px' },
  L: { size: '21px', lineHeight: '42px' },
}

const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

const getTimeLabel = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}

const getTodayKey = () => new Date().toISOString().split('T')[0]

// ------------------------------------------------------------------
// CALENDAR HELPERS
// Builds a Sun-Sat grid of Date objects (or null for empty leading /
// trailing cells) for a given month.
// ------------------------------------------------------------------
const buildMonthGrid = (year, month) => {
  const firstOfMonth = new Date(year, month, 1)
  const startWeekday = firstOfMonth.getDay() // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells = []
  for (let i = 0; i < startWeekday; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))
  while (cells.length % 7 !== 0) cells.push(null)

  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

const toDateKey = (date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function Journal() {
  const [phase, setPhase] = useState('follicular')
  const [cycleDay, setCycleDay] = useState(null)
  const [cycleLength, setCycleLength] = useState(28)

  const [note, setNote] = useState('')
  const [fontKey, setFontKey] = useState('M')
  const [wordCount, setWordCount] = useState(0)

  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState(null)

  const [showPhaseDetail, setShowPhaseDetail] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ── calendar / history state ──────────────────────────────────
  const [showCalendar, setShowCalendar] = useState(false)
  const [calendarMonth, setCalendarMonth] = useState(new Date())
  const [entryDates, setEntryDates] = useState({}) // { "2026-09-01": {note, phase, cycle_day, ...} }
  const [viewingEntry, setViewingEntry] = useState(null) // set when browsing a past day

  const textareaRef = useRef(null)
  const name = getFromStorage('bloomcycle_name') || 'Beautiful'
  const config = PHASE_CONFIG[phase]

  const countWords = (text) =>
    text.trim() === '' ? 0 : text.trim().split(/\s+/).length

  // ------------------------------------------------------------------
  // LOAD ON PAGE OPEN
  //   1. Current phase, from Flask (replaces localStorage phase math)
  //   2. Today's entry, from Flask
  //   3. A batch of recent entries, to know which calendar days get a dot
  // ------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError('')

      try {
        const cycleData = await cycleAPI.getCurrent()
        const pi = cycleData.phase_info
        if (!cancelled && pi) {
          setPhase(pi.phase)
          setCycleDay(pi.cycle_day)
          setCycleLength(pi.cycle_length)
        }
      } catch (err) {
        // No cycle set up yet — keep the follicular/28 default
      }

      try {
        const journalData = await journalAPI.getToday()
        if (!cancelled && journalData.entry) {
          setNote(journalData.entry.note || '')
          const savedSize = journalData.entry.font_size
          setFontKey(FONT_SIZES[savedSize] ? savedSize : 'M')
          setLastSaved(journalData.entry.updated_at)
          setWordCount(countWords(journalData.entry.note || ''))
        }
      } catch (err) {
        // No entry yet today — leave blank
      }

      // Preload recent history so the calendar can show dots right away
      try {
        const historyData = await journalAPI.getHistory(1, 100)
        if (!cancelled && historyData.entries) {
          const map = {}
          historyData.entries.forEach((e) => { map[e.date] = e })
          setEntryDates(map)
        }
      } catch (err) {
        // History fetch failing shouldn't block the page
      }

      if (!cancelled) setLoading(false)
    }

    load()
    return () => { cancelled = true }
  }, [])

  const autoResize = () => {
    if (!textareaRef.current) return
    textareaRef.current.style.height = 'auto'
    textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px'
  }

  const handleNoteChange = (event) => {
    const value = event.target.value
    setNote(value)
    setWordCount(countWords(value))
    setSaved(false)
    requestAnimationFrame(autoResize)
  }

  // ------------------------------------------------------------------
  // SAVE TODAY'S ENTRY TO FLASK
  // ------------------------------------------------------------------
  const saveEntry = async () => {
    if (!note.trim()) return
    setSaving(true)
    setError('')

    try {
      const data = await journalAPI.save(note, fontKey)
      const updated = data.entry?.updated_at || new Date().toISOString()
      setLastSaved(updated)
      setSaved(true)

      // Reflect today's save immediately in the calendar dots
      setEntryDates((prev) => ({
        ...prev,
        [getTodayKey()]: { ...(data.entry || {}), note, font_size: fontKey, updated_at: updated },
      }))
    } catch (err) {
      setError(err.message || 'Could not save your entry. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const formatSaved = (iso) => {
    if (!iso) return null
    const date = new Date(iso)
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  }

  const phaseDetail = {
    menstrual: 'Estrogen and progesterone are at their lowest. Your body is doing important work. Rest is productive. Be as soft with yourself as you would with someone you love deeply.',
    follicular: 'Estrogen is rising. Your brain fog is lifting. This is your window for starting new things, making plans, learning and creating. Your mind is sharp and ready.',
    ovulation: 'Estrogen peaks and testosterone surges. You are at your most magnetic, articulate and energetic. Use this window for your most important conversations and creative work.',
    luteal: 'Progesterone rises then both hormones drop. If you have PMDD this is when symptoms intensify. Your body needs more — more rest, more nourishment, more compassion. You are not broken. You are cycling.',
  }

  const getTimeIcon = () => {
    const time = getTimeLabel()
    if (time === 'morning') return <Sunrise size={16} strokeWidth={1.5} />
    if (time === 'afternoon') return <Sun size={16} strokeWidth={1.5} />
    return <Moon size={16} strokeWidth={1.5} />
  }

  // ------------------------------------------------------------------
  // CALENDAR — open / close / navigate / select a day
  // ------------------------------------------------------------------
  const openCalendar = () => {
    setCalendarMonth(new Date())
    setShowCalendar(true)
  }

  const changeMonth = (delta) => {
    setCalendarMonth((prev) => {
      const next = new Date(prev)
      next.setMonth(next.getMonth() + delta)
      return next
    })
  }

  const selectDate = async (date) => {
    const key = toDateKey(date)
    const todayKey = getTodayKey()

    if (key === todayKey) {
      // Just close the calendar — today's entry is already the main editor
      setShowCalendar(false)
      return
    }

    const cached = entryDates[key]
    if (cached && cached.note) {
      setViewingEntry({ ...cached, date: key })
      setShowCalendar(false)
      return
    }

    // Fall back to fetching directly, in case it wasn't in our preloaded batch
    try {
      const data = await journalAPI.getByDate(key)
      if (data.entry) {
        setViewingEntry({ ...data.entry, date: key })
      } else {
        setViewingEntry({ date: key, note: null })
      }
    } catch (err) {
      setViewingEntry({ date: key, note: null })
    }

    setShowCalendar(false)
  }

  const closeViewer = () => setViewingEntry(null)

  const monthLabel = calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const monthGrid = buildMonthGrid(calendarMonth.getFullYear(), calendarMonth.getMonth())
  const todayKey = getTodayKey()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: config.bg }}>
        <p style={{ fontFamily: 'Georgia, serif', color: config.color, fontSize: '14px' }}>
          Loading your journal…
        </p>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen"
      style={{
        background: config.bg,
        color: '#2D1A1E',
        fontFamily: "'DM Sans', sans-serif",
        position: 'relative',
      }}
    >

      {/* =====================================================
          TOP NAV
      ===================================================== */}

      <header
        className="sticky top-0 z-30"
        style={{
          background: `${config.bg}E8`,
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: `1px solid ${config.color}12`,
        }}
      >
        <div
          className="mx-auto flex items-center justify-between"
          style={{ maxWidth: '900px', padding: '18px 24px' }}
        >
          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex items-center justify-center transition-all duration-200"
            style={{
              width: '38px', height: '38px', borderRadius: '50%',
              border: `1px solid ${config.color}22`,
              background: 'rgba(255,255,255,0.55)', color: '#2D1A1E',
            }}
            aria-label="Go back"
          >
            <ArrowLeft size={17} strokeWidth={1.5} />
          </button>

          <div className="text-center">
            <p style={{ margin: 0, fontSize: '9px', letterSpacing: '2.5px', textTransform: 'uppercase', color: config.color, fontWeight: 600 }}>
              Journal
            </p>
            <p style={{ margin: '4px 0 0', fontFamily: 'Georgia, serif', fontSize: '12px', color: '#8C7880' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openCalendar}
              className="flex items-center justify-center transition-all duration-200"
              style={{
                width: '38px', height: '38px', borderRadius: '50%',
                border: `1px solid ${config.color}22`,
                background: 'rgba(255,255,255,0.55)', color: config.color,
              }}
              aria-label="View past entries"
              title="View past entries"
            >
              <CalendarIcon size={16} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={saveEntry}
              disabled={!note.trim() || saving}
              className="transition-all duration-200"
              style={{
                height: '38px', padding: '0 18px', borderRadius: '999px', border: 'none',
                background: note.trim() ? '#2D1A1E' : `${config.color}12`,
                color: note.trim() ? '#FFFFFF' : '#B09BA8',
                fontSize: '12px', fontWeight: 500,
                cursor: note.trim() ? 'pointer' : 'not-allowed',
              }}
            >
              {saving ? 'Saving…' : saved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

        {/* ── CALENDAR DROPDOWN ── */}
        {showCalendar && (
          <div
            className="mx-auto"
            style={{
              maxWidth: '900px',
              padding: '0 24px 18px',
            }}
          >
            <div
              style={{
                background: '#FFFFFF',
                border: `1px solid ${config.color}22`,
                borderRadius: '8px',
                padding: '18px 20px',
                boxShadow: '0 14px 40px rgba(45,26,30,0.08)',
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  style={{ color: config.color, background: 'none', border: 'none', cursor: 'pointer' }}
                  aria-label="Previous month"
                >
                  <ChevronLeft size={18} strokeWidth={1.5} />
                </button>

                <p style={{ margin: 0, fontFamily: 'Georgia, serif', fontSize: '15px', color: '#2D1A1E' }}>
                  {monthLabel}
                </p>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  style={{ color: config.color, background: 'none', border: 'none', cursor: 'pointer' }}
                  aria-label="Next month"
                >
                  <ChevronRight size={18} strokeWidth={1.5} />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-1">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <div key={i} style={{ textAlign: 'center', fontSize: '9px', color: '#B09BA8', letterSpacing: '1px', textTransform: 'uppercase' }}>
                    {d}
                  </div>
                ))}
              </div>

              {monthGrid.map((week, wi) => (
                <div key={wi} className="grid grid-cols-7 gap-1 mb-1">
                  {week.map((date, di) => {
                    if (!date) return <div key={di} />

                    const key = toDateKey(date)
                    const hasEntry = !!entryDates[key]
                    const isToday = key === todayKey
                    const isFuture = date > new Date()

                    return (
                      <button
                        key={di}
                        type="button"
                        disabled={isFuture}
                        onClick={() => selectDate(date)}
                        style={{
                          aspectRatio: '1',
                          borderRadius: '8px',
                          border: isToday ? `1px solid ${config.color}` : '1px solid transparent',
                          background: isToday ? `${config.color}12` : 'transparent',
                          color: isFuture ? '#DCD1D4' : '#2D1A1E',
                          fontSize: '12px',
                          cursor: isFuture ? 'default' : 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '2px',
                        }}
                      >
                        <span>{date.getDate()}</span>
                        <span
                          style={{
                            width: '4px',
                            height: '4px',
                            borderRadius: '50%',
                            background: hasEntry ? config.color : 'transparent',
                          }}
                        />
                      </button>
                    )
                  })}
                </div>
              ))}

              <p style={{ margin: '10px 0 0', fontSize: '10px', color: '#B09BA8', textAlign: 'center' }}>
                Days with a dot have a journal entry — tap to read it
              </p>
            </div>
          </div>
        )}
      </header>

      {/* =====================================================
          PAST-ENTRY VIEWER (overlay)
      ===================================================== */}

      {viewingEntry && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 40,
            background: 'rgba(45,26,30,0.35)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '24px',
          }}
          onClick={closeViewer}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#FFFFFF',
              borderRadius: '8px',
              maxWidth: '560px',
              width: '100%',
              maxHeight: '80vh',
              overflowY: 'auto',
              padding: '30px 32px',
              boxShadow: '0 24px 60px rgba(45,26,30,0.25)',
            }}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <p style={{ margin: '0 0 4px', fontSize: '9px', letterSpacing: '2px', textTransform: 'uppercase', color: config.color, fontWeight: 600 }}>
                  {viewingEntry.phase ? PHASE_CONFIG[viewingEntry.phase]?.name : 'That day'}
                </p>
                <h3 style={{ margin: 0, fontFamily: 'Georgia, serif', fontSize: '22px', color: '#2D1A1E' }}>
                  {new Date(viewingEntry.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeViewer}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8C7880' }}
                aria-label="Close"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            {viewingEntry.note ? (
              <p style={{ margin: 0, fontFamily: 'Georgia, serif', fontSize: '16px', lineHeight: 1.8, color: '#2D1A1E', whiteSpace: 'pre-wrap' }}>
                {viewingEntry.note}
              </p>
            ) : (
              <p style={{ margin: 0, fontSize: '13px', color: '#B09BA8', fontStyle: 'italic' }}>
                No journal entry was saved on this day.
              </p>
            )}

            {typeof viewingEntry.cycle_day === 'number' && (
              <p style={{ margin: '20px 0 0', fontSize: '11px', color: '#B09BA8' }}>
                Cycle day {viewingEntry.cycle_day}
              </p>
            )}
          </div>
        </div>
      )}

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="mx-auto" style={{ maxWidth: '900px', padding: '42px 24px 140px' }}>

        {/* EDITORIAL INTRO */}
        <section style={{ position: 'relative', padding: '0 4px 48px', overflow: 'hidden' }}>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute', right: '-10px', top: '-35px',
              fontFamily: 'Georgia, serif', fontSize: '180px', lineHeight: 1, fontWeight: 400,
              color: config.color, opacity: 0.055, userSelect: 'none', pointerEvents: 'none',
            }}
          >
            {config.number}
          </div>

          <p style={{ margin: '0 0 13px', fontSize: '11px', letterSpacing: '2.4px', textTransform: 'uppercase', color: config.color, fontWeight: 600 }}>
            {config.greeting}
          </p>

          <h1 style={{ margin: 0, fontFamily: 'Georgia, serif', fontSize: 'clamp(38px, 7vw, 62px)', lineHeight: 1.03, fontWeight: 400, letterSpacing: '-2px', color: '#2D1A1E', maxWidth: '650px' }}>
            {getGreeting()},
            <br />
            <span style={{ color: config.color, fontStyle: 'italic' }}>{name}.</span>
          </h1>

          <div className="flex items-center gap-3" style={{ marginTop: '24px' }}>
            <div style={{ width: '42px', height: '1px', background: config.color, opacity: 0.5 }} />
            <p style={{ margin: 0, fontSize: '11px', letterSpacing: '1.8px', textTransform: 'uppercase', color: '#8C7880' }}>
              A moment to check in with yourself
            </p>
          </div>
        </section>

        {/* PHASE PANEL */}
        <section style={{ marginBottom: '28px' }}>
          <button
            type="button"
            onClick={() => setShowPhaseDetail(!showPhaseDetail)}
            className="w-full text-left"
            style={{ border: `1px solid ${config.color}22`, background: 'rgba(255,255,255,0.68)', borderRadius: '4px', padding: 0, overflow: 'hidden', cursor: 'pointer' }}
          >
            <div className="flex items-stretch" style={{ minHeight: '130px' }}>
              <div className="flex flex-col justify-between" style={{ width: '145px', flexShrink: 0, padding: '20px', background: config.cardBg, position: 'relative', overflow: 'hidden' }}>
                <div style={{ fontSize: '9px', letterSpacing: '2px', textTransform: 'uppercase', color: config.color, fontWeight: 600 }}>
                  Cycle
                </div>
                <div>
                  <span style={{ display: 'block', fontFamily: 'Georgia, serif', fontSize: '38px', lineHeight: 1, color: config.color, fontWeight: 400 }}>
                    {cycleDay || '—'}
                  </span>
                  <span style={{ display: 'block', marginTop: '4px', fontSize: '9px', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#8C7880' }}>
                    of {cycleLength} days
                  </span>
                </div>
                <div aria-hidden="true" style={{ position: 'absolute', width: '90px', height: '90px', border: `1px solid ${config.color}25`, borderRadius: '50%', right: '-38px', top: '20px' }} />
                <div aria-hidden="true" style={{ position: 'absolute', width: '55px', height: '55px', border: `1px solid ${config.color}20`, borderRadius: '50%', right: '-20px', top: '37px' }} />
              </div>

              <div className="flex flex-1 items-center justify-between" style={{ padding: '20px 22px' }}>
                <div>
                  <p style={{ margin: '0 0 7px', fontSize: '9px', letterSpacing: '2px', textTransform: 'uppercase', color: config.color, fontWeight: 600 }}>
                    Your current phase
                  </p>
                  <h2 style={{ margin: 0, fontFamily: 'Georgia, serif', fontSize: '22px', lineHeight: 1.2, fontWeight: 400, color: '#2D1A1E' }}>
                    {config.name}
                  </h2>
                  <p style={{ margin: '8px 0 0', maxWidth: '460px', fontSize: '12px', lineHeight: 1.6, color: '#8C7880' }}>
                    {config.description}
                  </p>
                </div>
                <div className="ml-4 flex-shrink-0" style={{ color: config.color }}>
                  {showPhaseDetail ? <ChevronUp size={18} strokeWidth={1.4} /> : <ChevronDown size={18} strokeWidth={1.4} />}
                </div>
              </div>
            </div>
          </button>

          {showPhaseDetail && (
            <div style={{ marginTop: '-1px', padding: '20px 22px', border: `1px solid ${config.color}22`, borderTop: 'none', background: 'rgba(255,255,255,0.55)', borderRadius: '0 0 4px 4px' }}>
              <p style={{ margin: 0, maxWidth: '700px', fontFamily: 'Georgia, serif', fontSize: '14px', lineHeight: 1.8, color: '#59484E' }}>
                {phaseDetail[phase]}
              </p>
            </div>
          )}
        </section>

        {/* JOURNAL */}
        <section style={{ background: '#FFFFFF', border: `1px solid ${config.color}18`, borderRadius: '4px', overflow: 'hidden', boxShadow: '0 14px 50px rgba(45, 26, 30, 0.045)' }}>

          <div className="flex items-center justify-between" style={{ padding: '18px 24px', borderBottom: `1px solid ${config.color}12` }}>
            <div className="flex items-center gap-2.5">
              <span style={{ color: config.color, display: 'flex' }}>{getTimeIcon()}</span>
              <span style={{ fontSize: '9px', letterSpacing: '2px', textTransform: 'uppercase', color: config.color, fontWeight: 600 }}>
                {getTimeLabel()} reflection
              </span>
            </div>
            <span style={{ fontFamily: 'Georgia, serif', fontSize: '12px', color: '#B7A8AD' }}>
              {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
          </div>

          <div style={{ padding: '38px 38px 20px' }}>
            <div className="flex items-center gap-3" style={{ marginBottom: '20px' }}>
              <Sparkles size={16} strokeWidth={1.3} color={config.color} />
              <span style={{ fontSize: '9px', letterSpacing: '2px', textTransform: 'uppercase', color: '#B09BA8' }}>
                Today's reflection
              </span>
            </div>

            <h2 style={{ margin: 0, maxWidth: '690px', fontFamily: 'Georgia, serif', fontSize: 'clamp(25px, 4vw, 34px)', lineHeight: 1.25, fontWeight: 400, letterSpacing: '-0.5px', color: '#2D1A1E' }}>
              {config.prompt}
            </h2>

            <p style={{ margin: '17px 0 0', fontSize: '10px', lineHeight: 1.7, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#B09BA8' }}>
              Write whatever is on your heart.
              <br />
              There are no right or wrong answers.
            </p>

            {error && (
              <p style={{ margin: '14px 0 0', fontSize: '12px', color: config.color }}>
                {error}
              </p>
            )}
          </div>

          <div style={{ padding: '0 38px 38px' }}>
            <textarea
              ref={textareaRef}
              value={note}
              onChange={handleNoteChange}
              onFocus={autoResize}
              placeholder="Begin writing…"
              spellCheck="true"
              style={{
                display: 'block', width: '100%', minHeight: '330px', border: 'none', outline: 'none', resize: 'none',
                background: `linear-gradient(to bottom, transparent 0, transparent calc(${FONT_SIZES[fontKey].lineHeight} - 1px), ${config.color}16 calc(${FONT_SIZES[fontKey].lineHeight} - 1px), ${config.color}16 ${FONT_SIZES[fontKey].lineHeight})`,
                backgroundSize: `100% ${FONT_SIZES[fontKey].lineHeight}`,
                backgroundAttachment: 'local',
                fontFamily: 'Georgia, serif', fontSize: FONT_SIZES[fontKey].size, lineHeight: FONT_SIZES[fontKey].lineHeight,
                color: '#2D1A1E', padding: '5px 0', caretColor: config.color, boxSizing: 'border-box',
              }}
            />
          </div>

          <div className="flex items-center justify-between" style={{ padding: '16px 24px', borderTop: `1px solid ${config.color}12`, background: `${config.cardBg}45` }}>
            <div className="flex items-center gap-3">
              <span style={{ fontFamily: 'Georgia, serif', fontSize: '16px', color: '#59484E' }}>Aa</span>
              <div className="flex items-center gap-1.5">
                {Object.keys(FONT_SIZES).map((key) => {
                  const active = fontKey === key
                  return (
                    <button
                      key={key} type="button" onClick={() => setFontKey(key)} aria-label={`Font size ${key}`}
                      style={{
                        width: '27px', height: '27px', borderRadius: '50%',
                        border: active ? `1px solid ${config.color}` : `1px solid ${config.color}25`,
                        background: active ? config.cardBg : 'transparent',
                        color: active ? config.color : '#A99BA0',
                        fontSize: '9px', fontWeight: active ? 600 : 400, cursor: 'pointer',
                      }}
                    >
                      {key}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="text-center">
              {wordCount > 0 && (
                <p style={{ margin: 0, fontFamily: 'Georgia, serif', fontSize: '12px', color: '#8C7880', fontStyle: 'italic' }}>
                  {wordCount} {wordCount === 1 ? 'word' : 'words'}
                </p>
              )}
              {lastSaved && (
                <p style={{ margin: '3px 0 0', fontSize: '9px', letterSpacing: '0.5px', color: '#B7A8AD' }}>
                  Saved {formatSaved(lastSaved)}
                </p>
              )}
            </div>

            <button
              type="button" onClick={saveEntry} disabled={!note.trim() || saving} className="flex items-center gap-2"
              style={{
                height: '38px', padding: '0 18px', borderRadius: '999px', border: 'none',
                background: note.trim() ? '#2D1A1E' : `${config.color}15`,
                color: note.trim() ? '#FFFFFF' : '#B09BA8',
                fontSize: '11px', fontWeight: 500, cursor: note.trim() ? 'pointer' : 'not-allowed',
              }}
            >
              <Save size={14} strokeWidth={1.5} />
              {saving ? 'Saving…' : saved ? 'Saved' : 'Save entry'}
            </button>
          </div>
        </section>

        {/* MEDITATION */}
        <section style={{ marginTop: '28px' }}>
          <a
            href="https://youtu.be/p8fCtf1B268?si=_8e05r5B-N07kh51"
            target="_blank" rel="noopener noreferrer"
            className="flex items-center transition-all duration-200"
            style={{ gap: '16px', padding: '18px 20px', textDecoration: 'none', background: 'rgba(255,255,255,0.58)', border: `1px solid ${config.color}18`, borderRadius: '4px' }}
          >
            <div className="flex items-center justify-center flex-shrink-0" style={{ width: '40px', height: '40px', borderRadius: '50%', background: config.cardBg, color: config.color }}>
              <Play size={14} fill="currentColor" strokeWidth={1.2} />
            </div>
            <div className="flex-1">
              <p style={{ margin: '0 0 3px', fontFamily: 'Georgia, serif', fontSize: '15px', color: '#2D1A1E' }}>
                Guided meditation
              </p>
              <p style={{ margin: 0, fontSize: '10px', letterSpacing: '0.4px', color: '#9C8D93' }}>
                A quiet moment for your current phase
              </p>
            </div>
            <ExternalLink size={15} strokeWidth={1.4} color={config.color} />
          </a>
        </section>

      </main>

      {/* MOBILE BOTTOM BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-20" style={{ background: `${config.bg}F2`, backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderTop: `1px solid ${config.color}15` }}>
        <div className="mx-auto flex items-center justify-between" style={{ maxWidth: '900px', padding: '11px 24px 18px' }}>
          <div className="flex items-center gap-3">
            <span style={{ fontFamily: 'Georgia, serif', fontSize: '17px', color: '#59484E' }}>Aa</span>
            <div className="flex gap-1.5">
              {Object.keys(FONT_SIZES).map((key) => {
                const active = fontKey === key
                return (
                  <button
                    key={key} type="button" onClick={() => setFontKey(key)}
                    style={{
                      width: '25px', height: '25px', borderRadius: '50%',
                      border: active ? `1px solid ${config.color}` : `1px solid ${config.color}30`,
                      background: active ? config.cardBg : 'transparent',
                      color: active ? config.color : '#B09BA8',
                      fontSize: '8px', cursor: 'pointer',
                    }}
                  >
                    {key}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="text-center">
            {wordCount > 0 && (
              <span style={{ fontFamily: 'Georgia, serif', fontSize: '11px', color: '#8C7880', fontStyle: 'italic' }}>
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
              </span>
            )}
          </div>

          <button
            type="button" onClick={saveEntry} disabled={!note.trim() || saving} className="flex items-center gap-2"
            style={{
              height: '36px', padding: '0 18px', borderRadius: '999px', border: 'none',
              background: note.trim() ? '#2D1A1E' : `${config.color}15`,
              color: note.trim() ? '#FFFFFF' : '#B09BA8',
              fontSize: '11px', fontWeight: 500, cursor: note.trim() ? 'pointer' : 'not-allowed',
            }}
          >
            <Save size={13} strokeWidth={1.5} />
            {saving ? 'Saving…' : saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

    </div>
  )
}