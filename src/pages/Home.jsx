import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, Calendar, BookOpen, Clock, ChevronRight, Heart, CheckCircle2, AlertTriangle } from 'lucide-react'
import { getFromStorage, saveToStorage } from '../utils/storage'
import { getCycleDay, getPhaseFromDay, phases } from '../data/phases'
import { getDailyQuote } from '../data/quotes'
import heroWoman from '../assets/hero-woman.jpg'

export default function Home() {
  const [name, setName] = useState('')
  const [nameInput, setNameInput] = useState('')
  const [cycleDay, setCycleDay] = useState(1)
  const [currentPhase, setCurrentPhase] = useState('follicular')
  const [quote, setQuote] = useState(null)
  const [showNamePrompt, setShowNamePrompt] = useState(false)

  useEffect(() => {
    const savedName = getFromStorage('bloomcycle_name')
    const savedPeriodStart = getFromStorage('bloomcycle_period_start')
    if (!savedName) {
      setShowNamePrompt(true)
    } else {
      setName(savedName)
    }
            if (savedPeriodStart) {
        const savedDuration = getFromStorage('bloomcycle_period_duration') || 4
        const savedLength = getFromStorage('bloomcycle_cycle_length') || 28

        const start = new Date(savedPeriodStart)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        start.setHours(0, 0, 0, 0)
        const diffDays = Math.floor((today - start) / (1000 * 60 * 60 * 24))
        const day = (diffDays % savedLength) + 1

        const ovulationDay = Math.round(savedLength / 2)
        const ovulationEnd = ovulationDay + 1
        let phase = 'luteal'
        if (day <= savedDuration) phase = 'menstrual'
        else if (day < ovulationDay - 1) phase = 'follicular'
        else if (day <= ovulationEnd) phase = 'ovulation'

        setCycleDay(day)
        setCurrentPhase(phase)
        setQuote(getDailyQuote(phase))
        } else {
        setQuote(getDailyQuote('follicular'))
        }
  }, [])

  const handleSaveName = () => {
    if (nameInput.trim()) {
      saveToStorage('bloomcycle_name', nameInput.trim())
      setName(nameInput.trim())
      setShowNamePrompt(false)
    }
  }

  const phase = phases[currentPhase]
  const periodStart = getFromStorage('bloomcycle_period_start')
  const daysUntilNext = periodStart ? 28 - cycleDay : null

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const quickActions = [
    { label: 'My Schedule', icon: Clock, path: '/schedule', color: '#E8365D', bg: '#FFE4EC' },
    { label: 'Journal', icon: BookOpen, path: '/journal', color: '#7B3FA0', bg: '#EDE0F5' },
    { label: 'Cycle Tracker', icon: Calendar, path: '/tracker', color: '#388E3C', bg: '#E8F5E9' },
    { label: 'AI Companion', icon: Sparkles, path: '/ai-companion', color: '#E07B2E', bg: '#FFF3E0' },
  ]

  const pillars = [
    {
      emoji: '🌙',
      title: 'Understand Your Cycle',
      desc: 'Know exactly what phase you are in every single day of the month and what that means for your body, mood, and energy.',
    },
    {
      emoji: '📓',
      title: 'Stay Grounded Daily',
      desc: 'Journal check-ins, phase-aware quotes, and a daily schedule that adapts to where you are in your cycle.',
    },
    {
      emoji: '💜',
      title: 'Navigate the Hard Days',
      desc: 'PMDD and PMS can feel isolating and overwhelming. BloomCycle gives you tools and support for your most difficult days.',
    },
    {
      emoji: '✨',
      title: 'Optimize Your Time',
      desc: 'Your energy, focus, and creativity are not random. Learn to work with your cycle instead of against it.',
    },
  ]

  return (
    <div className="min-h-screen bg-[#FFF8F9]">

      {/* NAME PROMPT MODAL */}
      {showNamePrompt && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
            <div className="text-5xl mb-4 text-center">🌸</div>
            <h2 className="font-serif text-2xl text-[#2D1F2E] text-center mb-2">
              Welcome to BloomCycle
            </h2>
            <p className="text-[#6B4F72] text-center text-sm mb-6 leading-relaxed">
              A safe space built for women with PMDD and PMS. You are not alone, and you are not broken.
            </p>
            <label className="block text-sm font-semibold text-[#6B4F72] mb-2">
              What should we call you?
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              placeholder="Your name..."
              className="w-full px-4 py-3 rounded-2xl border-2 border-[#FFE4EC] focus:border-[#E8365D] focus:outline-none text-[#2D1F2E] font-medium mb-4"
            />
            <button
              onClick={handleSaveName}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#E8365D] to-[#7B3FA0] text-white font-semibold text-base hover:opacity-90 transition-all"
            >
              Let's Begin 🌸
            </button>
          </div>
        </div>
      )}

      {/* ── HERO ── */}
      <section
        className="relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${phase.bg} 0%, #F5EAFD 100%)` }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-0 min-h-[88vh]">

          {/* LEFT — TEXT */}
          <div className="flex-1 px-8 md:px-16 py-16 md:py-0 z-10">

            {/* PHASE BADGE */}
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm text-sm font-semibold mb-6 shadow-sm"
              style={{ color: phase.color }}
            >
              <span className="text-base">{phase.emoji}</span>
              <span>{phase.name}</span>
              {periodStart && (
                <span className="text-[#A68AB0] font-normal">· Day {cycleDay}</span>
              )}
            </div>

            {/* GREETING */}
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#2D1F2E] leading-tight mb-4">
              {getGreeting()},<br />
              <span style={{ color: phase.color }}>
                {name || 'Beautiful'} 🌸
              </span>
            </h1>

            {/* PHASE STATE LINE */}
            <p className="text-sm font-semibold mb-3" style={{ color: phase.color }}>
              {currentPhase === 'luteal' && '🌙 Low energy. Be gentle with yourself today.'}
              {currentPhase === 'follicular' && '🌱 Great time to start, plan and move.'}
              {currentPhase === 'ovulation' && '☀️ High confidence. Connect and lead today.'}
              {currentPhase === 'menstrual' && '🌺 Rest and restore. Slow down today.'}
            </p>

            {/* DESCRIPTION */}
            <p className="text-[#6B4F72] text-base md:text-lg leading-relaxed mb-8 max-w-lg">
              {phase.description}
            </p>

            {/* CTA BUTTONS */}
            <div className="flex flex-wrap gap-3">
              <Link
                to="/tracker"
                className="flex items-center gap-2 px-6 py-3.5 rounded-full text-white font-semibold text-sm transition-all hover:opacity-90 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                style={{ background: `linear-gradient(135deg, ${phase.color}, #7B3FA0)` }}
              >
                <Calendar size={16} />
                {periodStart ? 'View My Cycle' : 'Set Up My Cycle'}
              </Link>
              <Link
                to="/crisis"
                className="flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#7B3FA0] font-semibold text-sm border-2 border-[#EDE0F5] hover:bg-[#EDE0F5] transition-all hover:-translate-y-0.5"
              >
                <Heart size={16} />
                Need Support?
              </Link>
            </div>

            {/* DAYS COUNTER */}
            {daysUntilNext !== null && (
              <p className="mt-6 text-sm text-[#A68AB0] font-medium">
                🗓️ {daysUntilNext} days until your next period
              </p>
            )}
          </div>

          {/* RIGHT — REAL PHOTO */}
          <div className="flex-shrink-0 w-full md:w-[45%] lg:w-[42%] h-[50vh] md:h-[88vh] relative">
            <img
              src={heroWoman}
              alt="Woman in peaceful meditation"
              className="w-full h-full object-cover"
            />
            {/* Gradient fade left edge on desktop */}
            <div
              className="absolute inset-y-0 left-0 w-32 hidden md:block"
              style={{
                background: `linear-gradient(to right, ${phase.bg}, transparent)`
              }}
            />
          </div>
        </div>
      </section>

      {/* ── DAILY QUOTE ── */}
      {quote && (
        <section className="px-6 md:px-16 py-10 max-w-7xl mx-auto">
          <div
            className="rounded-3xl px-8 py-8 flex flex-col md:flex-row items-start md:items-center gap-5 shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${phase.color}15, ${phase.color}30)`
            }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 shadow-md"
              style={{ background: phase.color }}
            >
              ✨
            </div>
            <div className="flex-1">
              <p
                className="text-xs font-bold uppercase tracking-widest mb-2"
                style={{ color: phase.color }}
              >
                Today's Quote · {phase.name}
              </p>
              <p className="font-serif text-[#2D1F2E] text-lg md:text-xl leading-relaxed italic mb-1">
                "{quote.text}"
              </p>
              <p className="text-[#A68AB0] text-sm">{quote.attr}</p>
            </div>
            <Link
              to="/quotes"
              className="flex-shrink-0 flex items-center gap-1 text-sm font-semibold transition-all hover:gap-2"
              style={{ color: phase.color }}
            >
              All Quotes <ChevronRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* ── ABOUT BLOOMCYCLE ── */}
      <section className="px-6 md:px-16 py-16 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <p
            className="text-xs font-bold uppercase tracking-widest mb-3"
            style={{ color: phase.color }}
          >
            What is BloomCycle
          </p>
          <h2 className="font-serif text-3xl md:text-4xl text-[#2D1F2E] leading-tight max-w-3xl mx-auto mb-5">
            Navigate PMDD and PMS with clarity, not confusion
          </h2>
          <p className="text-[#6B4F72] text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            BloomCycle is a tool designed to help women navigate through PMDD and PMS  to optimize their time, understand what is happening in their bodies at any given moment in the month, and find ways to stay grounded through it all.
          </p>
        </div>

        {/* PILLARS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map(({ emoji, title, desc }, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl p-7 border border-pink-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 group"
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-5 shadow-sm group-hover:scale-110 transition-all"
                style={{ background: phase.bg }}
              >
                {emoji}
              </div>
              <h3 className="font-semibold text-[#2D1F2E] text-base mb-3 leading-snug">
                {title}
              </h3>
              <p className="text-[#6B4F72] text-sm leading-relaxed">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── QUICK ACTIONS ── */}
      <section className="px-6 md:px-16 pb-12 max-w-7xl mx-auto">
        <h2 className="font-serif text-2xl md:text-3xl text-[#2D1F2E] mb-7">
          What would you like to do?
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map(({ label, icon: Icon, path, color, bg }) => (
            <Link
              key={path}
              to={path}
              className="flex flex-col items-center gap-4 p-7 rounded-3xl border-2 border-transparent hover:border-current transition-all duration-200 hover:-translate-y-1 hover:shadow-xl group"
              style={{ background: bg, color }}
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white shadow-md group-hover:scale-110 transition-all"
                style={{ color }}
              >
                <Icon size={24} />
              </div>
              <span className="font-semibold text-sm text-center leading-snug">{label}</span>
              <ChevronRight size={14} className="opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </Link>
          ))}
        </div>
      </section>

      {/* ── DO THIS / BE MINDFUL ── */}
      <section className="px-6 md:px-16 pb-16 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-6">

          {/* DO THIS */}
          <div className="bg-white rounded-3xl overflow-hidden shadow-md border border-pink-100">
            {/* Card Header */}
            <div
              className="px-7 py-5 flex items-center gap-3"
              style={{ background: `linear-gradient(135deg, ${phase.color}, #7B3FA0)` }}
            >
              <CheckCircle2 size={22} className="text-white" />
              <div>
                <h3 className="font-semibold text-white text-base">
                  Do This Today
                </h3>
                <p className="text-white/70 text-xs">{phase.name} recommendations</p>
              </div>
            </div>
            {/* Card Body */}
            <div className="px-7 py-5 flex flex-col gap-1">
              {phase.doThis.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 py-3.5 border-b border-[#FFF0F4] last:border-0 group hover:bg-[#FFF8F9] rounded-xl px-2 transition-all cursor-default"
                >
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm"
                    style={{ background: phase.color }}
                  >
                    {i + 1}
                  </div>
                  <span className="text-[#2D1F2E] text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* BE MINDFUL */}
          <div className="bg-white rounded-3xl overflow-hidden shadow-md border border-purple-100">
            {/* Card Header */}
            <div className="px-7 py-5 flex items-center gap-3 bg-gradient-to-r from-[#7B3FA0] to-[#5A2275]">
              <AlertTriangle size={22} className="text-white" />
              <div>
                <h3 className="font-semibold text-white text-base">
                  Be Mindful Of
                </h3>
                <p className="text-white/70 text-xs">Things to watch during {phase.name}</p>
              </div>
            </div>
            {/* Card Body */}
            <div className="px-7 py-5 flex flex-col gap-1">
              {phase.avoidThis.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 py-3.5 border-b border-[#F5EAFD] last:border-0 hover:bg-[#FDF8FF] rounded-xl px-2 transition-all cursor-default"
                >
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm bg-[#7B3FA0]">
                    {i + 1}
                  </div>
                  <span className="text-[#2D1F2E] text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

    </div>
  )
}