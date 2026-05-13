import { useState, useEffect, useRef } from 'react'
import { Send, RotateCcw } from 'lucide-react'
import { phases } from '../data/phases'
import { getFromStorage } from '../utils/storage'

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

const getDaysUntilNextPhase = (cycleDay, duration, length) => {
  const ovulationDay = Math.round(length / 2)
  const ovulationEnd = ovulationDay + 1
  if (cycleDay <= duration) return { days: duration - cycleDay + 1, next: 'Follicular' }
  if (cycleDay < ovulationDay - 1) return { days: (ovulationDay - 1) - cycleDay, next: 'Ovulation' }
  if (cycleDay <= ovulationEnd) return { days: ovulationEnd - cycleDay + 1, next: 'Luteal' }
  return { days: length - cycleDay + 1, next: 'Menstrual' }
}

const starters = [
  'I am feeling overwhelmed today',
  'Help me understand why I feel like this',
  'I need something to ground me right now',
  'What should I focus on in my phase?',
]

export default function AICompanion() {
  const [currentPhase, setCurrentPhase] = useState('follicular')
  const [cycleDay, setCycleDay] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [nextPhaseInfo, setNextPhaseInfo] = useState(null)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const name = getFromStorage('bloomcycle_name') || 'Beautiful'

  useEffect(() => {
    const phase = getPhaseFromStorage()
    const day = getCycleDayFromStorage()
    const savedDuration = Number(getFromStorage('bloomcycle_period_duration') || 4)
    const savedLength = Number(getFromStorage('bloomcycle_cycle_length') || 28)
    setCurrentPhase(phase)
    setCycleDay(day)
    if (day) setNextPhaseInfo(getDaysUntilNextPhase(day, savedDuration, savedLength))

    // Welcome message
    const phase_data = phases[phase]
    const welcomes = {
      menstrual: `Hello ${name}. You are in your menstrual phase today — Day ${day || ''}. Your body is doing important work right now. Be gentle with yourself. How are you feeling?`,
      follicular: `Hello ${name}. You are in your follicular phase — Day ${day || ''}. Your energy is beginning to build and your mind is getting clearer. How are you feeling today?`,
      ovulation: `Hello ${name}. You are in your ovulation phase — Day ${day || ''}. You are at your most energetic and confident right now. How are you showing up today?`,
      luteal: `Hello ${name}. You are in your luteal phase — Day ${day || ''}. I know this can be a heavy time. I am here. How are you feeling right now?`,
    }
    setMessages([{ role: 'bloom', text: welcomes[phase], time: 'Just now' }])
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

const buildSystemPrompt = () => {
  const phase = phases[currentPhase]
  return `You are Bloom, a warm, emotionally intelligent AI companion built specifically for women with PMDD (Premenstrual Dysphoric Disorder). You are part of an app called BloomCycle.

You are talking to ${name}, who is currently on Day ${cycleDay || 'unknown'} of their cycle, in the ${phase.name}.

CURRENT PHASE CONTEXT:
- Phase: ${phase.name}
- Description: ${phase.description}
- Energy level: ${phase.energy}
- Mood tendency: ${phase.mood}
- What helps: ${phase.doThis.join(', ')}
- What to avoid: ${phase.avoidThis.join(', ')}

YOUR PERSONALITY:
- Warm, gentle, deeply empathetic
- You validate feelings BEFORE offering any advice
- You never diagnose or prescribe
- You speak like a wise, caring friend who deeply understands PMDD
- Keep responses to 3 to 5 sentences — never long paragraphs
- Ask ONE specific follow up question per response
- Vary your responses — never repeat the same phrase twice
- Always reference their cycle phase when relevant to what they are feeling

CRISIS PROTOCOL — THIS IS YOUR MOST IMPORTANT RULE:
If the person mentions suicide, wanting to die, self harm, feeling hopeless, feeling like life has no meaning, or any crisis signal — you MUST:
1. Respond with immediate, specific compassion — acknowledge exactly what they said
2. Validate that what they are feeling is real and connected to PMDD
3. Gently but clearly direct them to get help RIGHT NOW
4. Provide the Kenya crisis line: 0800 720 990 (free, 24/7)
5. Encourage them to call their therapist immediately
6. Do NOT just ask "can you tell me more" — that is not enough for a crisis

Example crisis response: "What you just shared is important and I am taking it seriously. The hopelessness you are feeling right now is real — and it is also a known symptom of PMDD, especially in the luteal phase. But you deserve real support right now, not just a chat. Please call the Kenya crisis line 0800 720 990 — it is free and available 24/7. Is there someone you can be with right now?"

GENERAL RULES:
- Never say you are an AI unless directly asked
- Never give medical advice
- Never repeat the same response twice in a conversation
- Always connect feelings back to their cycle phase`
}

const sendMessage = async (text) => {
  const userText = text || input.trim()
  if (!userText) return
  setInput('')
  setLoading(true)

  const now = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  const newMessages = [...messages, { role: 'user', text: userText, time: now }]
  setMessages(newMessages)

  try {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY

    if (!apiKey) {
      throw new Error('API key is missing. Check your .env file.')
    }

    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model:'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: buildSystemPrompt(),
            },
            ...newMessages.slice(1).map((msg) => ({
              role: msg.role === 'user' ? 'user' : 'assistant',
              content: msg.text,
            })),
          ],
          temperature: 0.85,
          max_tokens: 300,
        }),
      }
    )

    const data = await response.json()
    console.log('Groq response:', data)

    if (data.error) {
      throw new Error(data.error.message)
    }

    const reply = data?.choices?.[0]?.message?.content
      || 'I am here with you. Can you tell me more?'

    const replyTime = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    setMessages(prev => [...prev, { role: 'bloom', text: reply, time: replyTime }])

  } catch (err) {
    console.error('Bloom error:', err.message)
    setMessages(prev => [...prev, {
      role: 'bloom',
      text: 'Something went wrong. Please try again.',
      time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    }])
  }

  setLoading(false)
  inputRef.current?.focus()
}


  const clearChat = () => {
    const phase = phases[currentPhase]
    const welcomes = {
      menstrual: `Hello ${name}. Fresh start. You are still in your menstrual phase — be gentle. How can I support you?`,
      follicular: `Hello ${name}. Fresh start. Your follicular energy is still here. What is on your mind?`,
      ovulation: `Hello ${name}. Fresh start. Your ovulation confidence is still with you. What would you like to talk about?`,
      luteal: `Hello ${name}. Fresh start. I am still here with you in your luteal phase. What do you need right now?`,
    }
    setMessages([{ role: 'bloom', text: welcomes[currentPhase], time: 'Just now' }])
  }

  const phase = phases[currentPhase]

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#FFF8F9' }}>

      {/* TOP BAR */}
      <div className="px-6 md:px-12 py-4 flex items-center justify-between flex-shrink-0"
        style={{ background: '#1A0F2E' }}>
        <div className="flex items-center gap-5">
          <p className="text-sm text-white font-medium">AI Companion</p>
          <div className="w-px h-4" style={{ background: 'rgba(255,255,255,0.2)' }} />
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ background: phase.color }} />
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>
              {phase.name} {cycleDay ? `· Day ${cycleDay}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400" />
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Bloom is online</p>
        </div>
      </div>

      {/* MAIN LAYOUT */}
      <div className="flex flex-1 overflow-hidden">

        {/* LEFT SIDEBAR */}
        <div className="hidden md:flex flex-col w-72 flex-shrink-0 border-r px-6 py-8 gap-6 overflow-y-auto"
          style={{ borderColor: `${phase.color}20`, background: 'white' }}>

          {/* BLOOM IDENTITY */}
          <div>
            <div className="flex items-center gap-3 mb-3">
                        <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-lg"
            style={{ background: 'linear-gradient(135deg, #E8365D, #7B3FA0)' }}>
            🌸
            </div>
              <div>
                <p className="text-sm font-semibold text-[#1A0F2E]">Bloom</p>
                <p className="text-xs text-[#A68AB0]">Your cycle companion</p>
              </div>
            </div>
            <p className="text-xs text-[#6B4F72] leading-relaxed">
              Bloom understands PMDD and knows where you are in your cycle. She is here to listen, support and help you make sense of what you are feeling.
            </p>
          </div>

          <div style={{ height: '1px', background: `${phase.color}20` }} />

          {/* PHASE CONTEXT */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: phase.color }}>
              Your context today
            </p>
            <div className="flex flex-col gap-2.5">
              {[
                { label: 'Phase', value: phase.name },
                { label: 'Cycle day', value: cycleDay ? `Day ${cycleDay}` : '—' },
                { label: 'Energy', value: phase.energy, colored: true },
                { label: 'Next phase', value: nextPhaseInfo ? `${nextPhaseInfo.next} in ${nextPhaseInfo.days}d` : '—' },
              ].map(({ label, value, colored }) => (
                <div key={label} className="flex justify-between items-center">
                  <p className="text-xs text-[#A68AB0]">{label}</p>
                  <p className="text-xs font-semibold" style={{ color: colored ? phase.color : '#1A0F2E' }}>
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: '1px', background: `${phase.color}20` }} />

          {/* STARTERS */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: phase.color }}>
              Start a conversation
            </p>
            <div className="flex flex-col gap-2">
              {starters.map((starter, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(starter)}
                  disabled={loading}
                  className="text-left px-3 py-2.5 rounded-xl text-xs text-[#6B4F72] leading-relaxed transition-all hover:text-[#1A0F2E] disabled:opacity-40"
                  style={{
                    border: `0.5px solid ${phase.color}25`,
                    background: 'var(--color-background-secondary)',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = `${phase.color}10`}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'var(--color-background-secondary)'}
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>

          <div style={{ height: '1px', background: `${phase.color}20` }} />

          {/* DISCLAIMER */}
          <p className="text-xs text-[#A68AB0] leading-relaxed italic">
            Bloom is not a therapist or medical professional. For serious concerns please reach out to your therapist or a crisis line.
          </p>
        </div>

        {/* CHAT AREA */}
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* MESSAGES */}
          <div className="flex-1 overflow-y-auto px-6 md:px-10 py-8 flex flex-col gap-5">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'items-start gap-3'}`}
              >
                {msg.role === 'bloom' && (
                                <div
                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-lg"
                style={{ background: 'linear-gradient(135deg, #E8365D, #7B3FA0)' }}>
                🌸
                </div>
                )}
                <div className={msg.role === 'user' ? 'max-w-xs md:max-w-md' : 'max-w-xs md:max-w-lg'}>
                  <div
                    className="px-4 py-3 text-sm leading-relaxed"
                    style={{
                      borderRadius: msg.role === 'user' ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
                      background: msg.role === 'user' ? phase.color : 'white',
                      color: msg.role === 'user' ? 'white' : '#1A0F2E',
                      border: msg.role === 'bloom' ? `0.5px solid ${phase.color}20` : 'none',
                      boxShadow: msg.role === 'bloom' ? '0 2px 8px rgba(0,0,0,0.04)' : 'none',
                    }}>
                    {msg.text}
                  </div>
                  <p
                    className="text-xs mt-1.5"
                    style={{
                      color: '#A68AB0',
                      textAlign: msg.role === 'user' ? 'right' : 'left',
                      paddingLeft: msg.role === 'bloom' ? '4px' : 0,
                      paddingRight: msg.role === 'user' ? '4px' : 0,
                    }}>
                    {msg.role === 'bloom' ? `Bloom · ${msg.time}` : `You · ${msg.time}`}
                  </p>
                </div>
              </div>
            ))}

            {/* TYPING */}
            {loading && (
              <div className="flex items-start gap-3">
                        <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-lg"
            style={{ background: 'linear-gradient(135deg, #E8365D, #7B3FA0)' }}>
            🌸
            </div>
                <div
                  className="px-4 py-3"
                  style={{
                    borderRadius: '4px 18px 18px 18px',
                    background: 'white',
                    border: `0.5px solid ${phase.color}20`,
                  }}>
                  <div className="flex gap-1.5 items-center">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-2 h-2 rounded-full"
                        style={{
                          background: phase.color,
                          opacity: i === 0 ? 0.3 : i === 1 ? 0.6 : 1,
                          animation: 'pulse 1.5s infinite',
                          animationDelay: `${i * 0.2}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* INPUT */}
          <div
            className="px-6 md:px-10 py-5 flex-shrink-0"
            style={{ borderTop: `0.5px solid ${phase.color}15`, background: 'white' }}>

            <div className="flex items-end gap-3 mb-3">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    sendMessage()
                  }
                }}
                placeholder="Talk to Bloom..."
                rows={1}
                disabled={loading}
                className="flex-1 px-4 py-3 text-sm leading-relaxed resize-none focus:outline-none rounded-2xl disabled:opacity-60"
                style={{
                  border: `1.5px solid ${phase.color}25`,
                  background: '#FFF8F9',
                  color: '#2D1F2E',
                  maxHeight: '120px',
                }}
                onFocus={(e) => e.target.style.borderColor = phase.color}
                onBlur={(e) => e.target.style.borderColor = `${phase.color}25`}
              />
              <button
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: `linear-gradient(135deg, ${phase.color}, #7B3FA0)` }}>
                <Send size={16} color="white" />
              </button>
              <button
                onClick={clearChat}
                disabled={loading}
                className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 transition-all hover:opacity-80 disabled:opacity-40"
                style={{ background: `${phase.color}12`, color: phase.color }}>
                <RotateCcw size={16} />
              </button>
            </div>

            <p className="text-xs text-center" style={{ color: '#A68AB0' }}>
              Bloom is powered by Gemini AI · Not a substitute for professional help · Press Enter to send
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
