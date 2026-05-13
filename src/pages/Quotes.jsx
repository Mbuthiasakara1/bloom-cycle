import { useState, useEffect } from 'react'
import { phases } from '../data/phases'
import { quotes } from '../data/quotes'
import { getFromStorage } from '../utils/storage'
import { Lock } from 'lucide-react'

const getCustomPhase = (day, duration, length) => {
  const ovulationDay = Math.round(length / 2)
  const ovulationEnd = ovulationDay + 1
  if (day <= duration) return 'menstrual'
  if (day < ovulationDay - 1) return 'follicular'
  if (day <= ovulationEnd) return 'ovulation'
  return 'luteal'
}

const getCycleDayForDate = (dateStr, periodStart, duration, length) => {
  const start = new Date(periodStart)
  const target = new Date(dateStr)
  start.setHours(0, 0, 0, 0)
  target.setHours(0, 0, 0, 0)
  const diffDays = Math.floor((target - start) / (1000 * 60 * 60 * 24))
  // Handle negative days (dates before period start) correctly
  return ((diffDays % length) + length) % length + 1
}

const getQuoteForDate = (dateStr, periodStart, duration, length) => {
  const cycleDay = getCycleDayForDate(dateStr, periodStart, duration, length)
  const phaseName = getCustomPhase(cycleDay, duration, length)
  const phaseQuotes = quotes[phaseName]
  const phaseStartDay =
    phaseName === 'menstrual' ? 1
    : phaseName === 'follicular' ? duration + 1
    : phaseName === 'ovulation' ? Math.round(length / 2) - 1
    : Math.round(length / 2) + 2
  const dayInPhase = Math.max(0, cycleDay - phaseStartDay)
  return {
    ...phaseQuotes[dayInPhase % phaseQuotes.length],
    phase: phaseName,
    cycleDay,
  }
}
const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const getDateString = (daysFromToday) => {
  const d = new Date()
  d.setDate(d.getDate() + daysFromToday)
  return d.toISOString().split('T')[0]
}

export default function Quotes() {
  const [currentPhase, setCurrentPhase] = useState('follicular')
  const [todayQuote, setTodayQuote] = useState(null)
  const [history, setHistory] = useState([])
  const [selectedPast, setSelectedPast] = useState(null)
  const [periodStart, setPeriodStart] = useState(null)
  const [hasCycle, setHasCycle] = useState(false)

  useEffect(() => {
    const savedDate = getFromStorage('bloomcycle_period_start')
    const savedDuration = Number(getFromStorage('bloomcycle_period_duration') || 4)
    const savedLength = Number(getFromStorage('bloomcycle_cycle_length') || 28)

    if (!savedDate) {
      setHasCycle(false)
      return
    }

    setHasCycle(true)
    setPeriodStart(savedDate)

    // Get today's phase and quote
    const todayStr = getDateString(0)
    const todayData = getQuoteForDate(todayStr, savedDate, savedDuration, savedLength)
    setTodayQuote(todayData)
    setCurrentPhase(todayData.phase)

    // Build last 28 days history
    const builtHistory = []

    for (let i = 27; i >= 0; i--) {
      const dateStr = getDateString(-i)
      const data = getQuoteForDate(dateStr, savedDate, savedDuration, savedLength)
      builtHistory.push({
        date: dateStr,
        daysAgo: i,
        quote: data,
        isToday: i === 0,
        isFuture: false,
      })
    }

    // Add next 7 days as locked
    for (let i = 1; i <= 7; i++) {
      builtHistory.push({
        date: getDateString(i),
        daysAgo: -i,
        quote: null,
        isToday: false,
        isFuture: true,
      })
    }

    setHistory(builtHistory)
  }, [])

  const phase = phases[currentPhase]
  const displayQuote = selectedPast ? selectedPast.quote : todayQuote
  const displayPhase = selectedPast ? phases[selectedPast.quote.phase] : phase

  return (
    <div className="min-h-screen pb-24" style={{ background: '#FFF8F9' }}>

      {/* HERO */}
      <div
        className="px-6 md:px-16 pt-16 pb-16"
        style={{ background: `linear-gradient(135deg, ${displayPhase.bg}, #F5EAFD)` }}
      >
        <div className="max-w-4xl mx-auto">

          {/* LABEL */}
          <div className="flex items-center gap-3 mb-8">
            <p
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: displayPhase.color }}
            >
              {selectedPast
                ? `Quote from ${formatDate(selectedPast.date)}`
                : "Today's Bloom"}
            </p>
            {selectedPast && (
              <button
                onClick={() => setSelectedPast(null)}
                className="text-xs font-semibold px-3 py-1 rounded-full transition-all"
                style={{
                  background: `${displayPhase.color}15`,
                  color: displayPhase.color,
                }}
              >
                Back to Today
              </button>
            )}
          </div>

          {/* NO CYCLE SET */}
          {!hasCycle && (
            <div>
              <p className="font-serif text-2xl text-[#1A0F2E] mb-3" style={{ fontWeight: 400 }}>
                Set up your cycle first
              </p>
              <p className="text-sm text-[#A68AB0] leading-relaxed mb-6">
                Your daily quotes are tailored to your cycle phase. Head to the Cycle Tracker to get started.
              </p>
              <a
                href="/tracker"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-white text-sm font-semibold"
                style={{ background: `linear-gradient(135deg, #E8365D, #7B3FA0)` }}
              >
                Set Up My Cycle →
              </a>
            </div>
          )}

          {/* TODAY'S QUOTE */}
          {hasCycle && displayQuote && (
            <div>
              <div
                className="w-10 h-0.5 mb-6"
                style={{ background: displayPhase.color }}
              />
              <p
                className="font-serif text-3xl md:text-4xl lg:text-5xl text-[#1A0F2E] leading-tight mb-6 italic"
                style={{ fontWeight: 400, letterSpacing: '-0.5px' }}
              >
                "{displayQuote.text}"
              </p>
              <p className="text-sm text-[#A68AB0] font-medium mb-4">
                {displayQuote.attr}
              </p>
              <div className="flex items-center gap-2">
                <span
                  className="text-xs font-semibold px-3 py-1.5 rounded-full"
                  style={{
                    background: `${displayPhase.color}15`,
                    color: displayPhase.color,
                  }}
                >
                  {displayPhase.emoji} {displayPhase.name}
                  {displayQuote.cycleDay ? ` · Day ${displayQuote.cycleDay}` : ''}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {hasCycle && (
        <div className="max-w-4xl mx-auto px-6 md:px-16 mt-12">

          {/* SECTION HEADER */}
          <div className="mb-8">
            <p
              className="text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: phase.color }}
            >
              Your Quote Garden
            </p>
            <h2
              className="font-serif text-2xl md:text-3xl text-[#1A0F2E] mb-2"
              style={{ fontWeight: 400 }}
            >
              Every day, one bloom
            </h2>
            <p className="text-sm text-[#A68AB0] leading-relaxed max-w-lg">
              Each day brings one quote matched to your cycle phase. Tap any past day to revisit it. Future days stay locked  let tomorrow surprise you.
            </p>
          </div>

          {/* DAY LABELS */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="text-center text-xs font-bold text-[#A68AB0] py-1">
                {d}
              </div>
            ))}
          </div>

          {/* CALENDAR GRID */}
          <div className="grid grid-cols-7 gap-2">
            {history.map((item, index) => {
              const itemDate = new Date(item.date)
              const itemPhase = item.quote ? phases[item.quote.phase] : phase
              const isSelected = selectedPast?.date === item.date

              if (item.isFuture) {
                return (
                  <div
                    key={index}
                    className="aspect-square rounded-2xl flex flex-col items-center justify-center gap-1"
                    style={{
                      background: 'rgba(0,0,0,0.03)',
                      border: '1px dashed rgba(0,0,0,0.08)',
                    }}
                  >
                    <Lock size={10} color="#D1B8DC" />
                    <span className="text-[9px] text-[#D1B8DC] font-medium">
                      {itemDate.getDate()}
                    </span>
                  </div>
                )
              }

              return (
                <button
                  key={index}
                  onClick={() =>
                    setSelectedPast(
                      item.isToday
                        ? null
                        : isSelected
                        ? null
                        : { quote: item.quote, date: item.date }
                    )
                  }
                  className="aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 transition-all hover:scale-105"
                  style={{
                    background: item.isToday
                      ? itemPhase.color
                      : isSelected
                      ? `${itemPhase.color}40`
                      : `${itemPhase.color}15`,
                    border: item.isToday || isSelected
                      ? `2px solid ${itemPhase.color}`
                      : `1px solid ${itemPhase.color}30`,
                    boxShadow: item.isToday
                      ? `0 8px 24px ${itemPhase.color}40`
                      : 'none',
                    transform: item.isToday ? 'scale(1.05)' : 'scale(1)',
                  }}
                >
                  <span style={{ fontSize: '14px' }}>{itemPhase.emoji}</span>
                  <span
                    className="text-[9px] font-bold"
                    style={{ color: item.isToday ? 'white' : itemPhase.color }}
                  >
                    {itemDate.getDate()}
                  </span>
                  {item.isToday && (
                    <span
                      className="text-[7px] font-bold uppercase"
                      style={{ color: 'white', letterSpacing: '0.5px' }}
                    >
                      Today
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* LEGEND */}
          <div
            className="flex flex-wrap gap-4 mt-6 pt-6"
            style={{ borderTop: `1px solid ${phase.color}15` }}
          >
            {['menstrual', 'follicular', 'ovulation', 'luteal'].map((p) => (
              <div key={p} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ background: phases[p].color }}
                />
                <span className="text-xs text-[#A68AB0] font-medium">
                  {phases[p].name}
                </span>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <Lock size={10} color="#D1B8DC" />
              <span className="text-xs text-[#A68AB0] font-medium">Coming soon</span>
            </div>
          </div>

          {/* SELECTED PAST QUOTE */}
          {selectedPast && (
            <div
              className="mt-10 rounded-3xl p-8"
              style={{
                background: `linear-gradient(135deg, ${phases[selectedPast.quote.phase].bg}, #F5EAFD)`,
                border: `1px solid ${phases[selectedPast.quote.phase].color}20`,
              }}
            >
              <p
                className="text-xs font-bold uppercase tracking-widest mb-4"
                style={{ color: phases[selectedPast.quote.phase].color }}
              >
                {formatDate(selectedPast.date)} · {phases[selectedPast.quote.phase].name}
                {selectedPast.quote.cycleDay ? ` · Day ${selectedPast.quote.cycleDay}` : ''}
              </p>
              <p
                className="font-serif text-2xl md:text-3xl text-[#1A0F2E] leading-relaxed italic mb-4"
                style={{ fontWeight: 400 }}
              >
                "{selectedPast.quote.text}"
              </p>
              <p className="text-sm text-[#A68AB0]">{selectedPast.quote.attr}</p>
            </div>
          )}

        </div>
      )}
    </div>
  )
}