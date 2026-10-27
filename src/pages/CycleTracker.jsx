
import { useState, useEffect } from 'react'
import { phases } from '../data/phases'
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
  const [currentCycleStart, setCurrentCycleStart] = useState(null)

  useEffect(() => {
    const savedDate = getFromStorage('bloomcycle_period_start')
    const savedDuration = getFromStorage('bloomcycle_period_duration')
    const savedLength = getFromStorage('bloomcycle_cycle_length')

    if (savedDate) setPeriodStart(savedDate)
    if (savedDuration) setPeriodDuration(savedDuration)
    if (savedLength) setCycleLength(savedLength)

    if (savedDate) {
      calculate(
        savedDate,
        savedDuration || 4,
        savedLength || 28
      )
      setSaved(true)
    }
  }, [])

 const calculate = (startDate, duration, length) => {
  if (!startDate || !length) return

  // Use local midnight to avoid timezone shifting
  const start = new Date(`${startDate}T00:00:00`)
  const today = new Date()

  start.setHours(0, 0, 0, 0)
  today.setHours(0, 0, 0, 0)

  const diffDays = Math.floor(
    (today - start) / (1000 * 60 * 60 * 24)
  )

  // Which cycle are we currently in?
  const cycleNumber = Math.floor(diffDays / length)

  // Which day of the CURRENT cycle?
  const day = (diffDays % length) + 1

  // Find the actual start date of the current cycle
  const cycleStart = new Date(start)

  cycleStart.setDate(
    cycleStart.getDate() + cycleNumber * length
  )

  setCycleDay(day)
  setCurrentPhase(
    getCustomPhase(day, duration, length)
  )
  setCurrentCycleStart(cycleStart)
}

  const getCustomPhase = (day, duration, length) => {
    const ovulationStart = Math.round(length / 2) - 1
    const ovulationEnd = Math.round(length / 2) + 1

    if (day <= duration) return 'menstrual'
    if (day < ovulationStart) return 'follicular'
    if (day <= ovulationEnd) return 'ovulation'

    return 'luteal'
  }

 const getCustomPhaseDates = (duration, length) => {
  if (!currentCycleStart) return []

  const start = new Date(currentCycleStart)

  const addDays = (date, days) => {
    const d = new Date(date)
    d.setDate(d.getDate() + days)
    return d
  }

  const fmt = (date) =>
    date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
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
      dateRange: `${fmt(start)} → ${fmt(
        addDays(start, duration - 1)
      )}`,
      days: `Days 1–${duration}`,
      startDay: 1,
      endDay: duration
    },

    {
      phase: 'follicular',
      label: 'Follicular Phase',
      dateRange: `${fmt(
        addDays(start, follicularStart - 1)
      )} → ${fmt(
        addDays(start, ovulationStart - 2)
      )}`,
      days: `Days ${follicularStart}–${ovulationStart - 1}`,
      startDay: follicularStart,
      endDay: ovulationStart - 1
    },

    {
      phase: 'ovulation',
      label: 'Ovulation Phase',
      dateRange: `${fmt(
        addDays(start, ovulationStart - 1)
      )} → ${fmt(
        addDays(start, ovulationEnd - 1)
      )}`,
      days: `Days ${ovulationStart}–${ovulationEnd}`,
      startDay: ovulationStart,
      endDay: ovulationEnd
    },

    {
      phase: 'luteal',
      label: 'Luteal Phase',
      dateRange: `${fmt(
        addDays(start, lutealStart - 1)
      )} → ${fmt(
        addDays(start, length - 1)
      )}`,
      days: `Days ${lutealStart}–${length}`,
      startDay: lutealStart,
      endDay: length
    }
  ]
}

  const handleSave = () => {
    if (!periodStart) return

    saveToStorage(
      'bloomcycle_period_start',
      periodStart
    )

    saveToStorage(
      'bloomcycle_period_duration',
      periodDuration
    )

    saveToStorage(
      'bloomcycle_cycle_length',
      cycleLength
    )

    calculate(
      periodStart,
      periodDuration,
      cycleLength
    )

    setSaved(true)
  }

  const phase = currentPhase
    ? phases[currentPhase]
    : null

  const getDaysUntilNextPhase = () => {
    if (!cycleDay) return null

    const ovulationDay = Math.round(
      cycleLength / 2
    )

    if (cycleDay <= periodDuration) {
      return periodDuration - cycleDay + 1
    }

    if (cycleDay < ovulationDay - 1) {
      return ovulationDay - 1 - cycleDay
    }

    if (cycleDay <= ovulationDay + 1) {
      return ovulationDay + 1 - cycleDay + 1
    }

    return cycleLength - cycleDay + 1
  }

  const getDaysUntilPeriod = () => {
    if (!cycleDay) return null

    return cycleLength - cycleDay + 1
  }

  const getNextPhaseName = () => {
    if (!currentPhase) return ''

    const idx = phaseOrder.indexOf(
      currentPhase
    )

    return phases[
      phaseOrder[
        (idx + 1) % phaseOrder.length
      ]
    ].name
  }

  const phaseDates = getCustomPhaseDates(
    periodDuration,
    cycleLength
  )

  const getDayPhase = (day) =>
    getCustomPhase(
      day,
      periodDuration,
      cycleLength
    )

const getDayDate = (day) => {
  if (!currentCycleStart) return ''

  const date = new Date(currentCycleStart)

  date.setDate(
    date.getDate() + day - 1
  )

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
}

  const getArcPath = (
    startAngle,
    endAngle,
    radius
  ) => {
    const center = 120

    const startRad =
      (startAngle - 90) *
      Math.PI /
      180

    const endRad =
      (endAngle - 90) *
      Math.PI /
      180

    const x1 =
      center +
      radius *
        Math.cos(startRad)

    const y1 =
      center +
      radius *
        Math.sin(startRad)

    const x2 =
      center +
      radius *
        Math.cos(endRad)

    const y2 =
      center +
      radius *
        Math.sin(endRad)

    const largeArcFlag =
      endAngle - startAngle > 180
        ? 1
        : 0

    return `
      M ${x1} ${y1}
      A ${radius} ${radius} 0
      ${largeArcFlag} 1
      ${x2} ${y2}
    `
  }

  const buildWheelSegments = () => {
    if (!cycleLength) return []

    let currentAngle = 0

    return phaseDates.map((range) => {
      const days =
        range.endDay -
        range.startDay +
        1

      const angle =
        (days / cycleLength) *
        360

      const segment = {
        ...range,
        startAngle: currentAngle,
        endAngle:
          currentAngle + angle
      }

      currentAngle += angle

      return segment
    })
  }

  const wheelSegments =
    buildWheelSegments()

  const todayAngle =
    cycleDay
      ? ((cycleDay - 0.5) /
          cycleLength) *
        360
      : 0

  const todayRad =
    (todayAngle - 90) *
    Math.PI /
    180

  const todayX =
    120 +
    91 *
      Math.cos(todayRad)

  const todayY =
    120 +
    91 *
      Math.sin(todayRad)


  return (
    <div className="min-h-screen bg-[#FFF9FA] pb-24">

    
      <section className="max-w-6xl mx-auto px-5 sm:px-7 lg:px-10 pt-10 md:pt-14">

        <div className="max-w-2xl">

          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C4727A] mb-3">
            Cycle
          </p>

          <h1 className="font-serif text-3xl md:text-[42px] leading-tight text-[#2D1A1E]">
            Where you are today
          </h1>

          <p className="mt-3 text-sm md:text-base text-[#8E7480] leading-relaxed max-w-xl">
            Your cycle changes throughout the month.
            BloomCycle helps you understand where you are
            and what phase you're moving through.
          </p>

        </div>

      </section>


      {/* ---------------------------------------------
          MAIN CONTENT
      --------------------------------------------- */}

      <main className="max-w-6xl mx-auto px-5 sm:px-7 lg:px-10 mt-10">

        {phase && cycleDay && saved ? (

          <>

            {/* -----------------------------------------
                CURRENT CYCLE — HERO
            ----------------------------------------- */}

            <section
              className="relative overflow-hidden rounded-[34px] border shadow-sm"
              style={{
                background: `linear-gradient(
                  145deg,
                  ${phase.bg},
                  #FFF9FA 72%
                )`,
                borderColor: `${phase.color}25`
              }}
            >

              {/* Decorative circles */}

              <div
                className="absolute -right-24 -top-24 w-72 h-72 rounded-full opacity-20"
                style={{
                  background: phase.color
                }}
              />

              <div
                className="absolute -left-20 -bottom-28 w-64 h-64 rounded-full opacity-10"
                style={{
                  background: phase.color
                }}
              />

              <div className="relative z-10 grid lg:grid-cols-[1fr_330px] gap-8 items-center p-7 md:p-10">

                {/* LEFT */}

                <div>

                  <div className="flex items-center gap-3 mb-5">

                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl"
                      style={{
                        background: `${phase.color}18`
                      }}
                    >
                      {phase.emoji}
                    </div>

                    <div>

                      <p
                        className="text-[10px] font-bold uppercase tracking-[0.18em]"
                        style={{
                          color: phase.color
                        }}
                      >
                        You are here
                      </p>

                      <h2 className="font-serif text-2xl md:text-3xl text-[#2D1A1E]">
                        {phase.name} 
                      </h2>

                    </div>

                  </div>

                  <p className="font-serif text-[22px] md:text-[26px] leading-[1.45] text-[#3D2025] max-w-xl">
                    {phase.description}
                  </p>

                  <div className="flex flex-wrap gap-3 mt-7">

                    <div
                      className="px-4 py-2 rounded-full bg-white/70 border"
                      style={{
                        borderColor: `${phase.color}25`
                      }}
                    >
                      <span className="text-[11px] text-[#9B8790]">
                        Energy
                      </span>

                      <span className="ml-2 text-xs font-semibold text-[#3D2025]">
                        {phase.energy}
                      </span>
                    </div>

                    <div
                      className="px-4 py-2 rounded-full bg-white/70 border"
                      style={{
                        borderColor: `${phase.color}25`
                      }}
                    >
                      <span className="text-[11px] text-[#9B8790]">
                        Mood
                      </span>

                      <span className="ml-2 text-xs font-semibold text-[#3D2025]">
                        {phase.mood}
                      </span>
                    </div>

                  </div>

                </div>


                {/* WHEEL */}

                <div className="flex justify-center">

                  <div className="relative w-[250px] h-[250px]">

                    <svg
                      viewBox="0 0 240 240"
                      className="w-full h-full"
                    >

                      {/* soft background ring */}

                      <circle
                        cx="120"
                        cy="120"
                        r="92"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="18"
                      />

                      {/* phase segments */}

                      {wheelSegments.map(
                        (segment) => {

                          const segmentPhase =
                            phases[
                              segment.phase
                            ]

                          const isCurrent =
                            segment.phase ===
                            currentPhase

                          return (
                            <path
                              key={segment.phase}
                              d={getArcPath(
                                segment.startAngle,
                                segment.endAngle,
                                92
                              )}
                              fill="none"
                              stroke={
                                segmentPhase.color
                              }
                              strokeWidth={
                                isCurrent
                                  ? 19
                                  : 16
                              }
                              strokeLinecap="round"
                              opacity={
                                isCurrent
                                  ? 1
                                  : 0.28
                              }
                            />
                          )
                        }
                      )}

                      {/* today marker */}

                      {cycleDay && (
                        <circle
                          cx={todayX}
                          cy={todayY}
                          r="6"
                          fill="white"
                          stroke={phase.color}
                          strokeWidth="3"
                        />
                      )}

                    </svg>


                    {/* center */}

                    <div className="absolute inset-0 flex flex-col items-center justify-center">

                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A58D98]">
                        Cycle day
                      </span>

                      <span className="font-serif text-[58px] leading-none text-[#2D1A1E] mt-1">
                        {cycleDay}
                      </span>

                      <span className="text-xs text-[#A58D98] mt-1">
                        of {cycleLength}
                      </span>

                    </div>

                  </div>

                </div>

              </div>

            </section>


            {/* -----------------------------------------
                QUICK INFORMATION
            ----------------------------------------- */}

            <section className="mt-6 grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">

              <div className="group bg-white/90 rounded-2xl border border-[#EDE1E5] px-5 py-4 md:px-6 md:py-5 shadow-[0_8px_30px_rgba(76,45,55,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(76,45,55,0.07)]">

                <p className="text-[10px] uppercase tracking-[0.15em] font-bold text-[#AA929D]">
                  Period length
                </p>

                <p className="font-serif text-2xl text-[#C4727A] mt-1">
                  {periodDuration}
                  <span className="text-xs font-sans text-[#AA929D] ml-1">
                    days
                  </span>
                </p>

              </div>


              <div className="group bg-white/90 rounded-2xl border border-[#EDE1E5] px-5 py-4 md:px-6 md:py-5 shadow-[0_8px_30px_rgba(76,45,55,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(76,45,55,0.07)]">

                <p className="text-[10px] uppercase tracking-[0.15em] font-bold text-[#AA929D]">
                  Next phase
                </p>

                <p
                  className="font-serif text-2xl mt-1"
                  style={{
                    color: phase.color
                  }}
                >
                  {getDaysUntilNextPhase()}

                  <span className="text-xs font-sans text-[#AA929D] ml-1">
                    days
                  </span>
                </p>

              </div>


              <div className="group bg-white/90 rounded-2xl border border-[#EDE1E5] px-5 py-4 md:px-6 md:py-5 col-span-2 md:col-span-1 shadow-[0_8px_30px_rgba(76,45,55,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(76,45,55,0.07)]">

                <p className="text-[10px] uppercase tracking-[0.15em] font-bold text-[#AA929D]">
                  Next period
                </p>

                <p className="font-serif text-2xl text-[#C4727A] mt-1">
                  {getDaysUntilPeriod()}

                  <span className="text-xs font-sans text-[#AA929D] ml-1">
                    days
                  </span>
                </p>

              </div>

            </section>


            {/* -----------------------------------------
                CYCLE MAP
            ----------------------------------------- */}

            <section className="mt-12">

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">

                <div>

                  <p className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#C4727A]">
                    Your month at a glance
                  </p>

                  <h2 className="font-serif text-[27px] md:text-3xl text-[#2D1A1E] mt-1">
                    Your cycle
                  </h2>

                </div>

                <p className="text-xs text-[#A58D98]">
                  {new Date(periodStart).toLocaleDateString(
                    'en-US',
                    {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    }
                  )}
                  {' '}start
                </p>

              </div>


              {/* phase legend */}

              <div className="flex flex-wrap gap-x-5 gap-y-2 mb-5">

                {phaseOrder.map((p) => (

                  <div
                    key={p}
                    className="flex items-center gap-2"
                  >

                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{
                        background:
                          phases[p].color
                      }}
                    />

                    <span className="text-xs text-[#6B4F72]">
                      {phases[p].name}
                    </span>

                  </div>

                ))}

              </div>


              {/* cycle map */}

              <div className="bg-white/90 rounded-[30px] border border-[#EDE1E5] p-4 sm:p-5 md:p-7 shadow-[0_14px_50px_rgba(76,45,55,0.05)]">

                <div className="grid grid-cols-7 gap-1.5 sm:gap-2 md:gap-3">

                  {Array.from(
                    {
                      length: cycleLength
                    },
                    (_, i) => {

                      const day = i + 1

                      const dayPhase =
                        getDayPhase(day)

                      const phaseData =
                        phases[dayPhase]

                      const isToday =
                        day === cycleDay

                      const isPast =
                        day < cycleDay

                      return (
                        <div
                          key={day}
                          title={getDayDate(day)}
                          className={`
                            relative
                            min-h-[58px]
                            md:min-h-[68px]
                            rounded-2xl
                            border
                            flex flex-col
                            items-center
                            justify-center
                            transition-all
                            ${isToday
                              ? 'scale-[1.04] shadow-md'
                              : ''
                            }
                          `}
                          style={{
                            background: isToday
                              ? `${phaseData.color}18`
                              : `${phaseData.color}09`,
                            borderColor: isToday
                              ? phaseData.color
                              : `${phaseData.color}18`,
                            opacity: isPast
                              ? 0.55
                              : 1
                          }}
                        >

                          <span
                            className="text-[9px] md:text-[10px] uppercase tracking-wide"
                            style={{
                              color:
                                phaseData.color
                            }}
                          >
                            {getDayDate(day)}
                          </span>

                          <span
                            className="font-serif text-lg md:text-xl mt-0.5"
                            style={{
                              color:
                                isToday
                                  ? phaseData.color
                                  : '#3D2025'
                            }}
                          >
                            {day}
                          </span>

                          {isToday && (

                            <span
                              className="absolute -top-2 px-2 py-0.5 rounded-full text-[8px] font-bold text-white"
                              style={{
                                background:
                                  phaseData.color
                              }}
                            >
                              TODAY
                            </span>

                          )}

                        </div>
                      )
                    }
                  )}

                </div>

              </div>

            </section>


            {/* -----------------------------------------
                NEXT PHASE
            ----------------------------------------- */}

            <section
              className="mt-6 rounded-[22px] px-5 py-4 flex items-center gap-4 border shadow-[0_8px_28px_rgba(76,45,55,0.035)]"
              style={{
                background: `${phase.color}08`,
                borderColor: `${phase.color}18`
              }}
            >

              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: `${phase.color}15`
                }}
              >
                <Zap
                  size={18}
                  style={{
                    color: phase.color
                  }}
                />
              </div>

              <p className="text-sm text-[#4A343B] leading-relaxed">

                Your next phase is{' '}

                <span
                  className="font-semibold"
                  style={{
                    color: phase.color
                  }}
                >
                  {getNextPhaseName()}
                </span>

                {' '}in{' '}

                <span
                  className="font-semibold"
                  style={{
                    color: phase.color
                  }}
                >
                  {getDaysUntilNextPhase()} days
                </span>

                .

              </p>

            </section>


            {/* -----------------------------------------
                PHASE JOURNEY
            ----------------------------------------- */}

            <section className="mt-16">

              <div className="mb-7">

                <p className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#C4727A]">
                  The cycle
                </p>

                <h2 className="font-serif text-[27px] md:text-3xl text-[#2D1A1E] mt-1">
                  Your phases, in order
                </h2>

              </div>


              <div className="relative">

                {/* vertical line */}

                <div className="absolute left-[19px] top-5 bottom-5 w-px bg-[#EADDE1]" />


                <div className="space-y-2">

                  {phaseDates.map(
                    ({
                      phase: phaseName,
                      label,
                      dateRange,
                      days
                    }) => {

                      const p =
                        phases[phaseName]

                      const isActive =
                        phaseName ===
                        currentPhase

                      return (

                        <div
                          key={phaseName}
                          className={`
                            relative
                            rounded-2xl
                            border
                            p-5
                            pl-14
                            transition-all
                            ${isActive
                              ? 'bg-white shadow-sm'
                              : 'bg-transparent border-transparent'
                            }
                          `}
                          style={{
                            borderColor:
                              isActive
                                ? `${p.color}35`
                                : 'transparent'
                          }}
                        >

                          {/* timeline dot */}

                          <div
                            className="absolute left-[10px] top-6 w-[19px] h-[19px] rounded-full border-4 border-[#FFF9FA]"
                            style={{
                              background:
                                isActive
                                  ? p.color
                                  : `${p.color}70`
                            }}
                          />


                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">

                            <div className="flex items-center gap-2">

                              <span className="text-lg">
                                {p.emoji}
                              </span>

                              <h3
                                className="font-serif text-lg"
                                style={{
                                  color:
                                    isActive
                                      ? p.color
                                      : '#2D1A1E'
                                }}
                              >
                                {label}
                              </h3>

                              {isActive && (

                                <span
                                  className="text-[9px] uppercase tracking-wider font-bold px-2 py-1 rounded-full text-white"
                                  style={{
                                    background:
                                      p.color
                                  }}
                                >
                                  You are here
                                </span>

                              )}

                            </div>

                            <span className="text-xs text-[#A58D98]">
                              {dateRange}
                            </span>

                          </div>


                          <p className="text-xs text-[#A58D98] mt-2">
                            {days}
                          </p>


                          {isActive && (

                            <div className="mt-4 pt-4 border-t border-[#F0E5E8]">

                              <p className="text-sm text-[#5C454D] leading-relaxed">
                                {p.description}
                              </p>

                              <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-xs">

                                <span>
                                  <strong className="text-[#2D1A1E]">
                                    Energy
                                  </strong>{' '}
                                  <span className="text-[#8E7480]">
                                    {p.energy}
                                  </span>
                                </span>

                                <span>
                                  <strong className="text-[#2D1A1E]">
                                    Mood
                                  </strong>{' '}
                                  <span className="text-[#8E7480]">
                                    {p.mood}
                                  </span>
                                </span>

                              </div>

                            </div>

                          )}

                        </div>

                      )
                    }
                  )}

                </div>

              </div>

            </section>


            {/* -----------------------------------------
                CYCLE DETAILS / EDIT
            ----------------------------------------- */}

            <section className="mt-16">

              <div className="flex items-end justify-between mb-5">

                <div>

                  <p className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#C4727A]">
                    Your information
                  </p>

                  <h2 className="font-serif text-[27px] md:text-3xl text-[#2D1A1E] mt-1">
                    Cycle details
                  </h2>

                </div>

              </div>


              <div className="bg-white/90 rounded-[30px] border border-[#EDE1E5] p-5 sm:p-6 md:p-8 shadow-[0_14px_50px_rgba(76,45,55,0.05)]">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">

                  {/* START */}

                  <div className="rounded-[20px] bg-[#FCF7F8] border border-[#F1E5E8] p-4 md:p-5">

                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#AA929D]">
                      Last period
                    </p>

                    <p className="text-sm font-semibold text-[#3D2025] mt-2">
                      {new Date(periodStart).toLocaleDateString(
                        'en-US',
                        {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric'
                        }
                      )}
                    </p>

                  </div>


                  {/* PERIOD LENGTH */}

                  <div className="rounded-[20px] bg-[#FCF7F8] border border-[#F1E5E8] p-4 md:p-5">

                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#AA929D]">
                      Period length
                    </p>

                    <p className="text-sm font-semibold text-[#3D2025] mt-2">
                      {periodDuration} days
                    </p>

                  </div>


                  {/* CYCLE LENGTH */}

                  <div className="rounded-[20px] bg-[#FCF7F8] border border-[#F1E5E8] p-4 md:p-5">

                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#AA929D]">
                      Cycle length
                    </p>

                    <p className="text-sm font-semibold text-[#3D2025] mt-2">
                      {cycleLength} days
                    </p>

                  </div>

                </div>


                <div className="mt-8 pt-7 border-t border-[#F0E5E8]">

                  <p className="text-xs text-[#A58D98] mb-5">
                    Update your details below if your cycle
                    changes.
                  </p>


                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">

                    {/* PERIOD START */}

                    <div className="flex flex-col gap-2">

                      <label className="text-[10px] font-bold text-[#6B4F72] uppercase tracking-wider">
                        First day of last period
                      </label>

                      <input
                        type="date"
                        value={periodStart}
                        onChange={(e) => {
                          setPeriodStart(
                            e.target.value
                          )
                          setSaved(false)
                        }}
                        max={
                          new Date()
                            .toISOString()
                            .split('T')[0]
                        }
                        className="w-full px-4 py-3.5 rounded-2xl border border-[#E9DDE1] bg-[#FCF8F9] focus:border-[#C4727A] focus:ring-4 focus:ring-[#C4727A]/10 focus:outline-none text-[#2D1A1E] text-sm transition-all"
                      />

                      <p className="text-[11px] text-[#AA929D]">
                        The day you first saw blood
                      </p>

                    </div>


                    {/* PERIOD DURATION */}

                    <div className="flex flex-col gap-2">

                      <label className="text-[10px] font-bold text-[#6B4F72] uppercase tracking-wider">
                        How many days did it last?
                      </label>

                      <div className="flex items-center gap-3">

                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={periodDuration}
                          onChange={(e) => {
                            setPeriodDuration(
                              Number(e.target.value)
                            )
                            setSaved(false)
                          }}
                          className="flex-1 accent-[#C4727A]"
                        />

                        <span
                          className="min-w-[46px] h-9 px-2 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                          style={{
                            background:
                              '#C4727A'
                          }}
                        >
                          {periodDuration}d
                        </span>

                      </div>

                    </div>


                    {/* CYCLE LENGTH */}

                    <div className="flex flex-col gap-2">

                      <label className="text-[10px] font-bold text-[#6B4F72] uppercase tracking-wider">
                        Your cycle length
                      </label>

                      <div className="flex items-center gap-3">

                        <input
                          type="range"
                          min="21"
                          max="35"
                          value={cycleLength}
                          onChange={(e) => {
                            setCycleLength(
                              Number(e.target.value)
                            )
                            setSaved(false)
                          }}
                          className="flex-1 accent-[#8B7BA8]"
                        />

                        <span
                          className="min-w-[46px] h-9 px-2 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                          style={{
                            background:
                              '#8B7BA8'
                          }}
                        >
                          {cycleLength}d
                        </span>

                      </div>

                    </div>

                  </div>


                  <div className="flex flex-col md:flex-row md:items-center gap-4 mt-6">

                    <button
                      onClick={handleSave}
                      disabled={!periodStart}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-white text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{
                        background:
                          'linear-gradient(135deg, #C4727A, #8B5AA8)'
                      }}
                    >

                      {saved ? (
                        <CheckCircle2 size={16} />
                      ) : (
                        <Calendar size={16} />
                      )}

                      {saved
                        ? 'Cycle Updated'
                        : 'Update Cycle'}

                    </button>


                    {saved && (

                      <p className="text-xs text-[#8B5AA8]">
                        Your cycle information is saved.
                      </p>

                    )}

                  </div>

                </div>

              </div>

            </section>

          </>

        ) : (

          /* -------------------------------------------
             EMPTY / FIRST TIME STATE
          ------------------------------------------- */

          <section className="max-w-3xl mx-auto">

            <div className="bg-white/90 rounded-[32px] border border-[#EDE1E5] p-7 md:p-10 shadow-[0_18px_60px_rgba(76,45,55,0.06)]">

              <div className="w-12 h-12 rounded-2xl bg-[#FFF0F3] flex items-center justify-center mb-5">

                <Calendar
                  size={22}
                  className="text-[#C4727A]"
                />

              </div>

              <h2 className="font-serif text-[27px] md:text-3xl text-[#2D1A1E]">
                Start with your last period
              </h2>

              <p className="text-sm text-[#8E7480] leading-relaxed mt-2 mb-7">
                Add a few cycle details and BloomCycle
                will map out where you are in your cycle.
              </p>


              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">

                {/* DATE */}

                <div className="flex flex-col gap-2">

                  <label className="text-[10px] font-bold text-[#6B4F72] uppercase tracking-wider">
                    First day of last period
                  </label>

                  <input
                    type="date"
                    value={periodStart}
                    onChange={(e) => {
                      setPeriodStart(
                        e.target.value
                      )
                    }}
                    max={
                      new Date()
                        .toISOString()
                        .split('T')[0]
                    }
                    className="px-4 py-3.5 rounded-2xl border border-[#E9DDE1] bg-[#FCF8F9] focus:border-[#C4727A] focus:ring-4 focus:ring-[#C4727A]/10 focus:outline-none text-sm transition-all"
                  />

                </div>


                {/* PERIOD */}

                <div className="flex flex-col gap-2">

                  <label className="text-[10px] font-bold text-[#6B4F72] uppercase tracking-wider">
                    Period length
                  </label>

                  <div className="flex items-center gap-3">

                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={periodDuration}
                      onChange={(e) => {
                        setPeriodDuration(
                          Number(e.target.value)
                        )
                      }}
                      className="flex-1 accent-[#C4727A]"
                    />

                    <span className="min-w-[44px] h-9 rounded-xl bg-[#C4727A] text-white text-xs font-bold flex items-center justify-center">
                      {periodDuration}d
                    </span>

                  </div>

                </div>


                {/* CYCLE */}

                <div className="flex flex-col gap-2">

                  <label className="text-[10px] font-bold text-[#6B4F72] uppercase tracking-wider">
                    Cycle length
                  </label>

                  <div className="flex items-center gap-3">

                    <input
                      type="range"
                      min="21"
                      max="35"
                      value={cycleLength}
                      onChange={(e) => {
                        setCycleLength(
                          Number(e.target.value)
                        )
                      }}
                      className="flex-1 accent-[#8B7BA8]"
                    />

                    <span className="min-w-[44px] h-9 rounded-xl bg-[#8B7BA8] text-white text-xs font-bold flex items-center justify-center">
                      {cycleLength}d
                    </span>

                  </div>

                </div>

              </div>


              <button
                onClick={handleSave}
                disabled={!periodStart}
                className="mt-7 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-white text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background:
                    'linear-gradient(135deg, #C4727A, #8B5AA8)'
                }}
              >

                <Calendar size={16} />

                Track My Cycle

              </button>

            </div>

          </section>

        )}

      </main>

    </div>
  )
}