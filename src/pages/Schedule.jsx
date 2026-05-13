import { useState, useEffect } from 'react'
import { getFromStorage } from '../utils/storage'
import { phases } from '../data/phases'

const getSchedule = (phase) => {
  const isHard = phase === 'follicular' || phase === 'ovulation'
  const isSoft = phase === 'menstrual' || phase === 'luteal'

  return [
    {
      time: '5:00 AM',
      title: 'Wake Up + Stretch',
      duration: 60,
      emoji: '🌅',
      extras: isHard
        ? ['Full body stretch — hold each position', 'Drink water before anything else']
        : ['5 minutes of deep breathing', 'Set a gentle intention for the day', 'Drink a full glass of warm water'],
    },
    {
      time: '6:00 AM',
      title: 'Commute to Gym',
      duration: 30,
      emoji: '🚗',
      extras: isHard
        ? ['Mental prep — visualize your workout', 'Hype playlist on the way']
        : ['Play calming music on the way', 'Arrive with no pressure on yourself'],
    },
    {
      time: '6:30 AM',
      title: isHard ? 'Gym — Go Hard' : 'Gym — Mindful Movement',
      duration: 150,
      emoji: '🏋️',
      extras: isHard
        ? ['Warm up properly then go all out', 'Track your reps — beat last week', 'High intensity intervals']
        : ['Start with 5 mins breathwork before lifting', 'Lighter weights, mindful movement', 'Hydrate more than usual today'],
    },
    {
      time: '9:00 AM',
      title: 'Back Home — Recovery',
      duration: 30,
      emoji: '🚿',
      extras: isHard
        ? ['High protein breakfast to refuel', 'Coffee or tea and a quiet moment']
        : ['Eat a warm balanced meal — no skipping', 'Quick journal — how does your body feel?'],
    },
    {
      time: '9:30 AM',
      title: 'Career Lockdown Begins',
      duration: 210,
      emoji: '💻',
      extras: isHard
        ? ['Set your most ambitious goal for this session', 'Phone on silent — full focus mode']
        : ['Write your top 3 tasks before starting', 'Slow progress is still progress', 'Breathing break every hour'],
    },
    {
      time: '1:00 PM',
      title: 'Lunch Break',
      duration: 60,
      emoji: '🥗',
      extras: isHard
        ? ['Balanced meal — protein, greens, carbs', 'Get outside for at least 10 minutes']
        : ['Warm herbal tea — chamomile or ginger', 'Mid-day journal check in', 'Short walk outside'],
    },
    {
      time: '2:00 PM',
      title: 'Career Lockdown Continues',
      duration: 120,
      emoji: '💻',
      extras: isHard
        ? ['Good time for calls and collaborations', 'Creative work and problem solving']
        : ['Stick to your task list — do not overcommit', 'Easier tasks — admin and emails'],
    },
    {
      time: '4:00 PM',
      title: 'Career Lockdown Ends',
      duration: 30,
      emoji: '✅',
      extras: ["Write tomorrow's top 3 priorities", 'Turn off work notifications', 'Step away from your desk completely'],
    },
    {
      time: '4:30 PM',
      title: isHard ? 'Evening Run' : 'Evening Walk',
      duration: 45,
      emoji: isHard ? '🏃' : '🚶',
      extras: isHard
        ? ['Hype playlist — make it count', 'Track your pace if you want to push']
        : ['Play something calming', 'Notice 5 things around you — stay present'],
    },
    {
      time: '5:30 PM',
      title: 'Rest + Wind Down',
      duration: 210,
      emoji: '🌿',
      extras: isHard
        ? ['Cook or order something good', 'Rest and enjoy your evening fully']
        : ['Cook a warm nourishing meal', 'Journal your feelings', 'Dim the lights as evening comes'],
    },
    {
      time: '9:00 PM',
      title: 'Night Meditation',
      duration: 20,
      emoji: '🧘',
      extras: isHard
        ? ['Guided meditation — 10 to 20 mins', 'Gratitude — name 3 things from today']
        : ['Body scan meditation tonight', 'End with one self compassion affirmation'],
    },
    {
      time: '9:30 PM',
      title: 'Night Stretch',
      duration: 20,
      emoji: '🌙',
      extras: isHard
        ? ['Focus on hips, shoulders and spine', 'Deep slow breathing throughout']
        : ['Yin yoga poses — hold each for 2 minutes', 'Be extra tender with yourself tonight'],
    },
    {
      time: '10:00 PM',
      title: 'Lights Out',
      duration: 0,
      emoji: '😴',
      extras: ['Phone on do not disturb', 'Keep the room cool and dark'],
    },
  ]
}

export default function Schedule() {
  const [currentPhase, setCurrentPhase] = useState('follicular')
  const [cycleDay, setCycleDay] = useState(null)
  const [completedItems, setCompletedItems] = useState(() => {
  const saved = localStorage.getItem('bloomcycle_completed_schedule')
  return saved ? JSON.parse(saved) : []
})

  useEffect(() => {
    const savedDate = getFromStorage('bloomcycle_period_start')
    const savedDuration = getFromStorage('bloomcycle_period_duration') || 4
    const savedLength = getFromStorage('bloomcycle_cycle_length') || 28

    if (savedDate) {
      const start = new Date(savedDate)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      start.setHours(0, 0, 0, 0)
      const diffDays = Math.floor((today - start) / (1000 * 60 * 60 * 24))
      const day = (diffDays % Number(savedLength)) + 1
      setCycleDay(day)
      const ovulationDay = Math.round(Number(savedLength) / 2)
      const ovulationEnd = ovulationDay + 1
      let phase = 'luteal'
      if (day <= Number(savedDuration)) phase = 'menstrual'
      else if (day < ovulationDay - 1) phase = 'follicular'
      else if (day <= ovulationEnd) phase = 'ovulation'
      setCurrentPhase(phase)
    }

    // Reset completed items every new day
    const lastScheduleDate = localStorage.getItem('bloomcycle_schedule_date')
    const todayString = new Date().toDateString()
    if (lastScheduleDate !== todayString) {
    localStorage.setItem('bloomcycle_schedule_date', todayString)
    localStorage.removeItem('bloomcycle_completed_schedule')
    setCompletedItems([])
}
  }, [])

 const toggleComplete = (index) => {
  setCompletedItems((prev) => {
    const updated = prev.includes(index)
      ? prev.filter((i) => i !== index)
      : [...prev, index]
    localStorage.setItem('bloomcycle_completed_schedule', JSON.stringify(updated))
    return updated
  })
}

  const phase = phases[currentPhase]
  const schedule = getSchedule(currentPhase)
  const isHard = currentPhase === 'follicular' || currentPhase === 'ovulation'
  const completionPercent = Math.round((completedItems.length / schedule.length) * 100)

  const todayFocus = {
    menstrual: 'Today is about showing up gently. Go to the gym but be kind in there. Rest, nourish, and be compassionate with yourself all day.',
    follicular: 'Today is for momentum. Push hard at the gym, lock in deep during your career block, and use your evening energy well.',
    ovulation: 'Today you are at your peak. Go all out at the gym, lead and connect during work, and make the most of your high confidence.',
    luteal: 'Today asks for balance. Show up to the gym with mindfulness, protect your energy during work, and give yourself extra care in the evening.',
  }

  const totalMinutes = schedule.reduce((sum, item) => sum + item.duration, 0)

  return (
    <div
      className="min-h-screen relative pb-20"
        style={{
    background: `linear-gradient(135deg, ${phase.bg} 0%, #F5EAFD 50%, ${phase.bg} 100%)`,
    }}
    >
      {/* FLOATING GLASSMORPHIC NAV STRIP */}
      <div
        className="sticky top-0 z-30 px-6 md:px-16 py-3"
        style={{
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          background: `${phase.color}15`,
          borderBottom: `1px solid ${phase.color}30`,
        }}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: phase.color }}>
              Daily Schedule
            </p>
            <p className="text-sm font-semibold text-[#2D1F2E]">
              {phase.emoji} {phase.name} {cycleDay ? `· Day ${cycleDay}` : ''}
            </p>
          </div>

          {/* PROGRESS BAR */}
          <div className="flex items-center gap-3">
            <div className="w-40 h-2 rounded-full bg-white/40 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${completionPercent}%`,
                  background: `linear-gradient(90deg, ${phase.color}, #7B3FA0)`,
                  boxShadow: `0 0 8px ${phase.color}80`,
                }}
              />
            </div>
            <span className="text-xs font-bold text-[#2D1F2E]">
              {completionPercent}%
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-12 pb-20">

        {/* PAGE HEADER */}
        <div className="mb-12">
          <h1
            className="font-serif mb-3"
            style={{
              fontSize: 'clamp(2.5rem, 6vw, 4rem)',
              lineHeight: 1.1,
              color: '#1A0F2E',
              letterSpacing: '-1px',
            }}
          >
            {isHard ? 'Today — Go Hard 💪' : 'Today — Go Gentle 🌙'}
          </h1>
          <p
            className="text-base leading-relaxed max-w-xl"
            style={{ color: 'rgba(45,31,46,0.65)', fontFamily: "'DM Sans', sans-serif" }}
          >
            {todayFocus[currentPhase]}
          </p>
        </div>

        {/* TIMELINE */}
        <div className="relative flex gap-8">

          {/* VERTICAL RAIL */}
          <div className="relative flex flex-col items-center flex-shrink-0 pt-2">
            <div
              className="absolute top-0 bottom-0 w-px"
              style={{ background: 'rgba(45,31,46,0.15)', left: '50%', transform: 'translateX(-50%)' }}
            />
            {schedule.map((_, index) => {
              const isActive = !completedItems.includes(index) &&
                (index === 0 || completedItems.includes(index - 1))
              const isDone = completedItems.includes(index)

              // Calculate top position proportionally
              const minutesBefore = schedule
                .slice(0, index)
                .reduce((sum, item) => sum + Math.max(item.duration, 30), 0)
              const totalWithMin = schedule.reduce((sum, item) => sum + Math.max(item.duration, 30), 0)
              const topPercent = (minutesBefore / totalWithMin) * 100

              return (
                <div
                  key={index}
                  className="absolute z-10"
                  style={{ top: `${topPercent}%`, transform: 'translateY(-50%)' }}
                >
                  <div
                    className="w-3 h-3 rounded-full border-2 border-white transition-all duration-300"
                    style={{
                      background: isDone ? phase.color : isActive ? phase.color : 'rgba(255,255,255,0.6)',
                      boxShadow: isActive ? `0 0 12px ${phase.color}, 0 0 24px ${phase.color}50` : 'none',
                      transform: isActive ? 'scale(1.4)' : 'scale(1)',
                    }}
                  />
                </div>
              )
            })}
          </div>

          {/* CARDS COLUMN */}
          <div className="flex-1 flex flex-col gap-4">
            {schedule.map((item, index) => {
              const isCompleted = completedItems.includes(index)
              const isActive = !isCompleted && (index === 0 || completedItems.includes(index - 1))
              const minHeight = Math.max(item.duration * 0.6, 80)

              return (
                <div
                  key={index}
                  className="relative rounded-3xl transition-all duration-300"
                  style={{
                    minHeight: `${minHeight}px`,
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    background: isCompleted
                      ? 'rgba(255,255,255,0.15)'
                      : isActive
                      ? 'rgba(255,255,255,0.55)'
                      : 'rgba(255,255,255,0.35)',
                    border: isActive
                      ? `1px solid rgba(255,255,255,0.9)`
                      : '1px solid rgba(255,255,255,0.6)',
                    boxShadow: isActive
                      ? `0 20px 50px rgba(0,0,0,0.08), 0 0 0 1px ${phase.color}20, inset 0 1px 0 rgba(255,255,255,0.8)`
                      : '0 20px 50px rgba(0,0,0,0.05), inset 0 1px 0 rgba(255,255,255,0.6)',
                    opacity: isCompleted ? 0.5 : 1,
                  }}
                >
                  <div className="p-6">

                    {/* TIME + TITLE ROW */}
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        {/* CHECKBOX */}
                        <button
                          onClick={() => toggleComplete(index)}
                          className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-0.5 transition-all hover:scale-110"
                          style={{
                            background: isCompleted ? phase.color : 'rgba(255,255,255,0.6)',
                            border: `2px solid ${isCompleted ? phase.color : 'rgba(45,31,46,0.2)'}`,
                          }}
                        >
                          {isCompleted && (
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                              <path d="M2 5L4 7L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </button>

                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="text-base">{item.emoji}</span>
                            <h3
                              className={`font-semibold text-base ${isCompleted ? 'line-through opacity-50' : ''}`}
                              style={{
                                color: '#1A0F2E',
                                fontFamily: "'DM Sans', sans-serif",
                                letterSpacing: '-0.2px',
                              }}
                            >
                              {item.title}
                            </h3>
                            {isActive && (
                              <span
                                className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                                style={{
                                  background: phase.color,
                                  boxShadow: `0 2px 8px ${phase.color}60`,
                                }}
                              >
                                Now
                              </span>
                            )}
                          </div>

                          {/* DURATION PILL */}
                          {item.duration > 0 && (
                            <span
                              className="text-xs font-medium px-2.5 py-1 rounded-full inline-block mb-3"
                              style={{
                                background: 'rgba(255,255,255,0.5)',
                                color: 'rgba(45,31,46,0.6)',
                                border: '1px solid rgba(255,255,255,0.7)',
                              }}
                            >
                              {item.duration >= 60
                                ? `${Math.floor(item.duration / 60)}h${item.duration % 60 > 0 ? ` ${item.duration % 60}m` : ''}`
                                : `${item.duration}m`}
                            </span>
                          )}

                          {/* BULLET POINTS */}
                          <ul className="flex flex-col gap-1.5">
                            {item.extras.map((extra, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 text-sm"
                                style={{ color: 'rgba(45,31,46,0.65)' }}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                                  style={{ background: phase.color, opacity: 0.7 }}
                                />
                                {extra}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* TIME STAMP */}
                      <span
                        className="text-xs font-bold flex-shrink-0"
                        style={{
                          color: 'rgba(45,31,46,0.4)',
                          fontFamily: "'DM Sans', sans-serif",
                          letterSpacing: '0.5px',
                        }}
                      >
                        {item.time}
                      </span>
                    </div>
                  </div>

                  {/* ACTIVE GLOW STRIP AT TOP OF CARD */}
                  {isActive && (
                    <div
                      className="absolute top-0 left-6 right-6 h-0.5 rounded-full"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${phase.color}, transparent)`,
                        boxShadow: `0 0 8px ${phase.color}`,
                      }}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}