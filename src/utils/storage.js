export const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.error('Storage save error:', err)
  }
}

export const getFromStorage = (key) => {
  try {
    const item = localStorage.getItem(key)
    if (item === null) return null
    // Try to parse as JSON first
    // If it fails return the raw string
    try {
      return JSON.parse(item)
    } catch {
      return item
    }
  } catch (err) {
    console.error('Storage get error:', err)
    return null
  }
}

export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key)
  } catch (err) {
    console.error('Storage remove error:', err)
  }
}