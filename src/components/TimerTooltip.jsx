import { useEffect, useRef, useState } from 'react'
import {
  formatCountdown,
  formatEndTime,
  getRemainingMs,
  parseDuration,
} from '../utils/parseDuration'
import './TimerTooltip.css'

export default function TimerTooltip({
  id,
  x,
  y,
  label,
  duration,
  endTime,
  onLabelChange,
  onDurationChange,
  onClose,
}) {
  const error = duration.trim() !== '' && !parseDuration(duration.trim())
  const [collapsed, setCollapsed] = useState(true)
  const [now, setNow] = useState(() => Date.now())
  const ref = useRef(null)
  const inputRef = useRef(null)
  const [position, setPosition] = useState({ left: x, top: y })

  const remainingMs = endTime ? getRemainingMs(endTime, now) : null
  const isReady = remainingMs !== null && remainingMs <= 0
  const countdown =
    remainingMs !== null && remainingMs > 0 ? formatCountdown(remainingMs) : null

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    const pad = 12
    let left = x
    let top = y

    if (left + rect.width > window.innerWidth - pad) {
      left = window.innerWidth - rect.width - pad
    }
    if (top + rect.height > window.innerHeight - pad) {
      top = window.innerHeight - rect.height - pad
    }
    left = Math.max(pad, left)
    top = Math.max(pad, top)

    setPosition({ left, top })
  }, [x, y, duration, label, endTime, error, collapsed, isReady])

  useEffect(() => {
    if (!endTime) return

    setNow(Date.now())
    const tick = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(tick)
  }, [endTime])

  function toggleCollapsed() {
    setCollapsed((c) => {
      const next = !c
      if (!next) {
        requestAnimationFrame(() => inputRef.current?.focus())
      }
      return next
    })
  }

  function handlePointerDown(e) {
    e.stopPropagation()
  }

  function handleReset(e) {
    e.stopPropagation()
    onDurationChange('03D00H00M')
  }

  function renderCountdown(className = 'timer-tooltip__countdown') {
    if (isReady) {
      return <span className={`${className} ${className}--ready`}>Ready!</span>
    }
    if (countdown) {
      return <span className={className}>{countdown}</span>
    }
    return null
  }

  const labelTrimmed = label.trim()
  const collapsedLabel =
    error && duration.trim()
      ? duration.trim()
      : isReady
        ? 'Ready!'
        : countdown || duration.trim() || '—'

  const headerTitle = labelTrimmed || 'Timer'

  return (
    <div
      ref={ref}
      className={`timer-tooltip${collapsed ? ' timer-tooltip--collapsed' : ''}${isReady ? ' timer-tooltip--ready' : ''}`}
      style={{ left: position.left, top: position.top }}
      onPointerDown={handlePointerDown}
    >
      <div className="timer-tooltip__header">
        <button
          type="button"
          className="timer-tooltip__toggle"
          onClick={toggleCollapsed}
          aria-label={collapsed ? 'Expand' : 'Collapse'}
          aria-expanded={!collapsed}
        >
          {collapsed ? '▸' : '▾'}
        </button>
        {collapsed ? (
          <button
            type="button"
            className={`timer-tooltip__duration${error ? ' timer-tooltip__duration--error' : ''}${isReady ? ' timer-tooltip__duration--ready' : ''}`}
            onClick={toggleCollapsed}
            title="Expand to edit"
          >
            {collapsedLabel}
          </button>
        ) : (
          <span className="timer-tooltip__header-title">{headerTitle}</span>
        )}
        <button
          type="button"
          className="timer-tooltip__refresh"
          onClick={handleReset}
          aria-label="Reset to 3 days"
          title="Reset to 3d 0h 0m"
        >
          ↻
        </button>
        <button
          type="button"
          className="timer-tooltip__close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
      </div>

      {!collapsed && (
        <div className="timer-tooltip__body">
          <label className="timer-tooltip__field-label" htmlFor={`label-${id}`}>
            Label <span className="timer-tooltip__optional">(optional)</span>
          </label>
          <input
            id={`label-${id}`}
            className="timer-tooltip__input timer-tooltip__input--text"
            type="text"
            placeholder="e.g. North larder"
            value={label}
            onChange={(e) => onLabelChange(e.target.value)}
            spellCheck={false}
          />
          <label className="timer-tooltip__field-label" htmlFor={`duration-${id}`}>
            Duration
          </label>
          <input
            ref={inputRef}
            id={`duration-${id}`}
            className={`timer-tooltip__input${error ? ' timer-tooltip__input--error' : ''}`}
            type="text"
            placeholder="01D12H30M"
            value={duration}
            onChange={(e) => onDurationChange(e.target.value.toUpperCase())}
            autoFocus
            spellCheck={false}
          />
          <p className="timer-tooltip__hint">Format: xxDxxHxxM</p>
          {endTime && (
            <div className="timer-tooltip__result">
              <span className="timer-tooltip__result-label">Ends at</span>
              <span className="timer-tooltip__end-time">{formatEndTime(endTime)}</span>
              {renderCountdown()}
            </div>
          )}
          {error && (
            <p className="timer-tooltip__error">Invalid format — use e.g. 01D12H30M</p>
          )}
        </div>
      )}
    </div>
  )
}
