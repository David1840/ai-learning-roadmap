// Week computation helpers — kept isolated and simple so the "current week"
// logic is easy to adjust later without hunting through components.

const MS_PER_DAY = 1000 * 60 * 60 * 24

/**
 * Compute the current 1-based week number relative to a roadmap start date.
 * Week 1 = the first 7 days starting on createdAt.
 *
 * @param {string|number|Date} createdAt - when the roadmap was created
 * @param {Date} [now=new Date()] - reference "today" (injectable for testing)
 * @returns {number} 1-based week number (minimum 1)
 */
export function getCurrentWeek(createdAt, now = new Date()) {
  const start = new Date(createdAt)
  if (isNaN(start.getTime())) return 1

  // Normalize both to midnight so partial days don't skew the count.
  const startDay = Date.UTC(
    start.getFullYear(),
    start.getMonth(),
    start.getDate()
  )
  const nowDay = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())

  const diffDays = Math.floor((nowDay - startDay) / MS_PER_DAY)
  const week = Math.floor(diffDays / 7) + 1
  return week < 1 ? 1 : week
}
