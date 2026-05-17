import { formatEndTime } from '../utils/parseDuration'
import './Ledger.css'

function displayName(label, index) {
  const trimmed = label?.trim()
  if (trimmed) return trimmed
  return `Timer ${index + 1}`
}

export default function Ledger({ entries }) {
  return (
    <aside className="ledger">
      <h2 className="ledger__title">Timers</h2>
      {entries.length === 0 ? (
        <p className="ledger__empty">No timers yet. Click the map to add one.</p>
      ) : (
        <ul className="ledger__list">
          {entries.map((entry, index) => (
            <li key={entry.id} className="ledger__item">
              <span className="ledger__name">{displayName(entry.label, index)}</span>
              <span className="ledger__duration">
                {entry.duration?.trim() || '—'}
              </span>
              <span className="ledger__end">
                {entry.endTime ? formatEndTime(entry.endTime) : '—'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
