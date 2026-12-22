import apiClient from '../lib/api-client'
import type {
  Achievement,
  AuthResponse,
  GameCatalogItem,
  GameProgress,
  GameSessionChallenge,
  GameSessionResult,
  GameStatistics,
  LevelResponse,
  ProgressionSummary,
  RecommendationResponse,
  SessionHistoryItem,
} from '../types/cognitive'

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/api/v1/auth/login', { email, password })
  return data
}

export async function registerUser(
  fullName: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/api/v1/auth/register', {
    fullName,
    email,
    password,
  })
  return data
}

export async function logoutUser(refreshToken: string): Promise<void> {
  await apiClient.post('/api/v1/auth/logout', { refreshToken })
}

export async function fetchGameCatalog(): Promise<GameCatalogItem[]> {
  const { data } = await apiClient.get<GameCatalogItem[]>('/api/v1/games')
  return data
}

export async function fetchStatistics(): Promise<GameStatistics> {
  const { data } = await apiClient.get<GameStatistics>('/api/v1/game-sessions/statistics')
  return data
}

export async function fetchSessionHistory(): Promise<SessionHistoryItem[]> {
  const { data } = await apiClient.get<SessionHistoryItem[]>('/api/v1/game-sessions/history')
  return data
}

export async function fetchProgressionSummary(): Promise<ProgressionSummary> {
  const { data } = await apiClient.get<ProgressionSummary>('/api/v1/progression/summary')
  return data
}

export async function fetchAchievements(): Promise<Achievement[]> {
  const { data } = await apiClient.get<Achievement[]>('/api/v1/progression/achievements')
  return data
}

export async function fetchGameLevels(gameCode: string): Promise<LevelResponse> {
  const { data } = await apiClient.get<LevelResponse>(`/api/v1/progression/${gameCode}/levels`)
  return data
}

export async function fetchGameProgress(gameCode: string): Promise<GameProgress> {
  const { data } = await apiClient.get<GameProgress>(`/api/v1/progression/${gameCode}/progress`)
  return data
}

export async function startGameLevel(
  gameCode: string,
  levelNumber: number
): Promise<GameSessionChallenge> {
  const { data } = await apiClient.post<GameSessionChallenge>(
    `/api/v1/game-sessions/levels/${gameCode}/${levelNumber}`,
    {}
  )
  return data
}

export async function completeGameSession(
  sessionId: string,
  answer: number[],
  attempts?: number
): Promise<GameSessionResult> {
  const { data } = await apiClient.post<GameSessionResult>(
    `/api/v1/game-sessions/${sessionId}/complete`,
    attempts ? { answer, attempts } : { answer }
  )
  return data
}

export async function abandonGameSession(sessionId: string): Promise<void> {
  await apiClient.post(`/api/v1/game-sessions/${sessionId}/abandon`, {})
}

export async function fetchRecommendations(): Promise<RecommendationResponse> {
  const { data } = await apiClient.get<RecommendationResponse>('/api/v1/ai/recommendations')
  return data
}
