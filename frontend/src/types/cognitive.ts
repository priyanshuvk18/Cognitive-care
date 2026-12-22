export type UserRole = 'USER' | 'CAREGIVER' | 'ADMIN'

export interface UserProfile {
  id: number
  fullName: string
  email: string
  role: UserRole
  preferredLanguage: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  user: UserProfile
}

export interface GameCatalogItem {
  id: number
  code: string
  title: string
  description: string
  dimension: '2D' | '3D' | string
  cognitive_skill: string
  active_levels?: number
}

export interface GameSessionChallenge {
  sessionId: string
  gameCode: string
  difficulty: string
  challenge: number[]
  previewSeconds: number
}

export interface GameSessionResult {
  sessionId: string
  score: number
  accuracy: number
  durationSeconds: number
  attempts: number
  status: string
}

export interface GameStatistics {
  completed_games: number
  total_score: number
  average_accuracy: number
  total_play_seconds?: number
}

export interface SessionHistoryItem {
  session_uuid: string
  code: string
  title: string
  dimension?: string
  cognitive_skill?: string
  level_number: number | null
  difficulty: string
  status: 'STARTED' | 'COMPLETED' | 'ABANDONED' | string
  score: number | null
  accuracy: number | null
  duration_seconds: number | null
  attempts: number | null
  started_at: string
  completed_at: string | null
}

export interface LevelItem {
  id: number
  level_number: number
  difficulty: string
  challenge_length: number
  preview_seconds: number
  xp_reward: number
  level_status: 'LOCKED' | 'UNLOCKED' | 'COMPLETED'
  stars: number
  xp_earned: number
}

export interface LevelResponse {
  gameCode: string
  currentLevel: number
  totalXp: number
  totalStars: number
  levels: LevelItem[]
}

export interface GameProgress {
  gameCode: string
  gameTitle: string
  currentLevel: number
  totalXp: number
  totalStars: number
  completedLevels: number
}

export interface GameSummaryRow {
  gameCode: string
  gameTitle: string
  dimension: string
  cognitiveSkill: string
  currentLevel: number
  totalXp: number
  totalStars: number
  completedLevels: number
  totalLevels: number
}

export interface ProgressionSummary {
  totalXp: number
  totalStars: number
  highestLevel: number
  completedLevels: number
  totalLevels: number
  earnedAchievements: number
  totalAchievements: number
  games: GameSummaryRow[]
}

export interface Achievement {
  code: string
  title: string
  description: string
  icon: string
  xp_reward: number
  earned: boolean | number
  earned_at: string | null
}

export interface GameRecommendation {
  game_code: string
  game_title: string
  cognitive_skill: string
  dimension: string
  recommended_level: number
  recommended_difficulty: string
  priority_score: number
  reason: string
}

export interface SkillInsight {
  cognitive_skill: string
  sessions_completed: number
  average_accuracy: number | null
  average_duration_seconds: number | null
  average_attempts: number | null
  trend: string
  status: string
  insight: string
}

export interface RecommendationResponse {
  source: string
  ai_service_available?: boolean
  has_sufficient_data: boolean
  completed_sessions_analyzed: number
  overall_trend: string
  recommended_difficulty: string
  recommended_next_activity: GameRecommendation | null
  recommendations: GameRecommendation[]
  skill_insights: SkillInsight[]
  practice_suggestions: string[]
  disclaimer: string
}
