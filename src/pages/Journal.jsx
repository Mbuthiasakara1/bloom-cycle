import { useState, useEffect } from 'react'
import { getFromStorage, saveToStorage } from '../utils/storage'
import { phases } from '../data/phases'
import { ChevronRight } from 'lucide-react'

const getPhaseFromStorage = () => {
  const savedDate = getFromStorage('bloomcycle_period_start')
  const savedDuration = getFromStorage('bloomcycle_period_duration') || 4
  const savedLength = getFromStorage('bloomcycle_cycle_length') || 28
  if (!savedDate) return 'follicular'
  const start = new Date(savedDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  start.setHours(0, 0, 0, 0)
  const diffDays = Math.floor((today - start) / (1000 * 60 * 60 * 24))
  const day = (diffDays % Number(savedLength)) + 1
  const ovulationDay = Math.round(Number(savedLength) / 2)
  const ovulationEnd = ovulationDay + 1
  if (day <= Number(savedDuration)) return 'menstrual'
  if (day < ovulationDay - 1) return 'follicular'
  if (day <= ovulationEnd) return 'ovulation'
  return 'luteal'
}

const getCycleDayFromStorage = () => {
  const savedDate = getFromStorage('bloomcycle_period_start')
  const savedLength = getFromStorage('bloomcycle_cycle_length') || 28
  if (!savedDate) return null
  const start = new Date(savedDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  start.setHours(0, 0, 0, 0)
  const diffDays = Math.floor((today - start) / (1000 * 60 * 60 * 24))
  return (diffDays % Number(savedLength)) + 1
}

const bodySymptoms = [
  'Energized', 'Clear-minded', 'Motivated', 'Calm',
  'Bloated', 'Tender', 'Anxious', 'Irritable', 'Cramps', 'Tense',
]

const moods = ['Great', 'Okay', 'Meh', 'Low']

const moodColors = {
  Great: { bg: '#E8F5E9', color: '#388E3C', border: '#388E3C' },
  Okay: { bg: '#FFF3E0', color: '#E07B2E', border: '#E07B2E' },
  Meh: { bg: '#EDE0F5', color: '#7B3FA0', border: '#7B3FA0' },
  Low: { bg: '#FFE4EC', color: '#E8365D', border: '#E8365D' },
}

const checkIns = [
  { key: 'morning', label: 'Morning', time: '5:00 AM' },
  { key: 'lunch', label: 'Lunch', time: '1:00 PM' },
  { key: 'evening', label: 'Evening', time: '9:00 PM' },
]

const phasePrompts = {
  menstrual: {
    morning: 'What does your body need most from you today?',
    lunch: 'How are you honouring your need for rest so far?',
    evening: 'What can you release before you sleep tonight?',
  },
  follicular: {
    morning: 'What are you most excited to start or pursue today?',
    lunch: 'What has felt most energizing so far today?',
    evening: 'What progress are you proud of from today?',
  },
  ovulation: {
    morning: 'Where do you feel most confident and powerful today?',
    lunch: 'How have you shown up fully for yourself today?',
    evening: 'What connection or moment made today meaningful?',
  },
  luteal: {
    morning: 'What feels heavy today and how can you be gentle with yourself?',
    lunch: 'What do you need right now that you have not given yourself yet?',
    evening: 'What felt hard today and what got you through it?',
  },
}

const starterLines = {
  menstrual: {
    morning: 'Today my body is asking for...\nI am allowing myself to...\nOne thing I release today is...',
    lunch: 'So far today I have been gentle by...\nWhat I still need is...\nI am grateful for...',
    evening: 'Today was hard because...\nWhat helped me through it was...\nBefore I sleep I release...',
  },
  follicular: {
    morning: 'Today felt easier when...\nI noticed my energy shift when...\nRight now I need...',
    lunch: 'What energized me most today was...\nI am proud that I...\nThis afternoon I want to...',
    evening: 'Today I started...\nI surprised myself by...\nTomorrow I want to continue...',
  },
  ovulation: {
    morning: 'Today I feel powerful because...\nI want to connect with...\nMy intention today is...',
    lunch: 'I showed up for myself today by...\nI felt most alive when...\nI want to say yes to...',
    evening: 'Today was meaningful because...\nI connected with...\nI am proud of...',
  },
  luteal: {
    morning: 'Today feels heavy because...\nI will be gentle with myself by...\nWhat I truly need today is...',
    lunch: 'So far today has been...\nWhat I need right now is...\nOne small act of care I can do is...',
    evening: 'Today was hard because...\nWhat got me through was...\nI want to tell myself...',
  },
}

const promptPacks = [
  { key: 'reflection', label: 'Reflection', desc: 'Who am I becoming?', phases: ['all'] },
  { key: 'mindfulness', label: 'Mindfulness', desc: 'Ground yourself now', phases: ['all'] },
  { key: 'self-compassion', label: 'Self-compassion', desc: 'Be gentle with you', phases: ['luteal', 'menstrual'] },
  { key: 'creativity', label: 'Creativity', desc: 'What wants to emerge?', phases: ['follicular', 'ovulation'] },
  { key: 'body', label: 'Body & health', desc: 'Listen within', phases: ['all'] },
  { key: 'career', label: 'Career & focus', desc: 'Work with your energy', phases: ['follicular', 'ovulation'] },
  { key: 'relationships', label: 'Relationships', desc: 'How do I show up?', phases: ['all'] },
  { key: 'hard-days', label: 'Hard days', desc: 'For when it is heavy', phases: ['luteal', 'menstrual'] },
  { key: 'gratitude', label: 'Gratitude', desc: 'What is still good?', phases: ['all'] },
]

const packPrompts = {
  reflection: [
    'What decision most shaped who I am today?',
    'What does happiness mean to me right now?',
    'What am I holding onto that no longer serves me?',
    'What am I proud of accomplishing this year?',
    'What can I forgive myself for?',
    'How do I handle failure?',
    'How do I define success for myself?',
    'How do I want to grow in the next year?',
    'What recurring thought have I noticed lately?',
    'What brings me a sense of peace?',
  ],
  mindfulness: [
    'How am I feeling right now, honestly?',
    'What am I noticing in my body right now?',
    'What is my breath like in this moment?',
    'Where is my body holding tension?',
    'What thoughts am I observing right now?',
    'What emotions are present that I have not named?',
    'What can I let go of today?',
    'What small action brings me into the present moment?',
    'What does silence offer me right now?',
    'What am I grateful for in this exact moment?',
  ],
  'self-compassion': [
    'What would I say to a friend feeling what I feel right now?',
    'What do I need to hear today that no one is saying?',
    'What am I being too hard on myself about?',
    'How can I show myself kindness in the next hour?',
    'What is one thing I am doing well that I keep ignoring?',
    'What would it mean to fully accept where I am today?',
    'What part of myself needs the most gentleness right now?',
    'What pressure can I release from myself today?',
    'What does resting without guilt look like for me?',
    'What do I deserve that I am not giving myself?',
  ],
  creativity: [
    'What idea keeps coming back to me?',
    'What would I create if I knew it could not fail?',
    'What does my most alive self look like?',
    'What have I been curious about lately?',
    'What would I do with one completely free day?',
    'What story am I telling myself that I want to rewrite?',
    'What does my gut say about the decision I have been avoiding?',
    'What new thing do I want to try this cycle?',
    'Where do I feel most creative?',
    'What would I start if I stopped waiting to feel ready?',
  ],
  body: [
    'What is my body asking for that I have been ignoring?',
    'How have I been nourishing myself this week?',
    'What movement feels good to my body right now?',
    'Where do I feel most at home in my body?',
    'What does my body do well that I never thank it for?',
    'How has my energy shifted this cycle?',
    'What does rest feel like in my body?',
    'What physical sensation am I noticing today?',
    'How can I honour my body today?',
    'What does my body need that I keep putting off?',
  ],
  career: [
    'What am I building that excites me?',
    'What work feels most aligned with who I am?',
    'What would I do differently in my career if fear was gone?',
    'What have I accomplished this week that I have not acknowledged?',
    'What is one thing I can do today to move forward?',
    'What drains my energy at work and what fills it?',
    'What does success look like for me this month?',
    'What skill do I want to develop next?',
    'What boundary do I need to set to protect my focus?',
    'What would my most productive self do today?',
  ],
  relationships: [
    'Who in my life makes me feel most seen?',
    'What relationship needs more of my attention right now?',
    'How has PMDD affected how I show up for the people I love?',
    'What do I need from my relationships that I have not asked for?',
    'Who do I need to forgive, including myself?',
    'How can I show love to someone today?',
    'What boundary do I need to set in a relationship?',
    'How do I want to be remembered by the people I love?',
    'What relationship pattern do I want to change?',
    'Who deserves a message from me today?',
  ],
  'hard-days': [
    'What is the heaviest thing I am carrying right now?',
    'What would help me get through just this hour?',
    'What is one small thing I can do to care for myself right now?',
    'What am I feeling that I have not let myself name?',
    'This feeling is temporary. What will I do when it passes?',
    'Who can I reach out to today?',
    'What has helped me through hard days before?',
    'What do I need to hear right now?',
    'What would I tell myself if I were watching from outside?',
    'What is still good, even in this moment?',
  ],
  gratitude: [
    'What moment from today am I grateful for?',
    'Who made my life easier this week?',
    'What about my body am I grateful for today?',
    'What small pleasure did I experience today?',
    'What challenge am I grateful for because of what it taught me?',
    'What about my cycle phase am I finding beauty in?',
    'What do I take for granted that I want to appreciate more?',
    'What opportunity am I grateful to have?',
    'What about my home or space am I grateful for?',
    'What is one thing that went right today?',
  ],
}

const getTodayKey = () => new Date().toISOString().split('T')[0]

export default function Journal() {
  const [currentPhase, setCurrentPhase] = useState('follicular')
  const [cycleDay, setCycleDay] = useState(null)
  const [activeCheckIn, setActiveCheckIn] = useState('morning')
  const [savedSections, setSavedSections] = useState({ morning: false, lunch: false, evening: false })
  const [entries, setEntries] = useState({
    morning: { mood: '', symptoms: [], note: '' },
    lunch: { mood: '', symptoms: [], note: '' },
    evening: { mood: '', symptoms: [], note: '' },
  })
  const [moodHistory, setMoodHistory] = useState([])
  const [recentEntries, setRecentEntries] = useState([])
  const [activePack, setActivePack] = useState(null)
  const [activePrompt, setActivePrompt] = useState(null)
  const [promptNote, setPromptNote] = useState('')
  const [promptSaved, setPromptSaved] = useState(false)

  useEffect(() => {
    const phase = getPhaseFromStorage()
    const day = getCycleDayFromStorage()
    setCurrentPhase(phase)
    setCycleDay(day)

    const todayKey = getTodayKey()
    const allEntries = getFromStorage('bloomcycle_journal_entries') || {}

    if (allEntries[todayKey]) {
      setEntries(allEntries[todayKey].data)
      setSavedSections(allEntries[todayKey].saved || { morning: false, lunch: false, evening: false })
      const saved = allEntries[todayKey].saved || {}
      if (saved.morning && !saved.lunch) setActiveCheckIn('lunch')
      else if (saved.lunch && !saved.evening) setActiveCheckIn('evening')
      else if (saved.evening) setActiveCheckIn('evening')
    }

    // Mood history last 7 days
    const savedDate = getFromStorage('bloomcycle_period_start')
    const savedDuration = getFromStorage('bloomcycle_period_duration') || 4
    const savedLength = getFromStorage('bloomcycle_cycle_length') || 28
    const history = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().split('T')[0]
      const entry = allEntries[key]
      let entryPhase = 'follicular'
      if (savedDate) {
        const start = new Date(savedDate)
        const target = new Date(key)
        start.setHours(0, 0, 0, 0)
        target.setHours(0, 0, 0, 0)
        const diff = Math.floor((target - start) / (1000 * 60 * 60 * 24))
        const dy = ((diff % Number(savedLength)) + Number(savedLength)) % Number(savedLength) + 1
        const ovDay = Math.round(Number(savedLength) / 2)
        if (dy <= Number(savedDuration)) entryPhase = 'menstrual'
        else if (dy < ovDay - 1) entryPhase = 'follicular'
        else if (dy <= ovDay + 1) entryPhase = 'ovulation'
        else entryPhase = 'luteal'
      }
      const mood = entry?.data?.evening?.mood || entry?.data?.lunch?.mood || entry?.data?.morning?.mood || null
      history.push({
        label: i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' }),
        mood,
        phase: entryPhase,
        isToday: i === 0,
      })
    }
    setMoodHistory(history)

    // Recent entries
    const past = []
    for (let i = 1; i <= 5; i++) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().split('T')[0]
      const entry = allEntries[key]
      if (entry) {
        past.push({
          date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          phase: entry.phase || 'follicular',
          cycleDay: entry.cycleDay,
          mood: entry.data?.evening?.mood || entry.data?.lunch?.mood || entry.data?.morning?.mood,
          note: entry.data?.evening?.note || entry.data?.lunch?.note || entry.data?.morning?.note,
          symptoms: [
            ...(entry.data?.morning?.symptoms || []),
            ...(entry.data?.lunch?.symptoms || []),
            ...(entry.data?.evening?.symptoms || []),
          ].filter((v, i, a) => a.indexOf(v) === i).slice(0, 3),
        })
      }
    }
    setRecentEntries(past)
  }, [])

  const phase = phases[currentPhase]
  const completedCount = Object.values(savedSections).filter(Boolean).length

  const updateEntry = (section, field, value) => {
    setEntries((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }))
  }

  const toggleSymptom = (section, symptom) => {
    setEntries((prev) => {
      const current = prev[section].symptoms
      const updated = current.includes(symptom)
        ? current.filter((s) => s !== symptom)
        : [...current, symptom]
      return { ...prev, [section]: { ...prev[section], symptoms: updated } }
    })
  }

  const saveSection = (section) => {
    const todayKey = getTodayKey()
    const allEntries = getFromStorage('bloomcycle_journal_entries') || {}
    const newSaved = { ...savedSections, [section]: true }
    allEntries[todayKey] = { date: todayKey, phase: currentPhase, cycleDay, data: entries, saved: newSaved }
    saveToStorage('bloomcycle_journal_entries', allEntries)
    setSavedSections(newSaved)
    if (section === 'morning') setActiveCheckIn('lunch')
    else if (section === 'lunch') setActiveCheckIn('evening')
  }

  const skipSection = (section) => {
    if (section === 'morning') setActiveCheckIn('lunch')
    else if (section === 'lunch') setActiveCheckIn('evening')
  }

  const savePromptEntry = () => {
    if (!promptNote.trim()) return
    const todayKey = getTodayKey()
    const allEntries = getFromStorage('bloomcycle_journal_entries') || {}
    if (!allEntries[todayKey]) {
      allEntries[todayKey] = { date: todayKey, phase: currentPhase, cycleDay, data: entries, saved: savedSections }
    }
    allEntries[todayKey].promptEntries = allEntries[todayKey].promptEntries || []
    allEntries[todayKey].promptEntries.push({
      pack: activePack,
      prompt: activePrompt,
      note: promptNote,
      time: new Date().toISOString(),
    })
    saveToStorage('bloomcycle_journal_entries', allEntries)
    setPromptSaved(true)
    setTimeout(() => {
      setActivePack(null)
      setActivePrompt(null)
      setPromptNote('')
      setPromptSaved(false)
    }, 1500)
  }

  const recommendedPack = currentPhase === 'luteal' || currentPhase === 'menstrual'
    ? 'self-compassion'
    : 'creativity'

  return (
    <div className="min-h-screen" style={{ background: '#FFF8F9' }}>

      {/* TOP BAR */}
      <div className="px-6 md:px-12 py-4 flex items-center justify-between" style={{ background: '#1A0F2E' }}>
        <div className="flex items-center gap-5">
          <p className="text-sm text-white font-medium">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <div className="w-px h-4" style={{ background: 'rgba(255,255,255,0.2)' }} />
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ background: phase.color }} />
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>
              {phase.name} {cycleDay ? `· Day ${cycleDay}` : ''}
            </p>
          </div>
        </div>
        <p className="text-xs font-semibold" style={{ color: 'rgba(255,255,255,0.4)', letterSpacing: '2px' }}>
          CHECK-INS {completedCount}/3
        </p>
      </div>

      {/* PROMPT PACK OPEN STATE */}
      {activePack && (
        <div className="fixed inset-0 z-50 flex" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="ml-auto w-full max-w-2xl bg-white h-full overflow-y-auto">
            <div className="px-8 py-6 flex items-center justify-between" style={{ borderBottom: `1px solid ${phase.color}20` }}>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: phase.color }}>
                  {promptPacks.find(p => p.key === activePack)?.label}
                </p>
                <h2 className="font-serif text-2xl text-[#1A0F2E]" style={{ fontWeight: 400 }}>
                  {promptPacks.find(p => p.key === activePack)?.desc}
                </h2>
              </div>
              <button onClick={() => { setActivePack(null); setActivePrompt(null); setPromptNote('') }}
                className="text-sm text-[#A68AB0] hover:text-[#1A0F2E] transition-all">
                Close ×
              </button>
            </div>

            {!activePrompt ? (
              <div className="px-8 py-6">
                <p className="text-xs text-[#A68AB0] mb-5">Pick a prompt to write about</p>
                <div className="flex flex-col gap-0">
                  {(packPrompts[activePack] || []).map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => setActivePrompt(prompt)}
                      className="flex items-center justify-between py-4 text-left transition-all hover:bg-[#FFF8F9] px-2 rounded-xl"
                      style={{ borderBottom: i < packPrompts[activePack].length - 1 ? `1px solid ${phase.color}15` : 'none' }}
                    >
                      <p className="text-sm text-[#2D1F2E] leading-relaxed pr-4">{prompt}</p>
                      <ChevronRight size={16} style={{ color: phase.color, flexShrink: 0 }} />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-8 py-6">
                <button onClick={() => setActivePrompt(null)}
                  className="text-xs text-[#A68AB0] mb-5 hover:text-[#1A0F2E] transition-all flex items-center gap-1">
                  ← Back to prompts
                </button>
                <p className="font-serif text-xl text-[#1A0F2E] italic mb-6 leading-relaxed" style={{ fontWeight: 400 }}>
                  "{activePrompt}"
                </p>
                <textarea
                  value={promptNote}
                  onChange={(e) => setPromptNote(e.target.value)}
                  placeholder="Write freely here..."
                  rows={8}
                  className="w-full px-4 py-3 rounded-2xl text-sm leading-relaxed resize-none focus:outline-none mb-4"
                  style={{ border: `2px solid ${phase.color}30`, background: '#FFF8F9' }}
                  onFocus={(e) => e.target.style.borderColor = phase.color}
                  onBlur={(e) => e.target.style.borderColor = `${phase.color}30`}
                />
                <p className="text-xs text-[#A68AB0] mb-5">No pressure. Just a few words are enough.</p>
                {promptSaved ? (
                  <div className="py-3 px-6 rounded-2xl text-sm font-semibold text-center" style={{ background: `${phase.color}15`, color: phase.color }}>
                    Saved ✓
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <button onClick={savePromptEntry}
                      className="px-6 py-3 rounded-2xl text-white text-sm font-semibold transition-all hover:opacity-90"
                      style={{ background: `linear-gradient(135deg, ${phase.color}, #7B3FA0)` }}>
                      Save entry
                    </button>
                    <button onClick={() => { setActivePrompt(null); setPromptNote('') }}
                      className="px-6 py-3 rounded-2xl text-sm font-semibold transition-all"
                      style={{ background: `${phase.color}10`, color: phase.color }}>
                      Skip
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MAIN LAYOUT */}
      <div className="flex min-h-screen">

        {/* LEFT SIDEBAR */}
        <div className="hidden md:flex flex-col w-72 flex-shrink-0 border-r px-6 py-8 gap-8"
          style={{ borderColor: `${phase.color}20`, background: 'white' }}>

          {/* PHASE */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: phase.color }}>
              {phase.name}
            </p>
            <p className="font-serif text-xl text-[#1A0F2E] mb-1" style={{ fontWeight: 400 }}>
              Day {cycleDay || '—'}
            </p>
            <p className="text-xs text-[#A68AB0] leading-relaxed">{phase.description}</p>
          </div>

          <div style={{ height: '1px', background: `${phase.color}20` }} />

          {/* 7 DAY MOOD */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: phase.color }}>
              Last 7 days
            </p>
            <div className="flex flex-col gap-2">
              {moodHistory.map(({ label, mood, phase: entryPhase, isToday }, i) => {
                const ep = phases[entryPhase]
                const moodCol = mood ? moodColors[mood] : null
                return (
                  <div key={i} className="flex items-center gap-3">
                    <p className="text-xs font-medium w-10 flex-shrink-0"
                      style={{ color: isToday ? phase.color : '#A68AB0' }}>
                      {label}
                    </p>
                    <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: `${ep.color}20` }}>
                      {mood && (
                        <div className="h-full rounded-full" style={{
                          width: mood === 'Great' ? '100%' : mood === 'Okay' ? '70%' : mood === 'Meh' ? '40%' : '15%',
                          background: ep.color,
                        }} />
                      )}
                    </div>
                    {mood ? (
                      <div className="px-2 py-0.5 rounded-full text-center flex-shrink-0"
                        style={{ background: moodCol?.bg, minWidth: '44px' }}>
                        <p className="text-xs font-semibold" style={{ color: moodCol?.color }}>{mood}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#D1B8DC] flex-shrink-0" style={{ minWidth: '44px' }}>—</p>
                    )}
                  </div>
                )
              })}
            </div>
            {moodHistory.filter(d => d.mood).length >= 3 && (
              <p className="text-xs text-[#A68AB0] mt-4 italic leading-relaxed"
                style={{ borderTop: `1px solid ${phase.color}15`, paddingTop: '12px' }}>
                {currentPhase === 'follicular' || currentPhase === 'ovulation'
                  ? 'Your mood lifted when your phase shifted.'
                  : 'The hard days are part of the cycle. They pass.'}
              </p>
            )}
          </div>

          <div style={{ height: '1px', background: `${phase.color}20` }} />

          {/* RECENT ENTRIES */}
          {recentEntries.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: phase.color }}>
                Recent entries
              </p>
              <div className="flex flex-col gap-0">
                {recentEntries.map((entry, i) => {
                  const ep = phases[entry.phase] || phase
                  const mc = entry.mood ? moodColors[entry.mood] : null
                  return (
                    <div key={i} className="py-3" style={{ borderBottom: i < recentEntries.length - 1 ? `1px solid ${phase.color}10` : 'none' }}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: ep.color }} />
                          <p className="text-xs font-semibold text-[#1A0F2E]">
                            {entry.date} · Day {entry.cycleDay}
                          </p>
                        </div>
                        {entry.mood && (
                          <div className="px-2 py-0.5 rounded-full" style={{ background: mc?.bg }}>
                            <p className="text-xs font-semibold" style={{ color: mc?.color }}>{entry.mood}</p>
                          </div>
                        )}
                      </div>
                      {entry.symptoms.length > 0 && (
                        <p className="text-xs text-[#A68AB0] pl-3.5 mb-0.5">{entry.symptoms.join(' · ')}</p>
                      )}
                      {entry.note && (
                        <p className="text-xs text-[#A68AB0] pl-3.5 italic leading-relaxed line-clamp-1">"{entry.note}"</p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* MAIN CONTENT */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-2xl px-6 md:px-12 py-10">

            {/* CHECK-IN SECTION */}
            {checkIns.map(({ key, label, time }) => {
              const isSaved = savedSections[key]
              const isActive = activeCheckIn === key && !isSaved
              const isLocked = !isSaved && activeCheckIn !== key
              const entry = entries[key]
              const prompt = phasePrompts[currentPhase]?.[key]
              const starter = starterLines[currentPhase]?.[key]

              if (isSaved) {
                return (
                  <div key={key} className="mb-8 pb-8" style={{ borderBottom: `1px solid ${phase.color}15` }}>
                    <div className="flex items-start gap-6">
                      <div className="flex-shrink-0 pt-1">
                        <p className="text-xs text-[#A68AB0]">{time}</p>
                        <p className="text-sm font-semibold text-[#1A0F2E] mt-0.5">{label}</p>
                        <div className="mt-2 px-2 py-0.5 rounded-full inline-block" style={{ background: phase.color }}>
                          <p className="text-xs text-white font-semibold">Saved</p>
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex gap-2 flex-wrap mb-3">
                          {entry.mood && (
                            <div className="px-3 py-1 rounded-full text-xs font-semibold"
                              style={{ background: moodColors[entry.mood]?.bg, color: moodColors[entry.mood]?.color }}>
                              {entry.mood}
                            </div>
                          )}
                          {entry.symptoms.map(s => (
                            <div key={s} className="px-3 py-1 rounded-full text-xs"
                              style={{ background: `${phase.color}12`, color: phase.color }}>
                              {s}
                            </div>
                          ))}
                        </div>
                        {entry.note && (
                          <p className="text-sm text-[#6B4F72] italic leading-relaxed pl-3"
                            style={{ borderLeft: `2px solid ${phase.color}` }}>
                            "{entry.note}"
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )
              }

              if (isLocked) {
                return (
                  <div key={key} className="mb-8 pb-8 opacity-30" style={{ borderBottom: `1px solid ${phase.color}15` }}>
                    <div className="flex items-start gap-6">
                      <div className="flex-shrink-0">
                        <p className="text-xs text-[#A68AB0]">{time}</p>
                        <p className="text-sm font-semibold text-[#1A0F2E] mt-0.5">{label}</p>
                      </div>
                      <p className="text-sm text-[#A68AB0] italic mt-0.5">{prompt}</p>
                    </div>
                  </div>
                )
              }

              return (
                <div key={key} className="mb-10">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2 h-2 rounded-full" style={{ background: phase.color }} />
                    <p className="text-xs font-bold uppercase tracking-widest" style={{ color: phase.color }}>
                      {label} · {time} · Now
                    </p>
                  </div>

                  <h1 className="font-serif text-3xl md:text-4xl text-[#1A0F2E] mb-3" style={{ fontWeight: 400, letterSpacing: '-0.5px' }}>
                    How are you feeling today?
                  </h1>

                  {prompt && (
                    <p className="text-sm text-[#6B4F72] italic mb-7 leading-relaxed">
                      {phase.emoji} {prompt}
                    </p>
                  )}

                  {/* MOOD */}
                  <div className="flex items-center gap-3 mb-5 flex-wrap">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#A68AB0] w-12 flex-shrink-0">Mood</p>
                    {moods.map((mood) => (
                      <button key={mood} onClick={() => updateEntry(key, 'mood', mood)}
                        className="px-4 py-2 rounded-full text-sm font-semibold transition-all border-2"
                        style={{
                          borderColor: entry.mood === mood ? moodColors[mood].color : `${phase.color}20`,
                          background: entry.mood === mood ? moodColors[mood].bg : 'white',
                          color: entry.mood === mood ? moodColors[mood].color : '#A68AB0',
                        }}>
                        {mood}
                      </button>
                    ))}
                  </div>

                  {/* BODY */}
                  <div className="flex items-start gap-3 mb-7 flex-wrap">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#A68AB0] w-12 flex-shrink-0 mt-2">Body</p>
                    <div className="flex flex-wrap gap-2">
                      {bodySymptoms.map((symptom) => {
                        const selected = entry.symptoms.includes(symptom)
                        return (
                          <button key={symptom} onClick={() => toggleSymptom(key, symptom)}
                            className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all border"
                            style={{
                              borderColor: selected ? phase.color : `${phase.color}25`,
                              background: selected ? `${phase.color}12` : 'white',
                              color: selected ? phase.color : '#A68AB0',
                            }}>
                            {symptom}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* WRITE AREA */}
                  <div className="mb-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#A68AB0] mb-3">Journal entry</p>
                    <textarea
                      value={entry.note}
                      onChange={(e) => updateEntry(key, 'note', e.target.value)}
                      placeholder={starter || 'Write freely here...'}
                      rows={6}
                      className="w-full px-4 py-4 rounded-2xl text-sm leading-relaxed resize-none focus:outline-none"
                      style={{
                        border: `1.5px solid ${phase.color}25`,
                        background: '#FFF8F9',
                        color: '#2D1F2E',
                      }}
                      onFocus={(e) => e.target.style.borderColor = phase.color}
                      onBlur={(e) => e.target.style.borderColor = `${phase.color}25`}
                    />
                    <p className="text-xs text-[#A68AB0] mt-2">No pressure. Just a few words are enough.</p>
                  </div>

                  {/* ACTIONS */}
                  <div className="flex gap-3 mt-5">
                    <button onClick={() => saveSection(key)} disabled={!entry.mood}
                      className="px-6 py-3 rounded-2xl text-white text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                      style={{ background: `linear-gradient(135deg, ${phase.color}, #7B3FA0)` }}>
                      Save check-in
                    </button>
                    {key !== 'evening' && (
                      <button onClick={() => skipSection(key)}
                        className="px-6 py-3 rounded-2xl text-sm font-semibold transition-all"
                        style={{ background: `${phase.color}10`, color: phase.color }}>
                        Skip →
                      </button>
                    )}
                  </div>
                </div>
              )
            })}

            {/* PROMPT PACKS */}
            <div className="mt-4 pt-8" style={{ borderTop: `1px solid ${phase.color}20` }}>
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: phase.color }}>
                Go deeper · Prompt packs
              </p>
              <p className="text-sm text-[#A68AB0] mb-6 leading-relaxed">
                Pick a theme and write freely. Saved to your journal with today's date and phase.
              </p>

              {/* RECOMMENDED */}
              <button onClick={() => setActivePack(recommendedPack)}
                className="w-full text-left rounded-2xl p-5 mb-5 transition-all hover:opacity-90"
                style={{ background: '#1A0F2E' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: phase.color }}>
                      Recommended for {phase.name}
                    </p>
                    <p className="font-serif text-xl text-white mb-1" style={{ fontWeight: 400 }}>
                      {promptPacks.find(p => p.key === recommendedPack)?.label}
                    </p>
                    <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
                      {promptPacks.find(p => p.key === recommendedPack)?.desc}
                    </p>
                  </div>
                  <ChevronRight size={20} color="white" style={{ opacity: 0.5 }} />
                </div>
              </button>

              {/* PACK GRID */}
              <div className="grid grid-cols-3 gap-px rounded-2xl overflow-hidden"
                style={{ background: `${phase.color}20`, border: `1px solid ${phase.color}20` }}>
                {promptPacks.filter(p => p.key !== recommendedPack).map((pack) => (
                  <button key={pack.key} onClick={() => setActivePack(pack.key)}
                    className="text-left p-4 transition-all hover:bg-[#FFF0F4]"
                    style={{ background: 'white' }}>
                    <p className="text-sm font-semibold text-[#1A0F2E] mb-0.5">{pack.label}</p>
                    <p className="text-xs text-[#A68AB0]">{pack.desc}</p>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}