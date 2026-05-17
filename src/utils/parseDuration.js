const DURATION_PATTERN = /^(\d+)D(\d+)H(\d+)M$/i

export function parseDuration(input) {
  const trimmed = input.trim().toUpperCase()
  if (!trimmed) return null

  const match = trimmed.match(DURATION_PATTERN)
  if (!match) return null

  const days = parseInt(match[1], 10)
  const hours = parseInt(match[2], 10)
  const minutes = parseInt(match[3], 10)

  if (hours >= 24 || minutes >= 60) return null

  const totalMs =
    days * 24 * 60 * 60 * 1000 +
    hours * 60 * 60 * 1000 +
    minutes * 60 * 1000

  if (totalMs <= 0) return null

  return { days, hours, minutes, totalMs }
}

export function formatEndTime(endDate) {
  return endDate.toLocaleString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short',
  })
}

export function getRemainingMs(endDate, now = Date.now()) {
  return endDate.getTime() - now
}

export function formatCountdown(remainingMs) {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000))
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const parts = []
  if (days > 0) parts.push(`${days}d`)
  if (days > 0 || hours > 0) parts.push(`${hours}h`)
  if (days > 0 || hours > 0 || minutes > 0) parts.push(`${minutes}m`)
  parts.push(`${seconds}s`)

  return parts.join(' ')
}
