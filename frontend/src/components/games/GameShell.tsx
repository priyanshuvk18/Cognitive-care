import type { ReactNode } from 'react'
import { ArrowLeft, ChevronRight, RotateCcw } from 'lucide-react'
import type {
  GameCatalogItem,
  GameProgress,
  GameSessionChallenge,
  GameSessionResult,
} from '../../types/cognitive'

interface GameShellProps {
  game: GameCatalogItem
  levelNumber: number
  session: GameSessionChallenge
  result: GameSessionResult | null
  progress: GameProgress | null
  busy: boolean
  error: string
  onLeave: () => void
  onNextLevel: () => void
  onReplay: () => void
  children: ReactNode
}

export function GameShell({
  game,
  levelNumber,
  session,
  result,
  progress,
  busy,
  error,
  onLeave,
  onNextLevel,
  onReplay,
  children,
}: GameShellProps) {
  const earnedStars = result
    ? result.accuracy >= 90
      ? 3
      : result.accuracy >= 70
        ? 2
        : 1
    : 0
  const canAdvance = levelNumber < 30 && (progress?.currentLevel ?? 1) > levelNumber

  return (
    <section className="panel game-panel">
      <div className="game-shell-top">
        <button type="button" className="secondary" disabled={busy} onClick={onLeave}>
          <span className="btn-inline">
            <ArrowLeft size={16} /> Back to levels
          </span>
        </button>
        <div className="game-shell-meta">
          <span className="pill">Level {levelNumber}/30</span>
          <span className="pill pill-accent">{session.difficulty}</span>
          <span className="pill">{session.challenge.length} items</span>
        </div>
      </div>

      <span className="eyebrow">{game.dimension} COGNITIVE CHALLENGE</span>
      <h1>{game.title}</h1>

      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}

      {result ? (
        <div aria-live="polite" className="result-view">
          <div className="result-icon" aria-hidden="true">
            {earnedStars === 3 ? '🏆' : earnedStars === 2 ? '🎉' : '👏'}
          </div>
          <h2>Level {levelNumber} Completed!</h2>
          <p className="result-stars" aria-label={`Earned ${earnedStars} out of 3 stars`}>
            {'⭐'.repeat(earnedStars)}{'☆'.repeat(3 - earnedStars)}
          </p>
          <p>
            Your verified result is saved.
            {canAdvance ? ` Level ${levelNumber + 1} is now unlocked!` : ' Keep sharpening your memory!'}
          </p>

          <div className="metrics">
            <article>
              <span>Score</span>
              <strong>{result.score}</strong>
            </article>
            <article>
              <span>Accuracy</span>
              <strong>{result.accuracy}%</strong>
            </article>
            <article>
              <span>Time</span>
              <strong>{result.durationSeconds}s</strong>
            </article>
            <article>
              <span>Attempts</span>
              <strong>{result.attempts}</strong>
            </article>
          </div>

          <div className="reward-note">
            <span>⭐ Total stars: {progress?.totalStars ?? 0}</span>
            <span>⚡ Total XP: {progress?.totalXp ?? 0}</span>
            <span>Current level: {progress?.currentLevel ?? levelNumber}/30</span>
          </div>

          <div className="actions result-actions">
            <button type="button" className="secondary" disabled={busy} onClick={onReplay}>
              <span className="btn-inline">
                <RotateCcw size={16} /> Play again
              </span>
            </button>
            <button type="button" className="secondary" disabled={busy} onClick={onLeave}>
              Level list
            </button>
            {canAdvance && (
              <button type="button" disabled={busy} onClick={onNextLevel}>
                <span className="btn-inline">
                  Next Level ({levelNumber + 1}) <ChevronRight size={16} />
                </span>
              </button>
            )}
          </div>
        </div>
      ) : (
        children
      )}
    </section>
  )
}
