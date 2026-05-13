export const quotes = {
  menstrual: [
    { text: "Rest is not laziness. It is medicine.", attr: "— For your bleeding days" },
    { text: "You are allowed to slow down. Your body is doing sacred work.", attr: "— Menstrual Phase" },
    { text: "Honour the pause. Even the moon has a dark phase.", attr: "— Menstrual Phase" },
    { text: "This too shall pass. Rest now, rise later.", attr: "— Menstrual Phase" },
    { text: "Your softness is not weakness. It is wisdom.", attr: "— Menstrual Phase" },
    { text: "Give yourself the grace you give everyone else.", attr: "— Menstrual Phase" },
    { text: "Bleeding is not a burden. It is your body resetting.", attr: "— Menstrual Phase" },
    { text: "You do not have to earn rest. You deserve it simply by existing.", attr: "— Menstrual Phase" },
    { text: "Let yourself be held by stillness today.", attr: "— Menstrual Phase" },
    { text: "The quietest days carry the deepest healing.", attr: "— Menstrual Phase" },
    { text: "Go inward. There is wisdom waiting for you there.", attr: "— Menstrual Phase" },
    { text: "You are allowed to disappear and come back renewed.", attr: "— Menstrual Phase" },
    { text: "Your body knows exactly what it's doing. Trust it.", attr: "— Menstrual Phase" },
    { text: "Today is for less doing, more being.", attr: "— Menstrual Phase" },
    { text: "Healing is happening even when you are resting.", attr: "— Menstrual Phase" },
    { text: "You are not behind. You are in a sacred pause.", attr: "— Menstrual Phase" },
  ],

  follicular: [
    { text: "You are waking up. Let yourself bloom slowly.", attr: "— Follicular Phase" },
    { text: "Fresh energy is rising in you. Trust it.", attr: "— Follicular Phase" },
    { text: "This is your season of new beginnings. Plant the seeds.", attr: "— Follicular Phase" },
    { text: "Your mind is sharp. Your body is ready. Go.", attr: "— Follicular Phase" },
    { text: "You are not the same person you were last cycle. You have grown.", attr: "— Follicular Phase" },
    { text: "The fog is lifting. Step into your clarity.", attr: "— Follicular Phase" },
    { text: "Your creativity is at its peak. Use it.", attr: "— Follicular Phase" },
    { text: "This is the phase where dreams become plans.", attr: "— Follicular Phase" },
    { text: "Rise with intention. This week is yours.", attr: "— Follicular Phase" },
    { text: "You are becoming. Again and again and again.", attr: "— Follicular Phase" },
    { text: "Small steps now create powerful momentum later.", attr: "— Follicular Phase" },
    { text: "Say yes to curiosity. Explore something new.", attr: "— Follicular Phase" },
    { text: "Your energy is building — direct it with purpose.", attr: "— Follicular Phase" },
    { text: "This is your time to start, not to be perfect.", attr: "— Follicular Phase" },
    { text: "Ideas are flowing. Capture them.", attr: "— Follicular Phase" },
    { text: "You are stepping into possibility.", attr: "— Follicular Phase" },
  ],

  ovulation: [
    { text: "You are magnetic right now. Own every room.", attr: "— Ovulation Phase" },
    { text: "Speak your truth boldly. This is your most powerful window.", attr: "— Ovulation Phase" },
    { text: "Your confidence is not arrogance. It is alignment.", attr: "— Ovulation Phase" },
    { text: "You were made for this moment. Show up fully.", attr: "— Ovulation Phase" },
    { text: "Connect deeply. Love loudly. You are at your most radiant.", attr: "— Ovulation Phase" },
    { text: "The world responds to your energy right now. Make it count.", attr: "— Ovulation Phase" },
    { text: "You are in full bloom. Let people see you.", attr: "— Ovulation Phase" },
    { text: "This is not luck. This is you at your most alive.", attr: "— Ovulation Phase" },
    { text: "Lead. Create. Connect. You have everything you need.", attr: "— Ovulation Phase" },
    { text: "Your light is undeniable today. Do not dim it.", attr: "— Ovulation Phase" },
    { text: "Your presence alone shifts the energy in a room.", attr: "— Ovulation Phase" },
    { text: "You are seen, heard, and felt — lean into it.", attr: "— Ovulation Phase" },
    { text: "This is your time to shine without apology.", attr: "— Ovulation Phase" },
    { text: "Let confidence guide your decisions today.", attr: "— Ovulation Phase" },
    { text: "You are powerful in your authenticity.", attr: "— Ovulation Phase" },
    { text: "Take up space. You are meant to.", attr: "— Ovulation Phase" },
  ],

  luteal: [
    { text: "This is not you. This is chemistry. You will feel like yourself again.", attr: "— Luteal Phase" },
    { text: "You are not falling apart. You are going through something real.", attr: "— Luteal Phase" },
    { text: "Your feelings are valid. And they are also temporary.", attr: "— Luteal Phase" },
    { text: "Be as gentle with yourself as you would be with someone you love.", attr: "— Luteal Phase" },
    { text: "The heaviness you feel right now has a name. It is PMDD. It will pass.", attr: "— Luteal Phase" },
    { text: "You have survived every hard day before this one.", attr: "— Luteal Phase" },
    { text: "Your brain is not broken. Your hormones are shifting. This is temporary.", attr: "— Luteal Phase" },
    { text: "Crying is not weakness. It is your nervous system releasing pressure.", attr: "— Luteal Phase" },
    { text: "You do not have to be productive today. You just have to survive gently.", attr: "— Luteal Phase" },
    { text: "This phase ends. Your period will come and you will feel like yourself again.", attr: "— Luteal Phase" },
    { text: "The darkness you feel is not the truth about your life.", attr: "— Luteal Phase" },
    { text: "You are not too much. You are a woman with PMDD doing her absolute best.", attr: "— Luteal Phase" },
    { text: "Rest without guilt. Heal without shame.", attr: "— Luteal Phase" },
    { text: "Tomorrow you may feel different. Hold on until then.", attr: "— Luteal Phase" },
    { text: "You are loved even on the days you cannot feel it.", attr: "— Luteal Phase" },
    { text: "Slow down. Your body is asking for care, not criticism.", attr: "— Luteal Phase" },
    { text: "It's okay if today feels heavy. You are still moving forward.", attr: "— Luteal Phase" },
    { text: "Not every day is for thriving. Some are for holding on.", attr: "— Luteal Phase" },
    { text: "Speak to yourself with kindness, especially now.", attr: "— Luteal Phase" },
    { text: "You are doing better than you think you are.", attr: "— Luteal Phase" },
    { text: "Even this version of you is worthy of love.", attr: "— Luteal Phase" },
  ],
}

export const getAllQuotes = () => [
  ...quotes.menstrual,
  ...quotes.follicular,
  ...quotes.ovulation,
  ...quotes.luteal,
]

export const getDailyQuote = (phase) => {
  const phaseQuotes = quotes[phase] || quotes.luteal
  const dayOfYear = Math.floor(
    (new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000
  )
  return phaseQuotes[dayOfYear % phaseQuotes.length]
}