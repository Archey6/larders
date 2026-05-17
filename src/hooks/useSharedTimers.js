import { useCallback, useEffect, useRef, useState } from 'react'
import {
  deserializeTimers,
  fetchTimers,
  saveTimers,
  serializeTimers,
} from '../api/timersApi'
import { parseDuration } from '../utils/parseDuration'

const POLL_MS = 5000
const SAVE_DEBOUNCE_MS = 400

export function computeEndTime(duration) {
  const parsed = parseDuration(duration.trim())
  if (!parsed) return null
  return new Date(Date.now() + parsed.totalMs)
}

export function useSharedTimers() {
  const [tooltips, setTooltips] = useState([])
  const [nextId, setNextId] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const updatedAtRef = useRef(null)
  const dirtyRef = useRef(false)
  const saveTimerRef = useRef(null)
  const tooltipsRef = useRef(tooltips)
  const nextIdRef = useRef(nextId)

  tooltipsRef.current = tooltips
  nextIdRef.current = nextId

  const applyRemote = useCallback((data) => {
    setNextId(data.nextId ?? 0)
    setTooltips(deserializeTimers(data.timers ?? []))
    updatedAtRef.current = data.updatedAt ?? null
  }, [])

  const persist = useCallback(async () => {
    const payload = {
      nextId: nextIdRef.current,
      timers: serializeTimers(tooltipsRef.current),
    }
    try {
      const saved = await saveTimers(payload)
      updatedAtRef.current = saved.updatedAt
      dirtyRef.current = false
      setError(null)
    } catch {
      setError('Could not save — will retry on next change')
    }
  }, [])

  const scheduleSave = useCallback(() => {
    dirtyRef.current = true
    clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      persist()
    }, SAVE_DEBOUNCE_MS)
  }, [persist])

  const updateTooltip = useCallback(
    (id, patch) => {
      setTooltips((prev) => {
        const next = prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
        return next
      })
      scheduleSave()
    },
    [scheduleSave],
  )

  const addTooltip = useCallback(
    (x, y) => {
      const id = nextIdRef.current
      nextIdRef.current = id + 1
      setNextId(id + 1)
      setTooltips((prev) => [
        ...prev,
        { id, x, y, label: '', duration: '', endTime: null },
      ])
      scheduleSave()
    },
    [scheduleSave],
  )

  const removeTooltip = useCallback(
    (id) => {
      setTooltips((prev) => prev.filter((t) => t.id !== id))
      scheduleSave()
    },
    [scheduleSave],
  )

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const data = await fetchTimers()
        if (!cancelled) {
          applyRemote(data)
          setError(null)
        }
      } catch {
        if (!cancelled) setError('Could not load timers')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [applyRemote])

  useEffect(() => {
    const id = setInterval(async () => {
      if (dirtyRef.current) return
      try {
        const data = await fetchTimers()
        if (data.updatedAt !== updatedAtRef.current) {
          applyRemote(data)
        }
      } catch {
        /* ignore poll errors */
      }
    }, POLL_MS)
    return () => clearInterval(id)
  }, [applyRemote])

  useEffect(() => {
    return () => clearTimeout(saveTimerRef.current)
  }, [])

  return {
    tooltips,
    loading,
    error,
    updateTooltip,
    addTooltip,
    removeTooltip,
    computeEndTime,
  }
}
