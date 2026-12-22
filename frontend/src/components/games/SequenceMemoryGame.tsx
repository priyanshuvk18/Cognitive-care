import { useEffect, useState } from 'react'
import { Undo2, Trash2 } from 'lucide-react'
import {
  FESTIVAL_LABELS,
  FESTIVAL_SYMBOLS,
  RANGOLI_LABELS,
  RANGOLI_SYMBOLS,
} from '../../lib/game-assets'
import type { GameSessionChallenge } from '../../types/cognitive'

interface SequenceMemoryGameProps {
  session: GameSessionChallenge
  busy: boolean
  onSubmit: (answer: number[]) => void
}

export function SequenceMemoryGame({ session, busy, onSubmit }: SequenceMemoryGameProps) {
  const isRangoli = session.gameCode === 'rangoli-memory'
  const symbols = isRangoli ? RANGOLI_SYMBOLS : FESTIVAL_SYMBOLS
  const labels = isRangoli ? RANGOLI_LABELS : FESTIVAL_LABELS

  const [preview, setPreview] = useState(true)
  const [secondsLeft, setSecondsLeft] = useState(session.previewSeconds)
  const [answer, setAnswer] = useState<number[]>([])

  useEffect(() => {
    if (!preview) return
    const timer = window.setTimeout(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          setPreview(false)
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [preview, secondsLeft])

  if (preview) {
    const pct = Math.max(0, (secondsLeft / Math.max(1, session.previewSeconds)) * 100)
    return (
      <div className="game-stage">
        <h2>{isRangoli ? 'Memorize the Rangoli pattern' : 'Remember this festival sequence'}</h2>
        <p>Observe each symbol carefully — {secondsLeft}s remaining.</p>

        <div className="countdown-track" aria-hidden="true">
          <div className="countdown-fill" style={{ width: `${pct}%` }} />
        </div>

        <div className="sequence">
          {session.challenge.map((value, i) => (
            <div className="sequence-tile" key={i}>
              <span className="sequence-pos">{i + 1}</span>
              <span className="sequence-emoji" aria-label={labels[value]}>
                {symbols[value]}
              </span>
              <small>{labels[value]}</small>
            </div>
          ))}
        </div>

        <button type="button" className="secondary" onClick={() => setPreview(false)}>
          I am ready to answer
        </button>
      </div>
    )
  }

  return (
    <div className="game-stage">
      <h2>Recreate the exact order</h2>
      <p>
        {answer.length} of {session.challenge.length} selected
      </p>

      <div className="sequence">
        {session.challenge.map((_, i) => (
          <div className={`sequence-tile ${answer[i] !== undefined ? 'filled' : ''}`} key={i}>
            <span className="sequence-pos">{i + 1}</span>
            <span className="sequence-emoji">
              {answer[i] === undefined ? '?' : symbols[answer[i]]}
            </span>
            <small>{answer[i] === undefined ? 'Empty' : labels[answer[i]]}</small>
          </div>
        ))}
      </div>

      <div className="symbol-grid">
        {symbols.map((symbol, i) => (
          <button
            type="button"
            key={i}
            className="symbol-btn"
            aria-label={`Select ${labels[i]}`}
            disabled={busy || answer.length >= session.challenge.length}
            onClick={() => setAnswer(old => [...old, i])}
          >
            <span aria-hidden="true">{symbol}</span>
            <small>{labels[i]}</small>
          </button>
        ))}
      </div>

      <div className="actions">
        <button
          type="button"
          className="secondary"
          disabled={busy || answer.length === 0}
          onClick={() => setAnswer(old => old.slice(0, -1))}
        >
          <span className="btn-inline"><Undo2 size={16} /> Undo</span>
        </button>
        <button
          type="button"
          className="secondary"
          disabled={busy || answer.length === 0}
          onClick={() => setAnswer([])}
        >
          <span className="btn-inline"><Trash2 size={16} /> Clear</span>
        </button>
        <button
          type="button"
          disabled={busy || answer.length !== session.challenge.length}
          onClick={() => onSubmit(answer)}
        >
          {busy ? 'Submitting...' : 'Submit answer'}
        </button>
      </div>
    </div>
  )
}
