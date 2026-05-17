const API = '/api/timers'

export async function fetchTimers() {
  const res = await fetch(API)
  if (!res.ok) throw new Error('Failed to load timers')
  return res.json()
}

export async function saveTimers(payload) {
  const res = await fetch(API, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Failed to save timers')
  return res.json()
}

export function serializeTimers(timers) {
  return timers.map((t) => ({
    id: t.id,
    x: t.x,
    y: t.y,
    label: t.label,
    duration: t.duration,
    endTime: t.endTime ? t.endTime.toISOString() : null,
  }))
}

export function deserializeTimers(timers) {
  return timers.map((t) => ({
    id: t.id,
    x: t.x,
    y: t.y,
    label: t.label ?? '',
    duration: t.duration ?? '',
    endTime: t.endTime ? new Date(t.endTime) : null,
  }))
}
