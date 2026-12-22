import { useCallback, useEffect, useState } from 'react'
import { LogOut, RefreshCw } from 'lucide-react'
import { AuthView } from './components/AuthView'
import { DashboardView } from './components/DashboardView'
import { LevelSelectView } from './components/LevelSelectView'
import { BazaarChallenge3D } from './components/games/BazaarChallenge3D'
import { GameShell } from './components/games/GameShell'
import { MasalaMatchGame } from './components/games/MasalaMatchGame'
import { SequenceMemoryGame } from './components/games/SequenceMemoryGame'
import { TablaRhythmGame } from './components/games/TablaRhythmGame'
import { VillageExplorer3D } from './components/games/VillageExplorer3D'
import { getApiErrorMessage } from './lib/api-client'
import {
  abandonGameSession,
  completeGameSession,
  fetchAchievements,
  fetchGameCatalog,
  fetchGameLevels,
  fetchGameProgress,
  fetchProgressionSummary,
  fetchRecommendations,
  fetchSessionHistory,
  fetchStatistics,
  logoutUser,
  startGameLevel,
} from './services/cognitive-api'
import { useAuthStore } from './store/auth-store'
import type {
  Achievement,
  GameCatalogItem,
  GameProgress,
  GameSessionChallenge,
  GameSessionResult,
  GameStatistics,
  LevelResponse,
  ProgressionSummary,
  RecommendationResponse,
  SessionHistoryItem,
} from './types/cognitive'
import './App.css'

export function App() {
  const accessToken = useAuthStore(s => s.accessToken)
  const refreshToken = useAuthStore(s => s.refreshToken)
  const user = useAuthStore(s => s.user)
  const clearSession = useAuthStore(s => s.clearSession)

  const [games, setGames] = useState<GameCatalogItem[]>([])
  const [stats, setStats] = useState<GameStatistics | null>(null)
  const [summary, setSummary] = useState<ProgressionSummary | null>(null)
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [history, setHistory] = useState<SessionHistoryItem[]>([])
  const [recommendations, setRecommendations] = useState<RecommendationResponse | null>(null)

  const [selectedGame, setSelectedGame] = useState<GameCatalogItem | null>(null)
  const [levelData, setLevelData] = useState<LevelResponse | null>(null)
  const [progress, setProgress] = useState<GameProgress | null>(null)

  const [session, setSession] = useState<GameSessionChallenge | null>(null)
  const [activeLevel, setActiveLevel] = useState<number>(1)
  const [result, setResult] = useState<GameSessionResult | null>(null)

  const [loadingDashboard, setLoadingDashboard] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoadingDashboard(true)
    setError('')
    try {
      const [
        catalogData,
        statsData,
        summaryData,
        achievementData,
        historyData,
        recData,
      ] = await Promise.all([
        fetchGameCatalog(),
        fetchStatistics(),
        fetchProgressionSummary(),
        fetchAchievements(),
        fetchSessionHistory(),
        fetchRecommendations(),
      ])

      setGames(catalogData)
      setStats(statsData)
      setSummary(summaryData)
      setAchievements(achievementData)
      setHistory(historyData)
      setRecommendations(recData)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load your dashboard. Please retry.'))
    } finally {
      setLoadingDashboard(false)
    }
  }, [])

  useEffect(() => {
    if (!accessToken) return
    let active = true

    Promise.all([
      fetchGameCatalog(),
      fetchStatistics(),
      fetchProgressionSummary(),
      fetchAchievements(),
      fetchSessionHistory(),
      fetchRecommendations(),
    ])
      .then(([catalogData, statsData, summaryData, achievementData, historyData, recData]) => {
        if (!active) return
        setGames(catalogData)
        setStats(statsData)
        setSummary(summaryData)
        setAchievements(achievementData)
        setHistory(historyData)
        setRecommendations(recData)
        setError('')
      })
      .catch(err => {
        if (!active) return
        setError(getApiErrorMessage(err, 'Unable to load your dashboard. Please retry.'))
      })
      .finally(() => {
        if (active) setLoadingDashboard(false)
      })

    return () => {
      active = false
    }
  }, [accessToken])

  async function loadGameDetails(gameCode: string) {
    // Load sequentially to remain gentle on database connections as well.
    const levels = await fetchGameLevels(gameCode)
    const prog = await fetchGameProgress(gameCode)
    setLevelData(levels)
    setProgress(prog)
  }

  async function handleOpenGame(game: GameCatalogItem) {
    setBusy(true)
    setError('')
    setSelectedGame(game)
    setLevelData(null)
    setProgress(null)

    try {
      await loadGameDetails(game.code)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load levels. Please try again.'))
      setSelectedGame(null)
    } finally {
      setBusy(false)
    }
  }

  async function handleStartLevel(levelNumber: number, gameOverride?: GameCatalogItem) {
    const targetGame = gameOverride ?? selectedGame
    if (!targetGame || busy) return

    setBusy(true)
    setError('')
    try {
      const nextSession = await startGameLevel(targetGame.code, levelNumber)
      setSelectedGame(targetGame)
      setActiveLevel(levelNumber)
      setSession(nextSession)
      setResult(null)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to start this level.'))
    } finally {
      setBusy(false)
    }
  }

  async function handleStartRecommended(gameCode: string, levelNumber: number) {
    const targetGame = games.find(g => g.code === gameCode)
    if (!targetGame) return
    await handleStartLevel(levelNumber, targetGame)
  }

  async function handleSubmitAnswer(answer: number[], attempts?: number) {
    if (!session || busy) return

    setBusy(true)
    setError('')
    try {
      const res = await completeGameSession(session.sessionId, answer, attempts)
      setResult(res)

      if (selectedGame) {
        await loadGameDetails(selectedGame.code)
      }
      await loadDashboard()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to submit your answer or refresh progress.'))
    } finally {
      setBusy(false)
    }
  }

  async function handleLeaveGame() {
    if (!session || busy) return

    setBusy(true)
    setError('')
    try {
      if (!result) {
        await abandonGameSession(session.sessionId)
      }
      setSession(null)
      setResult(null)
      if (selectedGame) {
        await loadGameDetails(selectedGame.code)
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to close session.'))
    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    setBusy(true)
    try {
      if (session && !result) {
        await abandonGameSession(session.sessionId)
      }
      if (refreshToken) {
        await logoutUser(refreshToken)
      }
    } catch {
      // Clear local credentials even if the server cannot be reached.
    } finally {
      clearSession()
      setGames([])
      setStats(null)
      setSummary(null)
      setAchievements([])
      setHistory([])
      setRecommendations(null)
      setSelectedGame(null)
      setLevelData(null)
      setProgress(null)
      setSession(null)
      setResult(null)
      setError('')
      setBusy(false)
    }
  }

  function renderActiveGame() {
    if (!session) return null
    switch (session.gameCode) {
      case 'masala-match':
        return (
          <MasalaMatchGame
            key={session.sessionId}
            session={session}
            busy={busy}
            onSubmit={handleSubmitAnswer}
          />
        )
      case 'tabla-rhythm':
        return (
          <TablaRhythmGame
            key={session.sessionId}
            session={session}
            busy={busy}
            onSubmit={handleSubmitAnswer}
          />
        )
      case 'village-explorer':
        return (
          <VillageExplorer3D
            key={session.sessionId}
            session={session}
            busy={busy}
            onSubmit={ans => void handleSubmitAnswer(ans)}
          />
        )
      case 'bazaar-challenge':
        return (
          <BazaarChallenge3D
            key={session.sessionId}
            session={session}
            busy={busy}
            onSubmit={ans => void handleSubmitAnswer(ans)}
          />
        )
      case 'rangoli-memory':
      case 'festival-sequence':
      default:
        return (
          <SequenceMemoryGame
            key={session.sessionId}
            session={session}
            busy={busy}
            onSubmit={ans => void handleSubmitAnswer(ans)}
          />
        )
    }
  }

  if (!accessToken || !user) {
    return <AuthView />
  }

  return (
    <main className="dashboard">
      <header className="app-header">
        <button
          type="button"
          className="brand-btn"
          onClick={() => {
            if (!session) {
              setSelectedGame(null)
              setError('')
            }
          }}
        >
          <span className="brand-icon" aria-hidden="true">🧠</span>
          <strong>Cognitive Care</strong>
        </button>

        <div className="header-actions">
          {!session && (
            <button
              type="button"
              className="secondary header-btn"
              disabled={loadingDashboard || busy}
              onClick={() => void loadDashboard()}
              aria-label="Refresh dashboard data"
            >
              <span className="btn-inline">
                <RefreshCw size={15} className={loadingDashboard ? 'spin' : ''} />
                Refresh
              </span>
            </button>
          )}
          <button
            type="button"
            className="secondary header-btn"
            disabled={busy}
            onClick={() => void handleLogout()}
          >
            <span className="btn-inline">
              <LogOut size={15} /> Sign out
            </span>
          </button>
        </div>
      </header>

      {error && !session && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}

      {session && selectedGame ? (
        <GameShell
          game={selectedGame}
          levelNumber={activeLevel}
          session={session}
          result={result}
          progress={progress}
          busy={busy}
          error={error}
          onLeave={() => void handleLeaveGame()}
          onNextLevel={() => void handleStartLevel(activeLevel + 1)}
          onReplay={() => void handleStartLevel(activeLevel)}
        >
          {renderActiveGame()}
        </GameShell>
      ) : selectedGame ? (
        <LevelSelectView
          game={selectedGame}
          levelData={levelData}
          progress={progress}
          busy={busy}
          onBack={() => {
            setSelectedGame(null)
            setLevelData(null)
            setProgress(null)
            setError('')
          }}
          onStartLevel={lvl => void handleStartLevel(lvl)}
        />
      ) : loadingDashboard && games.length === 0 ? (
        <div className="panel loading-panel">Loading your cognitive dashboard...</div>
      ) : (
        <DashboardView
          user={user}
          games={games}
          stats={stats}
          summary={summary}
          achievements={achievements}
          history={history}
          recommendations={recommendations}
          busy={busy}
          onOpenGame={g => void handleOpenGame(g)}
          onStartRecommended={(code, lvl) => void handleStartRecommended(code, lvl)}
        />
      )}

      <footer className="app-footer">
        Cognitive Care · For cognitive exercise and recreation only. Not a medical assessment.
      </footer>
    </main>
  )
}

export default App
