import { useState, useEffect } from 'react'
import { Plus, X, Clock, Check } from 'lucide-react'
import { getFromStorage, saveToStorage } from '../utils/storage'

const CATEGORIES = ['Morning', 'Movement', 'Work', 'Personal', 'Evening']

const DEFAULT_HABITS = ['Water', 'Supplements', 'Movement', 'Journal']

const PHASE_COLORS = {
  menstrual:  { primary: '#E8365D', bg: '#FFF0F3', soft: '#FFE4EC' },
  follicular: { primary: '#388E3C', bg: '#F0F7F0', soft: '#E8F5E9' },
  ovulation:  { primary: '#E07B2E', bg: '#FFF5EE', soft: '#FFF3E0' },
  luteal:     { primary: '#7B3FA0', bg: '#F5F0FA', soft: '#EDE0F5' },
}

const getPhaseFromStorage = () => {
  const savedDate     = getFromStorage('bloomcycle_period_start')
  const savedDuration = getFromStorage('bloomcycle_period_duration') || 4
  const savedLength   = getFromStorage('bloomcycle_cycle_length') || 28
  if (!savedDate) return 'follicular'
  const start    = new Date(savedDate)
  const today    = new Date()
  today.setHours(0, 0, 0, 0)
  start.setHours(0, 0, 0, 0)
  const diffDays     = Math.floor((today - start) / (1000 * 60 * 60 * 24))
  const day          = (diffDays % Number(savedLength)) + 1
  const ovulationDay = Math.round(Number(savedLength) / 2)
  if (day <= Number(savedDuration))       return 'menstrual'
  if (day < ovulationDay - 1)             return 'follicular'
  if (day <= ovulationDay + 1)            return 'ovulation'
  return 'luteal'
}

const formatDisplayTime = (time24) => {
  if (!time24) return ''
  const [h, m]  = time24.split(':')
  const hour    = parseInt(h)
  const ampm    = hour >= 12 ? 'PM' : 'AM'
  const display = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
  return { time: `${display}:${m}`, ampm }
}

const getTodayKey = () => {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

export default function Schedule() {
  const [phase, setPhase]         = useState('follicular')
  const [blocks, setBlocks]       = useState([])
  const [habits, setHabits]       = useState([])
  const [checkedHabits, setCheckedHabits] = useState({})
  const [showForm, setShowForm]   = useState(false)
  const [showHabitForm, setShowHabitForm] = useState(false)
  const [newHabit, setNewHabit]   = useState('')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [form, setForm]           = useState({
    time: '', activity: '', category: 'Personal',
  })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    const p = getPhaseFromStorage()
    setPhase(p)

    const savedBlocks  = getFromStorage('bloomcycle_schedule_blocks') || []
    const savedHabits  = getFromStorage('bloomcycle_habits') || DEFAULT_HABITS
    const todayKey     = getTodayKey()
    const savedChecked = getFromStorage(`bloomcycle_habits_checked_${todayKey}`) || {}

    setBlocks(savedBlocks)
    setHabits(savedHabits)
    setCheckedHabits(savedChecked)
  }, [])

  const colors = PHASE_COLORS[phase]

  const saveBlocks = (updated) => {
    setBlocks(updated)
    saveToStorage('bloomcycle_schedule_blocks', updated)
  }

  const saveHabits = (updated) => {
    setHabits(updated)
    saveToStorage('bloomcycle_habits', updated)
  }

  const saveChecked = (updated) => {
    setCheckedHabits(updated)
    saveToStorage(`bloomcycle_habits_checked_${getTodayKey()}`, updated)
  }

  const toggleHabit = (habit) => {
    const updated = { ...checkedHabits, [habit]: !checkedHabits[habit] }
    saveChecked(updated)
  }

  const addHabit = () => {
    if (!newHabit.trim()) return
    const updated = [...habits, newHabit.trim()]
    saveHabits(updated)
    setNewHabit('')
    setShowHabitForm(false)
  }

  const removeHabit = (habit) => {
    const updated = habits.filter(h => h !== habit)
    saveHabits(updated)
    const newChecked = { ...checkedHabits }
    delete newChecked[habit]
    saveChecked(newChecked)
  }

  const addBlock = () => {
    if (!form.time || !form.activity.trim()) return
    if (editingId !== null) {
      const updated = blocks.map(b =>
        b.id === editingId ? { ...b, ...form } : b
      )
      saveBlocks(updated)
      setEditingId(null)
    } else {
      const newBlock = {
        id:       Date.now(),
        time:     form.time,
        activity: form.activity.trim(),
        category: form.category,
      }
      const updated = [...blocks, newBlock].sort((a, b) =>
        a.time.localeCompare(b.time)
      )
      saveBlocks(updated)
    }
    setForm({ time: '', activity: '', category: 'Personal' })
    setShowForm(false)
  }

  const deleteBlock = (id) => {
    saveBlocks(blocks.filter(b => b.id !== id))
  }

  const editBlock = (block) => {
    setForm({ time: block.time, activity: block.activity, category: block.category })
    setEditingId(block.id)
    setShowForm(true)
  }

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    })
  }

  const changeDay = (dir) => {
    const d = new Date(currentDate)
    d.setDate(d.getDate() + dir)
    setCurrentDate(d)
  }

  const isToday = currentDate.toDateString() === new Date().toDateString()

  return (
    <div className="min-h-screen pb-24" style={{ background: colors.bg, fontFamily: 'var(--font-sans)' }}>

      {/* DATE NAV */}
      <div className="flex items-center justify-between px-5 py-4">
        <button onClick={() => changeDay(-1)}
          className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:opacity-70"
          style={{ background: 'white', border: `0.5px solid ${colors.primary}30` }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-widest mb-0.5"
            style={{ color: colors.primary }}>
            {isToday ? 'Today' : currentDate.toLocaleDateString('en-US', { weekday: 'long' })}
          </p>
          <p className="font-serif text-base" style={{ color: '#3D2025', fontWeight: 400 }}>
            {currentDate.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button onClick={() => changeDay(1)}
          className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:opacity-70"
          style={{ background: 'white', border: `0.5px solid ${colors.primary}30` }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>

      {/* HABITS */}
      <div className="px-5 mb-5">
        <p className="text-xs font-medium uppercase tracking-widest mb-3"
          style={{ color: '#B09BA8', letterSpacing: '1.5px' }}>
          Habits
        </p>
        <div className="flex flex-wrap gap-2">
          {habits.map((habit) => {
            const checked = checkedHabits[habit]
            return (
              <div key={habit} className="flex items-center gap-1.5 group">
                <button
                  onClick={() => toggleHabit(habit)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full transition-all"
                  style={{
                    background:   checked ? colors.soft : 'white',
                    border:       `0.5px solid ${colors.primary}40`,
                  }}>
                  <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
                    style={{
                      background: checked ? colors.primary : 'transparent',
                      border:     `1.5px solid ${colors.primary}`,
                    }}>
                    {checked && <Check size={9} color="white" strokeWidth={3} />}
                  </div>
                  <span className="text-xs font-medium"
                    style={{ color: checked ? colors.primary : '#5C3A3A' }}>
                    {habit}
                  </span>
                </button>
                <button
                  onClick={() => removeHabit(habit)}
                  className="opacity-0 group-hover:opacity-40 transition-all w-4 h-4 flex items-center justify-center"
                  aria-label={`Remove ${habit} habit`}>
                  <X size={10} color="#5C3A3A" />
                </button>
              </div>
            )
          })}

          {/* Add habit */}
          {showHabitForm ? (
            <div className="flex items-center gap-2">
              <input
                autoFocus
                value={newHabit}
                onChange={e => setNewHabit(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addHabit()}
                placeholder="Habit name"
                className="px-3 py-1.5 rounded-full text-xs outline-none"
                style={{
                  border:     `1px solid ${colors.primary}`,
                  background: 'white',
                  color:      '#3D2025',
                  width:      '100px',
                }}
              />
              <button onClick={addHabit}
                className="text-xs font-medium px-3 py-1.5 rounded-full"
                style={{ background: colors.primary, color: 'white' }}>
                Add
              </button>
              <button onClick={() => { setShowHabitForm(false); setNewHabit('') }}
                className="text-xs px-3 py-1.5 rounded-full"
                style={{ color: '#B09BA8', border: '0.5px solid #E8E0EF', background: 'white' }}>
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowHabitForm(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all hover:opacity-70"
              style={{
                border:     `0.5px dashed ${colors.primary}60`,
                color:      colors.primary,
                background: 'transparent',
              }}>
              <Plus size={11} />
              Add habit
            </button>
          )}
        </div>
      </div>

      {/* DIVIDER */}
      <div className="mx-5 mb-5" style={{ height: '0.5px', background: `${colors.primary}15` }} />

      {/* TIME BLOCKS */}
      <div className="px-5">
        {blocks.length === 0 && (
          <div className="text-center py-12">
            <p className="font-serif text-lg mb-2" style={{ color: '#B09BA8', fontWeight: 400, fontStyle: 'italic' }}>
              Your day is yours.
            </p>
            <p className="text-sm" style={{ color: '#D4C5CC' }}>
              Add your first time block below.
            </p>
          </div>
        )}

        <div className="relative">
          {blocks.map((block, index) => {
            const { time, ampm } = formatDisplayTime(block.time)
            const isLast = index === blocks.length - 1
            return (
              <div key={block.id} className="flex gap-3.5 mb-5 items-start group">

                {/* TIME */}
                <div className="flex-shrink-0 w-12 text-right pt-1">
                  <p className="text-xs leading-tight" style={{ color: '#B09BA8' }}>{time}</p>
                  <p className="text-xs" style={{ color: '#D4C5CC', fontSize: '10px' }}>{ampm}</p>
                </div>

                {/* LINE + DOT */}
                <div className="relative flex-shrink-0" style={{ width: '8px', paddingTop: '6px' }}>
                  <div className="w-2 h-2 rounded-full absolute top-1.5" style={{ background: colors.primary, left: 0 }} />
                  {!isLast && (
                    <div className="absolute" style={{
                      left: '3px', top: '14px', width: '1px',
                      height: '56px', background: `${colors.primary}25`,
                    }} />
                  )}
                </div>

                {/* BLOCK CARD */}
                <div className="flex-1">
                  <button
                    onClick={() => editBlock(block)}
                    className="w-full text-left rounded-xl px-3.5 py-3 transition-all hover:shadow-sm"
                    style={{
                      background: 'white',
                      border:     `0.5px solid ${colors.primary}20`,
                    }}>
                    <p className="text-sm font-medium mb-0.5" style={{ color: '#3D2025' }}>
                      {block.activity}
                    </p>
                    <p className="text-xs" style={{ color: '#B09BA8' }}>
                      {block.category}
                    </p>
                  </button>
                </div>

                {/* DELETE */}
                <button
                  onClick={() => deleteBlock(block.id)}
                  className="opacity-0 group-hover:opacity-40 transition-all mt-1 w-7 h-7 flex items-center justify-center flex-shrink-0"
                  aria-label="Delete block">
                  <X size={14} color="#5C3A3A" />
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* ADD BLOCK FORM */}
      {showForm && (
        <div className="mx-5 mb-5 rounded-2xl p-4"
          style={{ background: 'white', border: `0.5px solid ${colors.primary}30` }}>
          <p className="text-xs font-medium uppercase tracking-widest mb-3"
            style={{ color: colors.primary, letterSpacing: '1.5px' }}>
            {editingId !== null ? 'Edit block' : 'New time block'}
          </p>

          {/* TIME PICKER — native clock */}
          <div className="flex gap-2.5 mb-3">
            <div className="flex-1">
              <p className="text-xs mb-1.5" style={{ color: '#B09BA8' }}>Time</p>
              <div className="relative">
                <Clock size={14} color={colors.primary}
                  className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="time"
                  value={form.time}
                  onChange={e => setForm({ ...form, time: e.target.value })}
                  className="w-full pl-8 pr-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{
                    border:     `0.5px solid ${colors.primary}40`,
                    background: colors.bg,
                    color:      '#3D2025',
                  }}
                />
              </div>
            </div>

            <div className="flex-1">
              <p className="text-xs mb-1.5" style={{ color: '#B09BA8' }}>Category</p>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none appearance-none"
                style={{
                  border:     `0.5px solid ${colors.primary}40`,
                  background: colors.bg,
                  color:      '#3D2025',
                }}>
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* ACTIVITY */}
          <div className="mb-4">
            <p className="text-xs mb-1.5" style={{ color: '#B09BA8' }}>What are you doing?</p>
            <input
              type="text"
              autoFocus
              value={form.activity}
              onChange={e => setForm({ ...form, activity: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && addBlock()}
              placeholder="Gym, Deep work, Lunch, Rest..."
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={{
                border:     `0.5px solid ${colors.primary}40`,
                background: colors.bg,
                color:      '#3D2025',
              }}
            />
          </div>

          <div className="flex gap-2">
            <button onClick={addBlock}
              className="flex-1 py-2.5 rounded-full text-sm font-medium text-white transition-all hover:opacity-90"
              style={{ background: '#3D2025' }}>
              {editingId !== null ? 'Save changes' : 'Add block'}
            </button>
            <button onClick={() => {
              setShowForm(false)
              setEditingId(null)
              setForm({ time: '', activity: '', category: 'Personal' })
            }}
              className="flex-1 py-2.5 rounded-full text-sm transition-all"
              style={{
                background: 'transparent',
                color:      '#B09BA8',
                border:     `0.5px solid ${colors.primary}30`,
              }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ADD BUTTON */}
      {!showForm && (
        <div className="px-5 text-center">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 mx-auto px-6 py-2.5 rounded-full text-sm transition-all hover:opacity-70"
            style={{
              border:     `0.5px dashed ${colors.primary}50`,
              color:      colors.primary,
              background: 'transparent',
            }}>
            <Plus size={14} />
            Add time block
          </button>
        </div>
      )}
    </div>
  )
}