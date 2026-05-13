

import { useEffect, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { phases } from '../data/phases'
import { getFromStorage } from '../utils/storage'

const resources = [
  { name: "Cleveland Clinic", category: "Medical", url: "https://my.clevelandclinic.org/health/diseases/9132-premenstrual-dysphoric-disorder-pmdd" },
  { name: "Johns Hopkins Medicine", category: "Medical", url: "https://www.hopkinsmedicine.org/health/conditions-and-diseases/premenstrual-dysphoric-disorder-pmdd" },
  { name: "Harvard Health", category: "Medical", url: "https://www.health.harvard.edu/womens-health/treating-premenstrual-dysphoric-disorder" },
  { name: "U.S. Office on Women's Health", category: "Medical", url: "https://www.womenshealth.gov/menstrual-cycle/premenstrual-syndrome/premenstrual-dysphoric-disorder-pmdd" },
  { name: "NIH / NCBI — StatPearls", category: "Research", url: "https://www.ncbi.nlm.nih.gov/books/NBK532307/" },
  { name: "MGH Center for Women's Mental Health", category: "Research", url: "https://womensmentalhealth.org/specialty-clinics/pms-and-pmdd/" },
  { name: "IAPMD", category: "Community", url: "https://iapmd.org" },
  { name: "Mind — UK Mental Health Charity", category: "Community", url: "https://www.mind.org.uk" },
]

const symptoms = [
  "Severe irritability or anger",
  "Depression or hopelessness",
  "Anxiety and tension",
  "Sudden mood swings",
  "Fatigue and low energy",
  "Feeling overwhelmed",
  "Sleep disturbances",
  "Bloating and cramps",
]

const whatHelps = [
  {
    category: "Medical",
    items: ["SSRIs sertraline, fluoxetine", "Hormonal birth control", "Luteal phase dosing", "PMDD-aware psychiatrist"],
  },
  {
    category: "Lifestyle",
    items: ["Aerobic exercise daily", "Consistent sleep schedule", "Reduce caffeine during luteal", "Cycle tracking"],
  },
  {
    category: "Mindset",
    items: ["it is PMDD not you", "Journal through luteal phase", "Build your support system", "Compassion on hard days"],
  },
]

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

export default function Education() {
  const [currentPhase, setCurrentPhase] = useState('follicular')

  useEffect(() => {
    setCurrentPhase(getPhaseFromStorage())
  }, [])

  const phase = phases[currentPhase]

  return (
    <div className="min-h-screen pb-24" style={{ background: '#FFF8F9' }}>

      {/* HERO */}
      <div
        className="px-6 md:px-16 pt-16 pb-12"
        style={{ background: `linear-gradient(135deg, ${phase.bg}, #F5EAFD)` }}
      >
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: phase.color }}>
              Learn
            </p>
            <h1 className="font-serif text-5xl md:text-6xl text-[#1A0F2E] leading-tight mb-5" style={{ letterSpacing: '-1px' }}>
              Understanding<br />PMDD
            </h1>
            <p className="text-base md:text-lg leading-relaxed text-[#6B4F72] max-w-md">
              A real condition.  A real reason your body feels the way it does in the second half of your cycle.
            </p>
          </div>

          {/* STAT CARD */}
          <div
            className="rounded-3xl p-8 text-center"
            style={{
              background: 'white',
              boxShadow: `0 20px 60px ${phase.color}15`,
              border: `1px solid ${phase.color}20`,
            }}
          >
            <div
              className="font-serif text-6xl md:text-7xl mb-3"
              style={{ color: phase.color, fontWeight: 400, lineHeight: 1 }}
            >
              1 in 20
            </div>
            <p className="text-sm text-[#A68AB0] mb-6">
              women of reproductive age experience PMDD
            </p>
            <div
              className="grid grid-cols-2 gap-4 pt-6"
              style={{ borderTop: `1px solid ${phase.color}20` }}
            >
              <div>
                <div className="font-serif text-3xl mb-1" style={{ color: phase.color, fontWeight: 400 }}>3</div>
                <p className="text-xs text-[#A68AB0] leading-relaxed">quality life years lost if untreated</p>
              </div>
              <div>
                <div className="font-serif text-3xl mb-1" style={{ color: phase.color, fontWeight: 400 }}>14</div>
                <p className="text-xs text-[#A68AB0] leading-relaxed">days of symptoms per cycle</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="max-w-5xl mx-auto px-6 md:px-16">

        {/* WHAT IS PMDD */}
        <div
          className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8 md:gap-12 py-12"
          style={{ borderBottom: `1px solid ${phase.color}20` }}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: phase.color }}>
              What is it
            </p>
            <h2 className="font-serif text-2xl text-[#1A0F2E]" style={{ fontWeight: 400 }}>
              PMDD
            </h2>
          </div>
          <div>
            <p className="text-[15px] leading-relaxed text-[#6B4F72] mb-4">
              PMDD Premenstrual Dysphoric Disorder  is a severe form of PMS that affects between 3 and 8 percent of women. It causes intense emotional and physical symptoms in the 1 to 2 weeks before your period  severe enough to disrupt your daily life, relationships and ability to function.
            </p>
            <p className="text-[15px] leading-relaxed text-[#6B4F72] mb-4">
              The difference between PMS and PMDD is severity. With PMDD, symptoms are not just uncomfortable  they can feel unbearable. Depression, rage, suicidal thoughts, complete loss of motivation.
            </p>
            <p className="text-[15px] leading-relaxed text-[#6B4F72]">
              Then your period arrives. Within a day or two you feel like yourself again. That pattern  falling apart then recovering  is the hallmark of PMDD. It is not your personality. It is your cycle.
            </p>
          </div>
        </div>

        {/* DARK SECTION — CAUSE */}
        <div className="rounded-3xl p-8 md:p-14 my-12 grid grid-cols-1 md:grid-cols-2 gap-10 items-center" style={{ background: '#1A0F2E' }}>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: phase.color }}>
              What causes it
            </p>
            <p className="font-serif text-2xl md:text-3xl text-white leading-relaxed italic" style={{ fontWeight: 400 }}>
              "Your brain is not broken. Your hormones are shifting  and your serotonin is paying the price."
            </p>
          </div>
          <div className="flex flex-col gap-5">
            {[
              { step: 'Ovulation ends', desc: 'Estrogen and progesterone begin to drop' },
              { step: 'Serotonin depletes', desc: 'Brain reabsorbs serotonin too aggressively' },
              { step: 'PMDD symptoms arrive', desc: 'Mood crashes, anxiety spikes, dark thoughts' },
              { step: 'Period arrives', desc: 'Hormones stabilise. You feel like yourself again.' },
            ].map(({ step, desc }, i) => (
              <div
                key={i}
                className="pl-5"
                style={{ borderLeft: `2px solid ${phase.color}${i === 0 ? 'ff' : i === 1 ? 'aa' : i === 2 ? '66' : '33'}` }}
              >
                <p className="text-sm font-semibold text-white mb-1">{step}</p>
                <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* SYMPTOMS */}
        <div
          className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8 md:gap-12 py-12"
          style={{ borderBottom: `1px solid ${phase.color}20` }}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: phase.color }}>
              Symptoms
            </p>
            <h2 className="font-serif text-2xl text-[#1A0F2E] mb-3" style={{ fontWeight: 400 }}>
              What it feels like
            </h2>
            <p className="text-xs text-[#A68AB0] leading-relaxed">
              Appears 1–2 weeks before your period. Resolves within days of it starting.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {symptoms.map((symptom, i) => (
              <div
                key={i}
                className="px-4 py-3 rounded-xl text-sm font-medium text-[#2D1F2E]"
                style={{
                  border: `1px solid ${phase.color}25`,
                  background: `${phase.color}08`,
                }}
              >
                {symptom}
              </div>
            ))}
          </div>
        </div>

        {/* PULL QUOTE */}
        <div
          className="py-12"
          style={{ borderBottom: `1px solid ${phase.color}20` }}
        >
          <p
            className="font-serif text-2xl md:text-3xl text-[#1A0F2E] leading-relaxed italic"
            style={{ fontWeight: 400 }}
          >
            "You are not inconsistent. You are not unreliable. Your brain chemistry is genuinely shifting beneath you every single cycle."
          </p>
        </div>

        {/* WHAT HELPS */}
        <div
          className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8 md:gap-12 py-12"
          style={{ borderBottom: `1px solid ${phase.color}20` }}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: phase.color }}>
              Treatment
            </p>
            <h2 className="font-serif text-2xl text-[#1A0F2E] mb-3" style={{ fontWeight: 400 }}>
              What helps
            </h2>
            <p className="text-xs text-[#A68AB0] leading-relaxed">
              No single cure  but many evidence-based approaches bring real relief.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {whatHelps.map(({ category, items }) => (
              <div key={category}>
                <p
                  className="text-xs font-bold uppercase tracking-widest mb-4"
                  style={{ color: phase.color }}
                >
                  {category}
                </p>
                <div className="flex flex-col gap-3">
                  {items.map((item, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <div
                        className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                        style={{ background: phase.color }}
                      />
                      <p className="text-sm text-[#6B4F72] leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RESOURCES */}
        <div
          className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8 md:gap-12 py-12"
          style={{ borderBottom: `1px solid ${phase.color}20` }}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: phase.color }}>
              Resources
            </p>
            <h2 className="font-serif text-2xl text-[#1A0F2E] mb-3" style={{ fontWeight: 400 }}>
              Go deeper
            </h2>
            <p className="text-xs text-[#A68AB0] leading-relaxed">
              Sources we trust. Read when you are ready.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
            {resources.map((r, i) => (
              <a
                key={r.name}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 rounded-xl transition-all group"
                style={{
                  borderBottom: i < resources.length - 2 ? `0.5px solid ${phase.color}15` : 'none',
                  borderLeft: i % 2 === 1 ? `0.5px solid ${phase.color}15` : 'none',
                  textDecoration: 'none',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = `${phase.color}08`}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <div>
                  <p className="text-sm font-semibold text-[#1A0F2E] mb-0.5">
                    {r.name}
                  </p>
                  <p className="text-xs text-[#A68AB0]">{r.category}</p>
                </div>
                <ExternalLink size={14} style={{ color: phase.color, flexShrink: 0 }} />
              </a>
            ))}
          </div>
        </div>

        {/* CLOSING */}
        <div
          className="rounded-3xl p-10 md:p-14 my-12"
          style={{ background: `linear-gradient(135deg, ${phase.bg}, #F5EAFD)` }}
        >
          <p
            className="font-serif text-2xl md:text-3xl text-[#1A0F2E] leading-relaxed italic mb-4"
            style={{ fontWeight: 400, maxWidth: '600px' }}
          >
            "You are not broken. You have a condition with a name, a cause, and a treatment. That is not a life sentence  it is a starting point."
          </p>
          <p className="text-sm text-[#A68AB0]">— BloomCycle</p>
        </div>

      </div>
    </div>
  )
}