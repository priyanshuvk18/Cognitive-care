from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


SAMPLE_GAMES = [
    {
        "code": "rangoli-memory",
        "title": "Rangoli Memory",
        "dimension": "2D",
        "cognitive_skill": "VISUAL_MEMORY",
        "current_level": 2,
        "completed_levels": 1,
        "total_levels": 30,
    },
    {
        "code": "masala-match",
        "title": "Masala Match",
        "dimension": "2D",
        "cognitive_skill": "RECOGNITION",
        "current_level": 1,
        "completed_levels": 0,
        "total_levels": 30,
    },
    {
        "code": "tabla-rhythm",
        "title": "Tabla Rhythm",
        "dimension": "2D",
        "cognitive_skill": "AUDITORY_MEMORY",
        "current_level": 1,
        "completed_levels": 0,
        "total_levels": 30,
    },
]


def test_recommendations_for_new_user_returns_beginner_plan():
    response = client.post(
        "/api/v1/recommendations",
        json={"games": SAMPLE_GAMES, "sessions": []},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["has_sufficient_data"] is False
    assert data["completed_sessions_analyzed"] == 0
    assert data["overall_trend"] == "NO_DATA"
    assert data["recommended_difficulty"] == "BEGINNER"
    assert data["recommended_next_activity"]["game_code"] == "rangoli-memory"
    assert len(data["skill_insights"]) == 3
    assert all(s["average_accuracy"] is None for s in data["skill_insights"])


def test_recommendations_use_real_session_history_and_detect_trend():
    sessions = [
        {
            "game_code": "rangoli-memory",
            "cognitive_skill": "VISUAL_MEMORY",
            "difficulty": "BEGINNER",
            "status": "COMPLETED",
            "score": 200,
            "accuracy": 66.67,
            "duration_seconds": 25,
            "attempts": 1,
            "level_number": 1,
            "completed_at": "2026-12-20T10:00:00Z",
        },
        {
            "game_code": "rangoli-memory",
            "cognitive_skill": "VISUAL_MEMORY",
            "difficulty": "BEGINNER",
            "status": "COMPLETED",
            "score": 300,
            "accuracy": 100.0,
            "duration_seconds": 18,
            "attempts": 1,
            "level_number": 2,
            "completed_at": "2026-12-21T10:00:00Z",
        },
        {
            "game_code": "tabla-rhythm",
            "cognitive_skill": "AUDITORY_MEMORY",
            "difficulty": "BEGINNER",
            "status": "COMPLETED",
            "score": 100,
            "accuracy": 50.0,
            "duration_seconds": 30,
            "attempts": 2,
            "level_number": 1,
            "completed_at": "2026-12-22T10:00:00Z",
        },
        {
            "game_code": "tabla-rhythm",
            "cognitive_skill": "AUDITORY_MEMORY",
            "difficulty": "BEGINNER",
            "status": "ABANDONED",
            "score": None,
            "accuracy": None,
            "completed_at": "2026-12-22T11:00:00Z",
        },
    ]

    response = client.post(
        "/api/v1/recommendations",
        json={"games": SAMPLE_GAMES, "sessions": sessions},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["has_sufficient_data"] is True
    assert data["completed_sessions_analyzed"] == 3
    visual = next(s for s in data["skill_insights"] if s["cognitive_skill"] == "VISUAL_MEMORY")
    assert visual["trend"] == "IMPROVING"
    assert visual["sessions_completed"] == 2
    auditory = next(s for s in data["skill_insights"] if s["cognitive_skill"] == "AUDITORY_MEMORY")
    assert auditory["status"] == "FOCUS_AREA"
    assert auditory["average_accuracy"] == 50.0
    # Unexplored masala-match should be recommended with high priority
    assert data["recommended_next_activity"]["game_code"] == "masala-match"
