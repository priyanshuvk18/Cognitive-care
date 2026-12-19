import { useEffect, useState } from 'react'
import apiClient from './lib/api-client'
import './App.css'

type Game = {
  id: number
  code: string
  title: string
  description: string
  dimension: string
  cognitive_skill: string
}

type Session = {
  sessionId: string
  gameCode: string
  difficulty: string
  challenge: number[]
  previewSeconds: number
}

type Result = {
  score: number
  accuracy: number
  durationSeconds: number
}

type Statistics = {
  completed_games: number
  total_score: number
  average_accuracy: number
}

const festival = ['🪔','🌸','🪷','🥭','🦚','🔔','🌻','🏵️','🪁']
const rangoli = ['🔴','🟠','🟡','🟢','🔵','🟣','🟤','⚪','⚫']
const supported = ['rangoli-memory', 'festival-sequence']

function App() {
  const [token, setToken] = useState('')
  const [refreshToken, setRefreshToken] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [register, setRegister] = useState(false)
  const [games, setGames] = useState<Game[]>([])
  const [difficulty, setDifficulty] = useState('EASY')
  const [session, setSession] = useState<Session | null>(null)
  const [answer, setAnswer] = useState<number[]>([])
  const [preview, setPreview] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [stats, setStats] = useState<Statistics | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const headers = { Authorization: `Bearer ${token}` }
  const symbols = session?.gameCode === 'rangoli-memory'
    ? rangoli : festival

  useEffect(() => {
    if (!token) return

    const config = {
      headers: { Authorization: `Bearer ${token}` }
    }

    Promise.all([
      apiClient.get('/api/v1/games', config),
      apiClient.get('/api/v1/game-sessions/statistics', config)
    ]).then(([catalog, statistics]) => {
      setGames(catalog.data)
      setStats(statistics.data)
    }).catch(() => setError('Unable to load dashboard.'))
  }, [token])

  useEffect(() => {
    if (!session || !preview) return

    const timer = window.setTimeout(
      () => setPreview(false),
      session.previewSeconds * 1000
    )

    return () => window.clearTimeout(timer)
  }, [session, preview])

  async function authenticate() {
    setBusy(true)
    setError('')

    try {
      if (register) {
        await apiClient.post('/api/v1/auth/register', {
          fullName: name, email, password
        })
      }

      const response = await apiClient.post('/api/v1/auth/login', {
        email, password
      })

      setToken(response.data.accessToken)
      setRefreshToken(response.data.refreshToken)
      setName(response.data.user.fullName)
      setPassword('')
    } catch {
      setError('Authentication failed. Check your details.')
    } finally {
      setBusy(false)
    }
  }

  async function startGame(gameCode: string) {
    setBusy(true)
    setError('')

    try {
      const response = await apiClient.post(
        '/api/v1/game-sessions',
        { gameCode, difficulty },
        { headers }
      )

      setSession(response.data)
      setAnswer([])
      setResult(null)
      setPreview(true)
    } catch {
      setError('Unable to start game.')
    } finally {
      setBusy(false)
    }
  }

  async function submitAnswer() {
    if (!session || busy) return

    setBusy(true)
    setError('')

    try {
      const response = await apiClient.post(
        `/api/v1/game-sessions/${session.sessionId}/complete`,
        { answer },
        { headers }
      )

      setResult(response.data)

      try {
        const statistics = await apiClient.get(
          '/api/v1/game-sessions/statistics',
          { headers }
        )
        setStats(statistics.data)
      } catch {
        setError('Result saved. Dashboard refresh failed.')
      }
    } catch {
      setError('Unable to submit your answer.')
    } finally {
      setBusy(false)
    }
  }

  async function leaveGame() {
    if (!session || busy) return

    setBusy(true)
    setError('')

    try {
      if (!result) {
        await apiClient.post(
          `/api/v1/game-sessions/${session.sessionId}/abandon`,
          {},
          { headers }
        )
      }

      setSession(null)
      setResult(null)
      setAnswer([])
      setPreview(false)
    } catch {
      setError('Unable to close session.')
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    setBusy(true)

    try {
      if (session && !result) {
        await apiClient.post(
          `/api/v1/game-sessions/${session.sessionId}/abandon`,
          {},
          { headers }
        )
      }

      await apiClient.post('/api/v1/auth/logout', { refreshToken })
    } catch {
      // Local credentials are cleared even if the server is unavailable.
    } finally {
      setToken('')
      setRefreshToken('')
      setSession(null)
      setResult(null)
      setStats(null)
      setGames([])
      setAnswer([])
      setPreview(false)
      setError('')
      setBusy(false)
    }
  }

  if (!token) {
    return (
      <main className="login-page">
        <form className="panel login-panel"
          onSubmit={e => { e.preventDefault(); void authenticate() }}>
          <span className="eyebrow">COGNITIVE WELLNESS</span>
          <h1>Cognitive Care</h1>
          <p>Play. Remember. Grow.</p>

          {register && (
            <label>Full name
              <input required value={name}
                onChange={e => setName(e.target.value)} />
            </label>
          )}

          <label>Email
            <input required type="email" value={email}
              onChange={e => setEmail(e.target.value)} />
          </label>

          <label>Password
            <input required type="password" minLength={8}
              value={password}
              onChange={e => setPassword(e.target.value)} />
          </label>

          {error && <p role="alert">{error}</p>}

          <button disabled={busy}>
            {busy ? 'Please wait...' : register ? 'Create account' : 'Sign in'}
          </button>

          <button type="button" className="secondary" disabled={busy}
            onClick={() => { setRegister(!register); setError('') }}>
            {register ? 'Already registered? Sign in' : 'Create an account'}
          </button>
        </form>
      </main>
    )
  }

  return (
    <main className="dashboard">
      <header>
        <strong>Cognitive Care</strong>
        <button className="secondary" disabled={busy}
          onClick={logout}>Sign out</button>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      {session ? (
        <section className="panel game-panel">
          <button className="secondary" disabled={busy}
            onClick={leaveGame}>Back to games</button>

          <h1>{games.find(g => g.code === session.gameCode)?.title}</h1>
          <p>{session.difficulty} difficulty</p>

          {result ? (
            <div aria-live="polite">
              <h2>Great effort!</h2>
              <div className="metrics">
                <article><span>Score</span><strong>{result.score}</strong></article>
                <article><span>Accuracy</span><strong>{result.accuracy}%</strong></article>
                <article><span>Time</span><strong>{result.durationSeconds}s</strong></article>
              </div>
              <button disabled={busy}
                onClick={() => startGame(session.gameCode)}>Play again</button>
            </div>
          ) : preview ? (
            <>
              <h2>Remember this sequence</h2>
              <p>You have {session.previewSeconds} seconds.</p>
              <div className="sequence">
                {session.challenge.map((value, i) => (
                  <span key={i}>{symbols[value]}</span>
                ))}
              </div>
              <button className="secondary"
                onClick={() => setPreview(false)}>I am ready</button>
            </>
          ) : (
            <>
              <h2>Recreate the sequence</h2>
              <p>{answer.length} of {session.challenge.length} selected</p>

              <div className="sequence">
                {session.challenge.map((_, i) => (
                  <span key={i}>{answer[i] === undefined
                    ? '?' : symbols[answer[i]]}</span>
                ))}
              </div>

              <div className="symbol-grid">
                {symbols.map((symbol, i) => (
                  <button key={i} aria-label={`Select ${symbol}`}
                    disabled={busy || answer.length >= session.challenge.length}
                    onClick={() => setAnswer(old => [...old, i])}>
                    {symbol}
                  </button>
                ))}
              </div>

              <div className="actions">
                <button className="secondary"
                  disabled={busy || answer.length === 0}
                  onClick={() => setAnswer(old => old.slice(0, -1))}>
                  Undo
                </button>

                <button disabled={busy || answer.length !== session.challenge.length}
                  onClick={submitAnswer}>Submit answer</button>
              </div>
            </>
          )}
        </section>
      ) : (
        <>
          <section className="welcome">
            <span className="eyebrow">YOUR DAILY BRAIN EXERCISE</span>
            <h1>Welcome, {name}</h1>
            <p>Choose an activity and enjoy your cognitive wellness journey.</p>
          </section>

          <div className="metrics">
            <article><span>Games completed</span><strong>{stats?.completed_games ?? 0}</strong></article>
            <article><span>Total score</span><strong>{stats?.total_score ?? 0}</strong></article>
            <article><span>Average accuracy</span><strong>{stats?.average_accuracy ?? 0}%</strong></article>
          </div>

          <div className="section-heading">
            <h2>Explore games</h2>
            <label>Difficulty
              <select value={difficulty}
                onChange={e => setDifficulty(e.target.value)}>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </label>
          </div>

          <div className="game-grid">
            {games.map((game, i) => (
              <article className="panel game-card" key={game.id}>
                <div className={`game-art art-${i}`}>
                  {['🌸','🌶️','🪔','🥁','🏡','🧺'][i]}
                </div>
                <small>{game.dimension} · {game.cognitive_skill.replaceAll('_', ' ')}</small>
                <h2>{game.title}</h2>
                <p>{game.description}</p>
                <button disabled={busy || !supported.includes(game.code)}
                  onClick={() => startGame(game.code)}>
                  {supported.includes(game.code) ? 'Play now' : 'Coming soon'}
                </button>
              </article>
            ))}
          </div>
        </>
      )}

      <footer>For cognitive exercise and recreation. Not a medical assessment.</footer>
    </main>
  )
}

export default App