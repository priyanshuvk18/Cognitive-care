import { useEffect, useMemo, useState } from 'react'
import { Eye, Sparkles } from 'lucide-react'
import { SPICE_ITEMS } from '../../lib/game-assets'
import type { GameSessionChallenge } from '../../types/cognitive'

interface MasalaMatchGameProps {
  session: GameSessionChallenge
  busy: boolean
  onSubmit: (answer: number[], attempts: number) => void
}

interface MatchCard {
  uid: number
  spiceId: number
  slotIndex: number
}

function shuffleCards(cards: MatchCard[]): MatchCard[] {
  const copy = [...cards]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

export function MasalaMatchGame({ session, busy, onSubmit }: MasalaMatchGameProps) {
  const [preview, setPreview] = useState(true)
  const [secondsLeft, setSecondsLeft] = useState(session.previewSeconds)

  // Build shuffled card pairs for every challenge slot (plus distractor pair for harder levels).
  const cards = useMemo(() => {
    const base: MatchCard[] = []
    let uid = 0
    session.challenge.forEach((spiceId, slotIndex) => {
      base.push({ uid: uid++, spiceId, slotIndex })
      base.push({ uid: uid++, spiceId, slotIndex })
    })
    return shuffleCards(base)
  }, [session.challenge])

  const [flipped, setFlipped] = useState<number[]>([])
  const [matchedUids, setMatchedUids] = useState<number[]>([])
  const [matchedOrder, setMatchedOrder] = useState<number[]>([])
  const [attempts, setAttempts] = useState(0)
  const [lockedBoard, setLockedBoard] = useState(false)
  const [feedback, setFeedback] = useState('')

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

  function handleFlip(uid: number) {
    if (lockedBoard || busy) return
    if (flipped.includes(uid) || matchedUids.includes(uid)) return

    const nextFlipped = [...flipped, uid]
    setFlipped(nextFlipped)

    if (nextFlipped.length === 2) {
      const [firstUid, secondUid] = nextFlipped
      const first = cards.find(c => c.uid === firstUid)
      const second = cards.find(c => c.uid === secondUid)
      if (!first || !second) return

      setAttempts(a => a + 1)

      if (first.spiceId === second.spiceId) {
        const spice = SPICE_ITEMS[first.spiceId]
        setFeedback(`Matched ${spice.name} (${spice.hindi})!`)
        setMatchedUids(prev => [...prev, firstUid, secondUid])
        setMatchedOrder(prev => [...prev, first.spiceId])
        setFlipped([])
      } else {
        setFeedback('Not a match — remember their positions!')
        setLockedBoard(true)
        window.setTimeout(() => {
          setFlipped([])
          setLockedBoard(false)
        }, 700)
      }
    }
  }

  const allMatched = matchedOrder.length === session.challenge.length

  // For recognition + order scoring: once all pairs are matched, players confirm order or submit.
  const [phase, setPhase] = useState<'match' | 'order'>('match')
  const [orderedAnswer, setOrderedAnswer] = useState<number[]>([])

  if (preview) {
    const pct = Math.max(0, (secondsLeft / Math.max(1, session.previewSeconds)) * 100)
    return (
      <div className="game-stage">
        <h2>Memorize the Spice Platter</h2>
        <p>
          Remember the spices and their order ({secondsLeft}s remaining).
          Then match all pairs and arrange them as shown.
        </p>

        <div className="countdown-track" aria-hidden="true">
          <div className="countdown-fill" style={{ width: `${pct}%` }} />
        </div>

        <div className="spice-platter">
          {session.challenge.map((spiceId, i) => {
            const spice = SPICE_ITEMS[spiceId]
            return (
              <div
                key={i}
                className="spice-token"
                style={{ background: spice.bg, borderColor: spice.color }}
              >
                <span className="sequence-pos">{i + 1}</span>
                <span className="spice-emoji" aria-hidden="true">{spice.emoji}</span>
                <strong>{spice.name}</strong>
                <small>{spice.hindi}</small>
              </div>
            )
          })}
        </div>

        <button type="button" className="secondary" onClick={() => setPreview(false)}>
          <span className="btn-inline"><Eye size={16} /> Start Matching</span>
        </button>
      </div>
    )
  }

  if (phase === 'order') {
    return (
      <div className="game-stage">
        <h2>Recall the Spice Order</h2>
        <p>
          Great matching ({attempts} attempts)! Now select the spices in the exact order shown on the platter.
        </p>

        <div className="sequence">
          {session.challenge.map((_, i) => {
            const selected = orderedAnswer[i]
            const spice = selected !== undefined ? SPICE_ITEMS[selected] : null
            return (
              <div className={`sequence-tile ${spice ? 'filled' : ''}`} key={i}>
                <span className="sequence-pos">{i + 1}</span>
                <span className="sequence-emoji">{spice ? spice.emoji : '?'}</span>
                <small>{spice ? spice.name : 'Pick spice'}</small>
              </div>
            )
          })}
        </div>

        <div className="spice-picker">
          {SPICE_ITEMS.map(spice => (
            <button
              type="button"
              key={spice.id}
              className="spice-pick-btn"
              style={{ background: spice.bg, color: '#20352e', borderColor: spice.color }}
              disabled={busy || orderedAnswer.length >= session.challenge.length}
              onClick={() => setOrderedAnswer(prev => [...prev, spice.id])}
            >
              <span aria-hidden="true">{spice.emoji}</span>
              <strong>{spice.name}</strong>
              <small>{spice.hindi}</small>
            </button>
          ))}
        </div>

        <div className="actions">
          <button
            type="button"
            className="secondary"
            disabled={busy || orderedAnswer.length === 0}
            onClick={() => setOrderedAnswer(prev => prev.slice(0, -1))}
          >
            Undo
          </button>
          <button
            type="button"
            disabled={busy || orderedAnswer.length !== session.challenge.length}
            onClick={() => onSubmit(orderedAnswer, Math.max(1, attempts))}
          >
            {busy ? 'Submitting...' : 'Submit spices'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="game-stage">
      <h2>Find All Matching Spice Pairs</h2>
      <div className="inline-stats">
        <span className="pill">
          Pairs matched: {matchedOrder.length}/{session.challenge.length}
        </span>
        <span className="pill">Attempts: {attempts}</span>
      </div>
      {feedback && <p className="game-feedback">{feedback}</p>}

      <div className="masala-grid">
        {cards.map(card => {
          const isOpen = flipped.includes(card.uid) || matchedUids.includes(card.uid)
          const isMatched = matchedUids.includes(card.uid)
          const spice = SPICE_ITEMS[card.spiceId]
          return (
            <button
              type="button"
              key={card.uid}
              className={`masala-card ${isOpen ? 'revealed' : ''} ${isMatched ? 'matched' : ''}`}
              style={isOpen ? { background: spice.bg, borderColor: spice.color } : undefined}
              disabled={busy || isMatched || lockedBoard}
              aria-label={isOpen ? `${spice.name} (${spice.hindi})` : 'Hidden spice card'}
              onClick={() => handleFlip(card.uid)}
            >
              {isOpen ? (
                <>
                  <span className="masala-emoji" aria-hidden="true">{spice.emoji}</span>
                  <strong>{spice.name}</strong>
                  <small>{spice.hindi}</small>
                </>
              ) : (
                <span className="masala-back" aria-hidden="true">?</span>
              )}
            </button>
          )
        })}
      </div>

      <div className="actions">
        {allMatched && (
          <button type="button" onClick={() => setPhase('order')}>
            <span className="btn-inline">
              <Sparkles size={16} /> Arrange Spice Order →
            </span>
          </button>
        )}
      </div>
    </div>
  )
}
