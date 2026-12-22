import { useCallback, useEffect, useRef, useState } from 'react'
import { Play, RotateCcw, Undo2, Volume2, VolumeX } from 'lucide-react'
import { TABLA_PADS } from '../../lib/game-assets'
import type { GameSessionChallenge } from '../../types/cognitive'

interface TablaRhythmGameProps {
  session: GameSessionChallenge
  busy: boolean
  onSubmit: (answer: number[], attempts: number) => void
}

function getAudioContext(ref: React.MutableRefObject<AudioContext | null>): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!ref.current) {
    ref.current = new Ctor()
  }
  if (ref.current.state === 'suspended') {
    void ref.current.resume()
  }
  return ref.current
}

export function TablaRhythmGame({ session, busy, onSubmit }: TablaRhythmGameProps) {
  const audioRef = useRef<AudioContext | null>(null)
  const timersRef = useRef<number[]>([])

  const [muted, setMuted] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false)
  const [activePad, setActivePad] = useState<number | null>(null)
  const [activeStep, setActiveStep] = useState<number | null>(null)
  const [answer, setAnswer] = useState<number[]>([])
  const [replays, setReplays] = useState(0)

  const tempoMs = Math.max(420, Math.min(780, Math.round(session.previewSeconds * 95)))

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(t => window.clearTimeout(t))
    timersRef.current = []
  }, [])

  const playTone = useCallback(
    (padId: number) => {
      if (muted) return
      const ctx = getAudioContext(audioRef)
      if (!ctx) return
      const pad = TABLA_PADS[padId]
      if (!pad) return

      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const isBass = padId === 0 || padId === 1 || padId === 4

      osc.type = isBass ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(pad.freq, now)
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, pad.pitchEnd), now + (isBass ? 0.34 : 0.18))

      gain.gain.setValueAtTime(0.001, now)
      gain.gain.exponentialRampToValueAtTime(0.45, now + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isBass ? 0.42 : 0.25))

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.45)
    },
    [muted]
  )

  const playSequence = useCallback(
    (isReplay = false) => {
      clearTimers()
      setIsPlaying(true)
      setActivePad(null)
      setActiveStep(null)
      if (isReplay) setReplays(r => r + 1)

      session.challenge.forEach((beat, idx) => {
        const startAt = idx * tempoMs + 160
        const t1 = window.setTimeout(() => {
          setActivePad(beat)
          setActiveStep(idx)
          playTone(beat)
        }, startAt)
        const t2 = window.setTimeout(() => {
          setActivePad(null)
        }, startAt + Math.round(tempoMs * 0.62))
        timersRef.current.push(t1, t2)
      })

      const doneAt = session.challenge.length * tempoMs + 260
      const tDone = window.setTimeout(() => {
        setIsPlaying(false)
        setActivePad(null)
        setActiveStep(null)
        setHasPlayedOnce(true)
      }, doneAt)
      timersRef.current.push(tDone)
    },
    [clearTimers, playTone, session.challenge, tempoMs]
  )

  useEffect(() => {
    return () => {
      clearTimers()
      if (audioRef.current) {
        void audioRef.current.close()
        audioRef.current = null
      }
    }
  }, [clearTimers])

  const handlePadTap = useCallback(
    (padId: number) => {
      if (isPlaying || busy || answer.length >= session.challenge.length) return
      playTone(padId)
      setActivePad(padId)
      window.setTimeout(() => setActivePad(cur => (cur === padId ? null : cur)), 200)
      setAnswer(prev => [...prev, padId])
    },
    [answer.length, busy, isPlaying, playTone, session.challenge.length]
  )

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const num = Number(e.key)
      if (num >= 1 && num <= 6) {
        handlePadTap(num - 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handlePadTap])

  return (
    <div className="game-stage">
      <div className="tabla-header">
        <div>
          <h2>Listen &amp; Repeat the Tabla Taal</h2>
          <p>
            {isPlaying
              ? `Playing beat ${(activeStep ?? 0) + 1} of ${session.challenge.length}...`
              : hasPlayedOnce
                ? `Tap the tabla pads in the exact rhythm (${answer.length}/${session.challenge.length} entered). Keys 1–6 also work.`
                : 'Press "Play Rhythm" to listen to the tabla sequence and watch the glowing drums.'}
          </p>
        </div>
        <button
          type="button"
          className="secondary icon-btn"
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          onClick={() => setMuted(m => !m)}
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>

      <div className="inline-stats">
        <button
          type="button"
          className={hasPlayedOnce ? 'secondary' : ''}
          disabled={isPlaying || busy}
          onClick={() => playSequence(hasPlayedOnce)}
        >
          <span className="btn-inline">
            {hasPlayedOnce ? <RotateCcw size={16} /> : <Play size={16} />}
            {hasPlayedOnce ? 'Replay Rhythm' : 'Play Rhythm'}
          </span>
        </button>
        <span className="pill">Tempo: {Math.round(60000 / tempoMs)} BPM</span>
        <span className="pill">Replays: {replays}</span>
      </div>

      <div className="rhythm-strip" aria-label="Recorded rhythm slots">
        {session.challenge.map((_, i) => {
          const isBeatPlaying = isPlaying && activeStep === i
          const beatVal = answer[i]
          const pad = beatVal !== undefined ? TABLA_PADS[beatVal] : null
          return (
            <div
              key={i}
              className={`rhythm-dot ${isBeatPlaying ? 'playing' : ''} ${pad ? 'filled' : ''}`}
              style={pad ? { background: pad.color, color: 'white' } : undefined}
            >
              {isBeatPlaying ? '♪' : pad ? pad.bol : i + 1}
            </div>
          )
        })}
      </div>

      <div className="tabla-grid">
        {TABLA_PADS.map(pad => {
          const lit = activePad === pad.id
          return (
            <button
              key={pad.id}
              type="button"
              className={`tabla-pad ${lit ? 'lit' : ''}`}
              style={{
                background: lit ? pad.accent : pad.color,
                color: lit ? '#1f2937' : 'white',
              }}
              disabled={isPlaying || busy || answer.length >= session.challenge.length}
              onClick={() => handlePadTap(pad.id)}
            >
              <span className="tabla-key">Key {pad.keyHint}</span>
              <strong className="tabla-bol">{pad.bol}</strong>
              <small>{pad.desc}</small>
            </button>
          )
        })}
      </div>

      <div className="actions">
        <button
          type="button"
          className="secondary"
          disabled={isPlaying || busy || answer.length === 0}
          onClick={() => setAnswer(prev => prev.slice(0, -1))}
        >
          <span className="btn-inline"><Undo2 size={16} /> Undo</span>
        </button>
        <button
          type="button"
          disabled={isPlaying || busy || answer.length !== session.challenge.length}
          onClick={() => onSubmit(answer, Math.max(1, 1 + replays))}
        >
          {busy ? 'Submitting...' : 'Submit Rhythm'}
        </button>
      </div>
    </div>
  )
}
