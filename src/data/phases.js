export const phases = {
  menstrual: {
    name: "Menstrual Phase",
    emoji: "🌺",
    color: "#E8365D",
    bg: "#FFE4EC",
    days: "Days 1–4",
    description: "Your period is here. Rest is your superpower right now.",
    energy: "Low",
    mood: "Reflective, tender, inward",
    doThis: ["Rest and sleep in", "Gentle stretching", "Warm baths", "Light walks", "Journal your feelings"],
    avoidThis: ["Intense workouts", "Big decisions", "Overcommitting", "Caffeine overload"],
  },
  follicular: {
    name: "Follicular Phase",
    emoji: "🌱",
    color: "#388E3C",
    bg: "#E8F5E9",
    days: "Days 5–13",
    description: "Energy is rising. Your mind is sharp and ready to plan.",
    energy: "Building",
    mood: "Optimistic, curious, motivated",
    doThis: ["Hit the gym hard", "Start new projects", "Social plans", "Deep work sessions", "Run and move"],
    avoidThis: ["Isolating", "Ignoring momentum", "Skipping workouts"],
  },
  ovulation: {
    name: "Ovulation Phase",
    emoji: "☀️",
    color: "#E07B2E",
    bg: "#FFF3E0",
    days: "Days 14–16",
    description: "You are at your most radiant and magnetic. Own it.",
    energy: "Peak",
    mood: "Confident, social, bold",
    doThis: ["Important meetings", "Difficult conversations", "High intensity workouts", "Connect with people"],
    avoidThis: ["Hiding away", "Dimming yourself"],
  },
  luteal: {
    name: "Luteal Phase",
    emoji: "🌙",
    color: "#7B3FA0",
    bg: "#EDE0F5",
    days: "Days 17–28",
    description: "The hard phase. Be extra gentle with yourself right now.",
    energy: "Declining",
    mood: "Sensitive, irritable, inward",
    doThis: ["Gentle walks not runs", "Evening yoga", "Journal daily", "Cook nourishing meals", "Sleep early"],
    avoidThis: ["Big arguments", "Major decisions", "Skipping meals", "Isolating completely"],
  },
}

export const getPhaseFromDay = (cycleDay) => {
  if (cycleDay <= 4) return 'menstrual'
  if (cycleDay <= 13) return 'follicular'
  if (cycleDay <= 16) return 'ovulation'
  return 'luteal'
}

export const getCycleDay = (periodStartDate) => {
  if (!periodStartDate) return 1
  const start = new Date(periodStartDate)
  const today = new Date()
  const diff = Math.floor((today - start) / (1000 * 60 * 60 * 24))
  return (diff % 28) + 1
}