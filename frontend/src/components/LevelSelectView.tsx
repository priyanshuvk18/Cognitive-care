import { useMemo, useState } from 'react'
import { ArrowLeft, Check, Lock, Play, Sparkles, Star, Zap } from 'lucide-react'
import { GAME_ARTWORK, formatSkill } from '../lib/game-assets'
import type { GameCatalogItem, GameProgress, LevelResponse } from '../types/cognitive'

const DIFFICULTY_FILTERS = ['ALL', 'BEGINNER', 'EASY', 'MEDIUM', 'HARD', 'EXPERT'] as const

interface LevelSelectViewProps {
  game: GameCatalogItem
  levelData: LevelResponse | null
  progress: GameProgress | null
  busy: boolean
  onBack: () => void
  onStartLevel: (levelNumber: number) => void
}

export function LevelSelectView({
  game,
  levelData,
  progress,
  busy,
  onBack,
  onStartLevel,
}: LevelSelectViewProps) {
  const [filter, setFilter] = useState<(typeof DIFFICULTY_FILTERS)[number]>('ALL')

  const filteredLevels = useMemo(() => {
    if (!levelData) return []
    if (filter === 'ALL') return levelData.levels
    return levelData.levels.filter(l => l.difficulty === filter)
  }, [levelData, filter])

  const nextUnlocked = useMemo(() => {
    if (!levelData) return 1
    const firstUnlocked = levelData.levels.find(l => l.level_status === 'UNLOCKED')
    return firstUnlocked?.level_number ?? levelData.currentLevel
  }, [levelData])

  return (
    <section className="level-page">
      <button type="button" className="secondary back-button" onClick={onBack}>
        <span className="btn-inline">
          <ArrowLeft size={16} /> All games
        </span>
      </button>

      <div className="level-hero">
        <div>
          <span className="eyebrow">
            {game.dimension} · {formatSkill(game.cognitive_skill)}
          </span>
          <h1>{game.title}</h1>
          <p>{game.description}</p>
          {levelData && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onStartLevel(nextUnlocked)}
            >
              <span className="btn-inline">
                <Play size={16} /> Play Level {nextUnlocked}
              </span>
            </button>
          )}
        </div>
        <div className="level-hero-icon" aria-hidden="true">
          {GAME_ARTWORK[game.code] || '🎮'}
        </div>
      </div>

      {progress && (
        <div className="kpi-grid kpi-grid-4">
          <article className="kpi-card">
            <div className="kpi-icon kpi-level"><Sparkles size={20} /></div>
            <div>
              <span>Current Level</span>
              <strong>{progress.currentLevel}/30</strong>
            </div>
          </article>
          <article className="kpi-card">
            <div className="kpi-icon kpi-games"><Check size={20} /></div>
            <div>
              <span>Completed</span>
              <strong>{progress.completedLevels}/30</strong>
            </div>
          </article>
          <article className="kpi-card">
            <div className="kpi-icon kpi-xp"><Zap size={20} /></div>
            <div>
              <span>Game XP</span>
              <strong>{progress.totalXp}</strong>
            </div>
          </article>
          <article className="kpi-card">
            <div className="kpi-icon kpi-stars"><Star size={20} /></div>
            <div>
              <span>Stars Earned</span>
              <strong>{progress.totalStars}/90</strong>
            </div>
          </article>
        </div>
      )}

      <div className="section-heading">
        <div>
          <h2>Choose your level</h2>
          <p>Complete each unlocked level to earn stars, XP, and unlock the next challenge.</p>
        </div>
        <div className="filter-pills" role="tablist" aria-label="Filter levels by difficulty">
          {DIFFICULTY_FILTERS.map(tier => (
            <button
              key={tier}
              type="button"
              role="tab"
              aria-selected={filter === tier}
              className={`filter-pill ${filter === tier ? 'active' : ''}`}
              onClick={() => setFilter(tier)}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {!levelData ? (
        <div className="panel loading-panel">Loading all 30 levels...</div>
      ) : filteredLevels.length === 0 ? (
        <div className="panel empty-state">No levels match the selected difficulty.</div>
      ) : (
        <div className="level-grid">
          {filteredLevels.map(level => {
            const locked = level.level_status === 'LOCKED'
            const completed = level.level_status === 'COMPLETED'
            const isCurrent = level.level_number === levelData.currentLevel && !completed

            return (
              <button
                type="button"
                key={level.id}
                className={`level-card ${completed ? 'completed' : ''} ${locked ? 'locked' : ''} ${
                  isCurrent ? 'current' : ''
                }`}
                disabled={locked || busy}
                aria-label={`Level ${level.level_number}, ${level.difficulty}, ${
                  completed ? `completed with ${level.stars} stars` : locked ? 'locked' : 'unlocked'
                }`}
                onClick={() => onStartLevel(level.level_number)}
              >
                <span className="level-number">
                  {locked ? (
                    <Lock size={15} />
                  ) : completed ? (
                    <Check size={16} />
                  ) : (
                    level.level_number
                  )}
                </span>
                <strong>Level {level.level_number}</strong>
                <span className={`diff-tag diff-${level.difficulty.toLowerCase()}`}>
                  {level.difficulty}
                </span>
                <span className="level-stars" aria-hidden="true">
                  {completed
                    ? '⭐'.repeat(level.stars) + '☆'.repeat(Math.max(0, 3 - level.stars))
                    : '☆☆☆'}
                </span>
                <span className="level-xp">
                  {completed ? `+${level.xp_earned} XP` : `⚡ ${level.xp_reward} XP`}
                </span>
                <span className="level-status">
                  {completed ? 'Replay' : locked ? 'Locked' : isCurrent ? 'Current' : 'Play now'}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
