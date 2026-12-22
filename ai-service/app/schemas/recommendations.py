from typing import List, Optional
from pydantic import BaseModel, Field


class GameCatalogEntry(BaseModel):
    code: str
    title: str
    dimension: str
    cognitive_skill: str
    current_level: int = Field(ge=1, le=30, default=1)
    completed_levels: int = Field(ge=0, le=30, default=0)
    total_levels: int = Field(ge=0, le=30, default=30)


class SessionMetric(BaseModel):
    game_code: str
    cognitive_skill: str
    difficulty: str
    status: str
    score: Optional[int] = None
    accuracy: Optional[float] = None
    duration_seconds: Optional[int] = None
    attempts: Optional[int] = None
    level_number: Optional[int] = None
    started_at: Optional[str] = None
    completed_at: Optional[str] = None


class RecommendationRequest(BaseModel):
    games: List[GameCatalogEntry]
    sessions: List[SessionMetric] = Field(default_factory=list)


class GameRecommendation(BaseModel):
    game_code: str
    game_title: str
    cognitive_skill: str
    dimension: str
    recommended_level: int
    recommended_difficulty: str
    priority_score: float
    reason: str


class SkillInsight(BaseModel):
    cognitive_skill: str
    sessions_completed: int
    average_accuracy: Optional[float] = None
    average_duration_seconds: Optional[float] = None
    average_attempts: Optional[float] = None
    trend: str
    status: str
    insight: str


class RecommendationResponse(BaseModel):
    source: str
    has_sufficient_data: bool
    completed_sessions_analyzed: int
    overall_trend: str
    recommended_difficulty: str
    recommended_next_activity: Optional[GameRecommendation] = None
    recommendations: List[GameRecommendation]
    skill_insights: List[SkillInsight]
    practice_suggestions: List[str]
    disclaimer: str
