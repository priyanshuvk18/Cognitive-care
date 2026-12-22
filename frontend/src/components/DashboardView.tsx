import {
  Activity,
  Award,
  BarChart3,
  Clock,
  Flame,
  Gamepad2,
  Play,
  Sparkles,
  Star,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ACHIEVEMENT_ICONS,
  GAME_ACCENTS,
  GAME_ARTWORK,
  SUPPORTED_GAME_CODES,
  formatDuration,
  formatSkill,
} from '../lib/game-assets'
import type {
  Achievement,
  GameCatalogItem,
  GameStatistics,
  ProgressionSummary,
  RecommendationResponse,
  SessionHistoryItem,
  UserProfile,
} from '../types/cognitive'

interface DashboardViewProps {
  user: UserProfile
  games: GameCatalogItem[]
  stats: GameStatistics | null
  summary: ProgressionSummary | null
  achievements: Achievement[]
  history: SessionHistoryItem[]
  recommendations: RecommendationResponse | null
  busy: boolean
  onOpenGame: (game: GameCatalogItem) => void
  onStartRecommended: (gameCode: string, levelNumber: number) => void
}

function isAchievementEarned(earned: boolean | number): boolean {
  return earned === true || earned === 1
}

export function DashboardView({
  user,
  games,
  stats,
  summary,
  achievements,
  history,
  recommendations,
  busy,
  onOpenGame,
  onStartRecommended,
}: DashboardViewProps) {
  const earnedCount = achievements.filter(a => isAchievementEarned(a.earned)).length
  const totalXp = summary?.totalXp ?? 0
  const totalStars = summary?.totalStars ?? 0
  const highestLevel = summary?.highestLevel ?? 1
  const completedLevels = summary?.completedLevels ?? 0
  const totalLevels = summary?.totalLevels ?? games.length * 30
  const gamesCompleted = stats?.completed_games ?? 0
  const avgAccuracy = stats?.average_accuracy ?? 0

  const gameRowMap = new Map(
    (summary?.games ?? []).map(row => [row.gameCode, row])
  )

  const skillChartData = (recommendations?.skill_insights ?? [])
    .filter(s => s.sessions_completed > 0 && s.average_accuracy != null)
    .map(s => ({
      name: formatSkill(s.cognitive_skill),
      accuracy: Number(s.average_accuracy ?? 0),
      sessions: s.sessions_completed,
      status: s.status,
    }))

  const nextActivity = recommendations?.recommended_next_activity ?? null
  const nextActivitySupported = nextActivity
    ? (SUPPORTED_GAME_CODES as readonly string[]).includes(nextActivity.game_code)
    : false

  return (
    <div className="dashboard-content">
      <section className="welcome-hero">
        <div className="welcome-copy">
          <span className="eyebrow">YOUR DAILY COGNITIVE WORKOUT</span>
          <h1>Welcome, {user.fullName}</h1>
          <p>
            Track real progress across all six cognitive skills, unlock 180 levels,
            and follow personalized recommendations built from your gameplay history.
          </p>
          <div className="profile-pills">
            <span className="pill">{user.email}</span>
            <span className="pill pill-accent">Role: {user.role}</span>
            <span className="pill">
              <Award size={14} aria-hidden="true" />
              {completedLevels}/{totalLevels} levels completed
            </span>
          </div>
        </div>
        <div className="welcome-badge" aria-hidden="true">
          <div className="welcome-badge-xp">⚡ {totalXp} XP</div>
          <div className="welcome-badge-stars">⭐ {totalStars} Stars</div>
          <small>Highest Level {highestLevel}/30</small>
        </div>
      </section>

      <section className="kpi-grid" aria-label="Player statistics">
        <article className="kpi-card">
          <div className="kpi-icon kpi-xp"><Zap size={20} /></div>
          <div>
            <span>Total XP</span>
            <strong>{totalXp}</strong>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon kpi-stars"><Star size={20} /></div>
          <div>
            <span>Total Stars</span>
            <strong>{totalStars}</strong>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon kpi-level"><Flame size={20} /></div>
          <div>
            <span>Current Highest Level</span>
            <strong>{highestLevel}/30</strong>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon kpi-games"><Gamepad2 size={20} /></div>
          <div>
            <span>Games Played</span>
            <strong>{gamesCompleted}</strong>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon kpi-acc"><Target size={20} /></div>
          <div>
            <span>Average Accuracy</span>
            <strong>{avgAccuracy}%</strong>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon kpi-ach"><Trophy size={20} /></div>
          <div>
            <span>Achievements</span>
            <strong>{earnedCount}/{achievements.length}</strong>
          </div>
        </article>
      </section>

      {recommendations && (
        <section className="panel ai-spotlight" aria-label="AI personalized recommendations">
          <div className="ai-spotlight-header">
            <div className="ai-title-row">
              <Sparkles size={20} className="ai-sparkle" aria-hidden="true" />
              <h2>AI Personalized Coaching</h2>
              <span className="ai-source-badge">
                {recommendations.source === 'AI_SERVICE'
                  ? 'FastAPI AI Engine'
                  : 'Data-Driven Fallback'}
              </span>
              {recommendations.overall_trend !== 'NO_DATA' && (
                <span className={`trend-badge trend-${recommendations.overall_trend.toLowerCase()}`}>
                  {recommendations.overall_trend === 'IMPROVING' ? (
                    <><TrendingUp size={14} /> Improving</>
                  ) : recommendations.overall_trend === 'NEEDS_FOCUS' ? (
                    <><TrendingDown size={14} /> Needs Focus</>
                  ) : (
                    <><Activity size={14} /> Steady</>
                  )}
                </span>
              )}
            </div>
            <span className="ai-meta">
              {recommendations.completed_sessions_analyzed === 0
                ? 'Beginner plan · 0 sessions analyzed yet'
                : `${recommendations.completed_sessions_analyzed} completed session${
                    recommendations.completed_sessions_analyzed === 1 ? '' : 's'
                  } analyzed · Recommended: ${recommendations.recommended_difficulty}`}
            </span>
          </div>

          {nextActivity && (
            <div className="ai-next-card">
              <div className="ai-next-icon">
                {GAME_ARTWORK[nextActivity.game_code] || '🎮'}
              </div>
              <div className="ai-next-body">
                <span className="eyebrow">RECOMMENDED NEXT ACTIVITY</span>
                <h3>
                  {nextActivity.game_title} · Level {nextActivity.recommended_level}
                </h3>
                <p>{nextActivity.reason}</p>
                <div className="ai-next-tags">
                  <span className="pill">{nextActivity.dimension}</span>
                  <span className="pill">{formatSkill(nextActivity.cognitive_skill)}</span>
                  <span className="pill pill-accent">{nextActivity.recommended_difficulty}</span>
                </div>
              </div>
              {nextActivitySupported && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    onStartRecommended(nextActivity.game_code, nextActivity.recommended_level)
                  }
                >
                  <span className="btn-inline">
                    <Play size={16} /> Start Level {nextActivity.recommended_level}
                  </span>
                </button>
              )}
            </div>
          )}

          {recommendations.practice_suggestions.length > 0 && (
            <div className="ai-suggestions">
              <h4>Practice Suggestions</h4>
              <ul>
                {recommendations.practice_suggestions.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          {skillChartData.length > 0 && (
            <div className="ai-chart-block">
              <div className="chart-heading">
                <BarChart3 size={18} aria-hidden="true" />
                <h4>Skill Accuracy Overview (Real Sessions)</h4>
              </div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={skillChartData} layout="vertical" margin={{ left: 16, right: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2ebe5" />
                    <XAxis type="number" domain={[0, 100]} unit="%" />
                    <YAxis type="category" dataKey="name" width={145} tick={{ fontSize: 12 }} />
                    <Tooltip
                      formatter={value => [`${value ?? 0}%`, 'Average Accuracy']}
                    />
                    <Bar dataKey="accuracy" radius={[0, 8, 8, 0]}>
                      {skillChartData.map((entry, idx) => (
                        <Cell
                          key={idx}
                          fill={
                            entry.status === 'STRONG'
                              ? '#245d48'
                              : entry.status === 'DEVELOPING'
                                ? '#ca8a04'
                                : '#b45309'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <p className="ai-disclaimer">{recommendations.disclaimer}</p>
        </section>
      )}

      <section className="catalog-section">
        <div className="section-heading">
          <div>
            <h2>Explore All 6 Cognitive Games</h2>
            <p>Each game features 30 progressive levels across five difficulty tiers.</p>
          </div>
        </div>

        <div className="game-grid">
          {games.map(game => {
            const isSupported = (SUPPORTED_GAME_CODES as readonly string[]).includes(game.code)
            const hasActiveLevels = game.active_levels == null ? true : game.active_levels > 0
            const playable = isSupported && hasActiveLevels
            const progress = gameRowMap.get(game.code)
            const done = progress?.completedLevels ?? 0
            const total = progress?.totalLevels ?? 30
            const pct = total > 0 ? Math.round((done / total) * 100) : 0

            return (
              <article className="panel game-card" key={game.id}>
                <div
                  className="game-art"
                  style={{ background: GAME_ACCENTS[game.code] || '#e9f1e8' }}
                >
                  <span aria-hidden="true">{GAME_ARTWORK[game.code] || '🎮'}</span>
                  <span className="dim-badge">{game.dimension}</span>
                </div>
                <small>{game.dimension} · {formatSkill(game.cognitive_skill)}</small>
                <h3>{game.title}</h3>
                <p>{game.description}</p>

                <div className="game-progress-meta">
                  <div className="progress-bar-track" aria-hidden="true">
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="progress-bar-labels">
                    <span>Level {progress?.currentLevel ?? 1}/30</span>
                    <span>⭐ {progress?.totalStars ?? 0} · ⚡ {progress?.totalXp ?? 0}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy || !playable}
                  onClick={() => onOpenGame(game)}
                >
                  {playable ? 'Explore 30 levels →' : 'Levels pending activation'}
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <section className="achievement-section">
        <div className="section-heading">
          <div>
            <h2>Achievements</h2>
            <p>Unlock milestones as you complete levels and sharpen your memory.</p>
          </div>
          <span className="achievement-count">
            {earnedCount}/{achievements.length} earned
          </span>
        </div>

        {achievements.length === 0 ? (
          <div className="panel empty-state">
            No achievements loaded yet. Play a level to begin unlocking rewards!
          </div>
        ) : (
          <div className="achievement-grid">
            {achievements.map(item => {
              const earned = isAchievementEarned(item.earned)
              const iconEmoji = ACHIEVEMENT_ICONS[item.icon] || '🏅'
              return (
                <article
                  className={`achievement-card ${earned ? 'earned' : ''}`}
                  key={item.code}
                >
                  <span className="achievement-icon" aria-hidden="true">{iconEmoji}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                    <small>⚡ {item.xp_reward} XP</small>
                  </div>
                  <span className="achievement-status">
                    {earned ? '✓ Earned' : 'Locked'}
                  </span>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="history-section">
        <div className="section-heading">
          <div>
            <h2>Recent Activity</h2>
            <p>Your latest completed and attempted sessions from the database.</p>
          </div>
        </div>

        {history.length === 0 ? (
          <div className="panel empty-state">
            <Clock size={24} aria-hidden="true" />
            <p>No sessions recorded yet. Start any Level 1 challenge to see your history here.</p>
          </div>
        ) : (
          <div className="panel table-wrap">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Game</th>
                  <th>Level</th>
                  <th>Difficulty</th>
                  <th>Status</th>
                  <th>Score</th>
                  <th>Accuracy</th>
                  <th>Time</th>
                  <th>Attempts</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 10).map(item => (
                  <tr key={item.session_uuid}>
                    <td>
                      <span className="history-game-cell">
                        <span aria-hidden="true">{GAME_ARTWORK[item.code] || '🎮'}</span>
                        {item.title}
                      </span>
                    </td>
                    <td>{item.level_number ? `Level ${item.level_number}` : 'Free play'}</td>
                    <td><span className="pill">{item.difficulty}</span></td>
                    <td>
                      <span className={`status-pill status-${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>{item.score ?? '—'}</td>
                    <td>{item.accuracy != null ? `${item.accuracy}%` : '—'}</td>
                    <td>{formatDuration(item.duration_seconds)}</td>
                    <td>{item.attempts ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
