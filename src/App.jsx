import { useCallback } from 'react'
import Ledger from './components/Ledger'
import TimerTooltip from './components/TimerTooltip'
import { useSharedTimers } from './hooks/useSharedTimers'
import './App.css'

export default function App() {
  const {
    tooltips,
    loading,
    error,
    updateTooltip,
    addTooltip,
    removeTooltip,
    computeEndTime,
  } = useSharedTimers()

  const handleMapClick = useCallback(
    (e) => {
      if (loading) return
      if (e.target.closest('.timer-tooltip, .ledger')) return
      addTooltip(e.clientX, e.clientY)
    },
    [loading, addTooltip],
  )

  return (
    <main className="app" onClick={handleMapClick}>
      <div className="app__map" role="presentation" />
      <Ledger entries={tooltips} />
      {error && <p className="app__status app__status--error">{error}</p>}
      {loading && <p className="app__status">Loading timers…</p>}
      {tooltips.map((t) => (
        <TimerTooltip
          key={t.id}
          id={t.id}
          x={t.x}
          y={t.y}
          label={t.label}
          duration={t.duration}
          endTime={t.endTime}
          onLabelChange={(label) => updateTooltip(t.id, { label })}
          onDurationChange={(duration) =>
            updateTooltip(t.id, {
              duration,
              endTime: computeEndTime(duration),
            })
          }
          onClose={() => removeTooltip(t.id)}
        />
      ))}
      {!loading && tooltips.length === 0 && (
        <p className="app__hint">Click anywhere to add a timer</p>
      )}
    </main>
  )
}
