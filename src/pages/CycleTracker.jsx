import { useState, useEffect } from 'react'
import { phases, getPhaseFromDay } from '../data/phases'
import { getFromStorage, saveToStorage } from '../utils/storage'
import { CheckCircle2, Calendar, Zap } from 'lucide-react'

const phaseOrder = ['menstrual', 'follicular', 'ovulation', 'luteal']

export default function CycleTracker() {
  const [periodStart, setPeriodStart] = useState('')
  const [periodDuration, setPeriodDuration] = useState(4)
  const [cycleLength, setCycleLength] = useState(28)
  const [cycleDay, setCycleDay] = useState(null)
  const [currentPhase, setCurrentPhase] = useState(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const savedDate = getFromStorage('bloomcycle_period_start')
    const savedDuration = getFromStorage('bloomcycle_period_duration')
    const savedLength = getFromStorage('bloomcycle_cycle_length')
    if (savedDate) setPeriodStart(savedDate)
    if (savedDuration) setPeriodDuration(savedDuration)
    if (savedLength) setCycleLength(savedLength)
    if (savedDate) {
      calculate(savedDate, savedDuration || 4, savedLength || 28)
      setSaved(true)
    }
  }, [])

  const calculate = (startDate, duration, length) => {
    const start = new Date(startDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    start.setHours(0, 0, 0, 0)
    const diffDays = Math.floor((today - start) / (1000 * 60 * 60 * 24))
    const day = (diffDays % length) + 1
    setCycleDay(day)
    setCurrentPhase(getCustomPhase(day, duration, length))
  }

  const getCustomPhase = (day, duration, length) => {
    const follicularStart = duration + 1
    const ovulationStart = Math.round(length / 2) - 1
    const ovulationEnd = Math.round(length / 2) + 1
    const lutealStart = ovulationEnd + 1

    if (day <= duration) return 'menstrual'
    if (day < ovulationStart) return 'follicular'
    if (day <= ovulationEnd) return 'ovulation'
    return 'luteal'
  }

  const getCustomPhaseDates = (duration, length) => {
    if (!periodStart) return []
    const start = new Date(periodStart)
    const addDays = (date, days) => {
      const d = new Date(date)
      d.setDate(d.getDate() + days)
      return d
    }
    const fmt = (date) => date.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric'
    })

    const ovulationDay = Math.round(length / 2)
    const follicularStart = duration + 1
    const ovulationStart = ovulationDay - 1
    const ovulationEnd = ovulationDay + 1
    const lutealStart = ovulationEnd + 1

    return [
      {
        phase: 'menstrual',
        label: 'Menstrual Phase',
        dateRange: `${fmt(start)} → ${fmt(addDays(start, duration - 1))}`,
        days: `Days 1–${duration}`,
      },
      {
        phase: 'follicular',
        label: 'Follicular Phase',
        dateRange: `${fmt(addDays(start, follicularStart - 1))} → ${fmt(addDays(start, ovulationStart - 2))}`,
        days: `Days ${follicularStart}–${ovulationStart - 1}`,
      },
      {
        phase: 'ovulation',
        label: 'Ovulation Phase',
        dateRange: `${fmt(addDays(start, ovulationStart - 1))} → ${fmt(addDays(start, ovulationEnd - 1))}`,
        days: `Days ${ovulationStart}–${ovulationEnd}`,
      },
      {
        phase: 'luteal',
        label: 'Luteal Phase',
        dateRange: `${fmt(addDays(start, lutealStart - 1))} → ${fmt(addDays(start, length - 1))}`,
        days: `Days ${lutealStart}–${length}`,
      },
    ]
  }

  const handleSave = () => {
    if (!periodStart) return
    saveToStorage('bloomcycle_period_start', periodStart)
    saveToStorage('bloomcycle_period_duration', periodDuration)
    saveToStorage('bloomcycle_cycle_length', cycleLength)
    calculate(periodStart, periodDuration, cycleLength)
    setSaved(true)
  }

  const phase = currentPhase ? phases[currentPhase] : null

  const getDaysUntilNextPhase = () => {
    if (!cycleDay) return null
    const ovulationDay = Math.round(cycleLength / 2)
    if (cycleDay <= periodDuration) return periodDuration - cycleDay + 1
    if (cycleDay < ovulationDay - 1) return (ovulationDay - 1) - cycleDay
    if (cycleDay <= ovulationDay + 1) return (ovulationDay + 1) - cycleDay + 1
    return cycleLength - cycleDay + 1
  }

  const getDaysUntilPeriod = () => {
    if (!cycleDay) return null
    return cycleLength - cycleDay + 1
  }

  const getNextPhaseName = () => {
    if (!currentPhase) return ''
    const idx = phaseOrder.indexOf(currentPhase)
    return phases[phaseOrder[(idx + 1) % phaseOrder.length]].name
  }

  const phaseDates = getCustomPhaseDates(periodDuration, cycleLength)

  const getDayPhase = (day) => getCustomPhase(day, periodDuration, cycleLength)

  const getDayDate = (day) => {
    if (!periodStart) return ''
    const start = new Date(periodStart)
    start.setDate(start.getDate() + day - 1)
    return start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="min-h-screen bg-[#FFF8F9] pb-20">

      {/* PAGE HEADER */}
      <div
        className="px-6 md:px-16 py-12"
        style={{
          background: phase
            ? `linear-gradient(135deg, ${phase.bg}, #F5EAFD)`
            : 'linear-gradient(135deg, #FFE4EC, #F5EAFD)'
        }}
      >
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-[#E8365D] mb-2">
            Cycle Tracker
          </p>
          <h1 className="font-serif text-3xl md:text-4xl text-[#2D1F2E] mb-3">
            Know where you are,<br />
            <span className="text-[#E8365D]">every day of the month</span>
          </h1>
          <p className="text-[#6B4F72] text-base max-w-lg leading-relaxed">
            Enter your cycle details and BloomCycle will show you exactly what is happening in your body on any given day.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 md:px-16 mt-10 flex flex-col gap-10">

        {/* CYCLE DETAILS INPUT */}
        <div className="bg-white rounded-3xl p-7 shadow-md border border-pink-100">
          <h2 className="font-serif text-xl text-[#2D1F2E] mb-1">
            Your Cycle Details
          </h2>
          <p className="text-[#A68AB0] text-sm mb-7">
            Fill in your details as accurately as possible. You can update these anytime.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

            {/* PERIOD START */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-[#6B4F72] uppercase tracking-wider">
                First day of last period
              </label>
              <input
                type="date"
                value={periodStart}
                onChange={(e) => { setPeriodStart(e.target.value); setSaved(false) }}
                max={new Date().toISOString().split('T')[0]}
                className="px-4 py-3 rounded-2xl border-2 border-[#FFE4EC] focus:border-[#E8365D] focus:outline-none text-[#2D1F2E] font-medium text-sm"
              />
              <p className="text-xs text-[#A68AB0]">The day you first saw blood</p>
            </div>

            {/* PERIOD DURATION */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-[#6B4F72] uppercase tracking-wider">
                How many days did it last?
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={periodDuration}
                  onChange={(e) => { setPeriodDuration(Number(e.target.value)); setSaved(false) }}
                  className="flex-1 accent-[#E8365D]"
                />
                <span
                  className="w-12 h-10 rounded-xl flex items-center justify-center font-bold text-white text-sm flex-shrink-0"
                  style={{ background: '#E8365D' }}
                >
                  {periodDuration}d
                </span>
              </div>
              <p className="text-xs text-[#A68AB0]">Slide to adjust — currently {periodDuration} days</p>
            </div>

            {/* CYCLE LENGTH */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-[#6B4F72] uppercase tracking-wider">
                Your cycle length
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="21"
                  max="35"
                  value={cycleLength}
                  onChange={(e) => { setCycleLength(Number(e.target.value)); setSaved(false) }}
                  className="flex-1 accent-[#7B3FA0]"
                />
                <span
                  className="w-12 h-10 rounded-xl flex items-center justify-center font-bold text-white text-sm flex-shrink-0"
                  style={{ background: '#7B3FA0' }}
                >
                  {cycleLength}d
                </span>
              </div>
              <p className="text-xs text-[#A68AB0]">Most cycles are 21–35 days</p>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={!periodStart}
            className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl text-white font-semibold text-sm transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg w-full md:w-auto"
            style={{ background: 'linear-gradient(135deg, #E8365D, #7B3FA0)' }}
          >
            {saved ? <CheckCircle2 size={16} /> : <Calendar size={16} />}
            {saved ? 'Cycle Updated ✓' : 'Track My Cycle'}
          </button>

          {saved && (
            <p className="mt-3 text-xs text-[#7B3FA0] font-medium">
              ✓ Your cycle is saved and all pages are personalised to your phase.
            </p>
          )}
        </div>

        {/* ONLY SHOW BELOW IF SAVED */}
        {phase && cycleDay && saved && (
          <>

            {/* CURRENT PHASE HERO */}
            <div
              className="rounded-3xl p-8 shadow-lg relative overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${phase.color}, #7B3FA0)` }}
            >
              <div className="absolute top-[-40px] right-[-40px] w-48 h-48 rounded-full bg-white/10" />
              <div className="absolute bottom-[-30px] left-[-30px] w-32 h-32 rounded-full bg-white/10" />
              <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-4xl">{phase.emoji}</span>
                    <div>
                      <p className="text-white/70 text-xs font-bold uppercase tracking-widest">
                        You are currently in
                      </p>
                      <h2 className="font-serif text-2xl md:text-3xl text-white">
                        {phase.name}
                      </h2>
                    </div>
                  </div>
                  <p className="text-white/80 text-sm leading-relaxed max-w-md">
                    {phase.description}
                  </p>
                </div>
                <div className="flex flex-col items-center bg-white/20 backdrop-blur-sm rounded-2xl px-8 py-5 flex-shrink-0">
                  <span className="text-white/70 text-xs font-bold uppercase tracking-widest mb-1">
                    Cycle Day
                  </span>
                  <span className="font-serif text-6xl text-white font-bold">
                    {cycleDay}
                  </span>
                  <span className="text-white/70 text-xs">of {cycleLength}</span>
                </div>
              </div>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Cycle Day', value: cycleDay, unit: `of ${cycleLength}`, color: phase.color },
                { label: 'Period Length', value: periodDuration, unit: 'days', color: '#E8365D' },
                { label: 'Next Phase In', value: getDaysUntilNextPhase(), unit: 'days', color: '#7B3FA0' },
                { label: 'Period In', value: getDaysUntilPeriod(), unit: 'days', color: '#E8365D' },
              ].map(({ label, value, unit, color }, i) => (
                <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-pink-100">
                  <span className="text-xs font-bold text-[#A68AB0] uppercase tracking-wider block mb-1">
                    {label}
                  </span>
                  <span className="font-serif text-3xl font-bold block" style={{ color }}>
                    {value}
                  </span>
                  <span className="text-xs text-[#A68AB0]">{unit}</span>
                </div>
              ))}
            </div>

            {/* REAL DATE CALENDAR */}
            <div className="bg-white rounded-3xl p-7 shadow-md border border-pink-100">
              <h2 className="font-serif text-xl text-[#2D1F2E] mb-2">
                Your Cycle Calendar
              </h2>
              <p className="text-[#A68AB0] text-sm mb-6">
                Showing real dates based on your cycle starting {new Date(periodStart).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>

              {/* LEGEND */}
              <div className="flex flex-wrap gap-4 mb-6">
                {phaseOrder.map((p) => (
                  <div key={p} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: phases[p].color }} />
                    <span className="text-xs text-[#6B4F72] font-medium">{phases[p].name}</span>
                  </div>
                ))}
              </div>

              {/* CALENDAR GRID */}
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: cycleLength }, (_, i) => {
                  const day = i + 1
                  const dayPhase = getDayPhase(day)
                  const phaseData = phases[dayPhase]
                  const isToday = day === cycleDay
                  const isPast = day < cycleDay

                  return (
                    <div
                      key={day}
                      title={getDayDate(day)}
                      className={`
                        relative flex flex-col items-center justify-center rounded-xl p-1.5 transition-all cursor-default
                        ${isToday ? 'ring-2 ring-offset-1 scale-110 shadow-lg' : ''}
                        ${isPast ? 'opacity-50' : ''}
                      `}
                      style={{
                        background: isToday ? phaseData.color : `${phaseData.color}25`,
                        outlineColor: phaseData.color,
                      }}
                    >
                      <span
                        className="text-[10px] font-bold leading-tight"
                        style={{ color: isToday ? 'white' : phaseData.color }}
                      >
                        {getDayDate(day)}
                      </span>
                      {isToday && (
                        <span className="text-white text-[7px] font-bold mt-0.5 leading-none">
                          TODAY
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* NEXT PHASE BANNER */}
            <div
              className="rounded-2xl px-6 py-4 flex items-center gap-4"
              style={{ background: `${phase.color}15` }}
            >
              <Zap size={20} style={{ color: phase.color }} />
              <p className="text-sm font-medium text-[#2D1F2E]">
                You are entering{' '}
                <span className="font-bold" style={{ color: phase.color }}>
                  {getNextPhaseName()}
                </span>{' '}
                in{' '}
                <span className="font-bold" style={{ color: phase.color }}>
                  {getDaysUntilNextPhase()} days
                </span>.{' '}
                Start preparing now.
              </p>
            </div>

            {/* PHASE BREAKDOWN — PARAGRAPH STYLE */}
            <div>
              <h2 className="font-serif text-2xl text-[#2D1F2E] mb-2">
                Your Phase Breakdown
              </h2>
              <p className="text-[#A68AB0] text-sm mb-8">
                Based on your {cycleLength}-day cycle starting {new Date(periodStart).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
              </p>

              <div className="flex flex-col gap-0">
                {phaseDates.map(({ phase: phaseName, label, dateRange, days }, i) => {
                  const p = phases[phaseName]
                  const isActive = phaseName === currentPhase

                  return (
                    <div
                      key={phaseName}
                      className={`relative flex gap-0 ${i < phaseDates.length - 1 ? 'mb-0' : ''}`}
                    >
                      {/* LEFT TIMELINE */}
                      <div className="flex flex-col items-center mr-5 flex-shrink-0">
                        <div
                          className="w-5 h-5 rounded-full flex-shrink-0 mt-1 shadow-md ring-2 ring-white"
                          style={{ background: isActive ? p.color : `${p.color}60` }}
                        />
                        {i < phaseDates.length - 1 && (
                          <div
                            className="w-0.5 flex-1 min-h-[60px]"
                            style={{ background: `${p.color}30` }}
                          />
                        )}
                      </div>

                      {/* RIGHT CONTENT */}
                      <div className={`flex-1 pb-8 ${isActive ? '' : ''}`}>
                        <div className="flex flex-wrap items-center gap-3 mb-1">
                          <span className="text-lg">{p.emoji}</span>
                          <h3
                            className="font-semibold text-base"
                            style={{ color: isActive ? p.color : '#2D1F2E' }}
                          >
                            {label}
                          </h3>
                          {isActive && (
                            <span
                              className="text-xs font-bold px-2.5 py-1 rounded-full text-white"
                              style={{ background: p.color }}
                            >
                              You are here
                            </span>
                          )}
                        </div>

                        <p className="text-sm font-semibold text-[#A68AB0] mb-1">
                          {dateRange} · {days}
                        </p>

                        <p className="text-sm text-[#6B4F72] leading-relaxed mb-3">
                          {p.description}
                        </p>

                        <p className="text-sm text-[#6B4F72] leading-relaxed">
                          <span className="font-semibold text-[#2D1F2E]">Energy: </span>
                          {p.energy} &nbsp;·&nbsp;
                          <span className="font-semibold text-[#2D1F2E]">Mood: </span>
                          {p.mood} &nbsp;·&nbsp;
                          <span className="font-semibold text-[#2D1F2E]">Best for: </span>
                          {p.doThis.slice(0, 3).join(', ')}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

          </>
        )}
      </div>
    </div>
  )
}