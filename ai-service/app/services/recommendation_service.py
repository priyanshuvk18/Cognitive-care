from collections import defaultdict
from datetime import datetime, timezone
from typing import Dict, List, Optional, Tuple

from app.schemas.recommendations import (
    GameCatalogEntry,
    GameRecommendation,
    RecommendationRequest,
    RecommendationResponse,
    SessionMetric,
    SkillInsight,
)

DIFFICULTY_ORDER = ["BEGINNER", "EASY", "MEDIUM", "HARD", "EXPERT"]

SKILL_LABELS = {
    "VISUAL_MEMORY": "Visual Memory",
    "RECOGNITION": "Recognition",
    "SEQUENTIAL_MEMORY": "Sequential Memory",
    "AUDITORY_MEMORY": "Auditory Memory",
    "SPATIAL_MEMORY": "Spatial Memory",
    "ATTENTION_PLANNING": "Attention & Planning",
}

DISCLAIMER = (
    "Recommendations are based solely on your recorded gameplay statistics "
    "for cognitive exercise and recreation. They are not a medical assessment."
)


def _difficulty_for_level(level: int) -> str:
    if level <= 6:
        return "BEGINNER"
    if level <= 12:
        return "EASY"
    if level <= 18:
        return "MEDIUM"
    if level <= 24:
        return "HARD"
    return "EXPERT"


def _parse_iso(ts: Optional[str]) -> Optional[datetime]:
    if not ts:
        return None
    cleaned = ts.replace("Z", "+00:00")
    try:
        dt = datetime.fromisoformat(cleaned)
        return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
    except ValueError:
        return None


def _compute_trend(accuracies: List[float]) -> Tuple[str, float]:
    """Compare recent half vs earlier half using real chronological accuracies.
    Returns (trend_label, delta_percentage_points)."""
    if len(accuracies) < 2:
        return ("INSUFFICIENT_DATA", 0.0)

    mid = len(accuracies) // 2
    earlier = accuracies[:mid]
    recent = accuracies[mid:]
    earlier_avg = sum(earlier) / len(earlier)
    recent_avg = sum(recent) / len(recent)
    delta = round(recent_avg - earlier_avg, 2)

    if delta >= 5.0:
        return ("IMPROVING", delta)
    if delta <= -5.0:
        return ("NEEDS_FOCUS", delta)
    return ("STEADY", delta)


def _recommend_difficulty(avg_accuracy: Optional[float], highest_level: int) -> str:
    if avg_accuracy is None:
        return "BEGINNER"
    base_idx = DIFFICULTY_ORDER.index(_difficulty_for_level(highest_level))
    if avg_accuracy >= 90.0:
        return DIFFICULTY_ORDER[min(len(DIFFICULTY_ORDER) - 1, base_idx + 1)]
    if avg_accuracy >= 75.0:
        return DIFFICULTY_ORDER[base_idx]
    if avg_accuracy >= 55.0:
        return DIFFICULTY_ORDER[max(0, base_idx - 1)]
    return "BEGINNER"


def generate_recommendations(payload: RecommendationRequest) -> RecommendationResponse:
    # Filter to completed sessions with real accuracy data for performance metrics.
    completed: List[SessionMetric] = [
        s for s in payload.sessions
        if s.status == "COMPLETED" and s.accuracy is not None
    ]

    # Sort chronologically oldest -> newest so trend detection is accurate.
    completed_sorted = sorted(
        completed,
        key=lambda s: _parse_iso(s.completed_at or s.started_at) or datetime.min.replace(tzinfo=timezone.utc),
    )

    games_by_code: Dict[str, GameCatalogEntry] = {g.code: g for g in payload.games}

    # Empty / beginner path — never fabricate performance!
    if not completed_sorted:
        beginner_recs: List[GameRecommendation] = []
        starter_order = [
            "rangoli-memory",
            "masala-match",
            "festival-sequence",
            "tabla-rhythm",
            "village-explorer",
            "bazaar-challenge",
        ]
        ordered_games = sorted(
            payload.games,
            key=lambda g: starter_order.index(g.code) if g.code in starter_order else 99,
        )
        for idx, g in enumerate(ordered_games):
            level = max(1, min(g.current_level, max(1, g.total_levels or 1)))
            beginner_recs.append(
                GameRecommendation(
                    game_code=g.code,
                    game_title=g.title,
                    cognitive_skill=g.cognitive_skill,
                    dimension=g.dimension,
                    recommended_level=level,
                    recommended_difficulty="BEGINNER",
                    priority_score=round(100.0 - idx * 5.0, 1),
                    reason=(
                        "Great starting activity for building your baseline profile."
                        if idx == 0
                        else f"Try {g.title} to explore {SKILL_LABELS.get(g.cognitive_skill, g.cognitive_skill.replace('_', ' ').title())}."
                    ),
                )
            )

        starter_insights = [
            SkillInsight(
                cognitive_skill=skill,
                sessions_completed=0,
                average_accuracy=None,
                average_duration_seconds=None,
                average_attempts=None,
                trend="NO_DATA",
                status="UNEXPLORED",
                insight=f"Complete a {SKILL_LABELS.get(skill, skill)} session to unlock real performance insights.",
            )
            for skill in dict.fromkeys(g.cognitive_skill for g in payload.games)
        ]

        return RecommendationResponse(
            source="AI_SERVICE",
            has_sufficient_data=False,
            completed_sessions_analyzed=0,
            overall_trend="NO_DATA",
            recommended_difficulty="BEGINNER",
            recommended_next_activity=beginner_recs[0] if beginner_recs else None,
            recommendations=beginner_recs,
            skill_insights=starter_insights,
            practice_suggestions=[
                "Start with Level 1 of Rangoli Memory to establish your visual memory baseline.",
                "Play 1 to 2 short sessions across different skills to unlock personalized insights.",
                "Take your time during preview phases—steady accuracy unlocks higher tiers faster.",
            ],
            disclaimer=DISCLAIMER,
        )

    # Group real completed sessions by game and by cognitive skill.
    by_game: Dict[str, List[SessionMetric]] = defaultdict(list)
    by_skill: Dict[str, List[SessionMetric]] = defaultdict(list)
    for s in completed_sorted:
        by_game[s.game_code].append(s)
        by_skill[s.cognitive_skill].append(s)

    all_accuracies = [float(s.accuracy) for s in completed_sorted if s.accuracy is not None]
    overall_avg = round(sum(all_accuracies) / len(all_accuracies), 2)
    overall_trend, overall_delta = _compute_trend(all_accuracies)
    highest_level = max((g.current_level for g in payload.games), default=1)
    recommended_difficulty = _recommend_difficulty(overall_avg, highest_level)

    # Skill insights strictly grounded in real stored metrics.
    skill_insights: List[SkillInsight] = []
    seen_skills = list(dict.fromkeys([g.cognitive_skill for g in payload.games] + list(by_skill.keys())))
    weakest_skill: Optional[str] = None
    weakest_acc = 101.0
    strongest_skill: Optional[str] = None
    strongest_acc = -1.0

    for skill in seen_skills:
        sessions = by_skill.get(skill, [])
        label = SKILL_LABELS.get(skill, skill.replace("_", " ").title())
        if not sessions:
            skill_insights.append(
                SkillInsight(
                    cognitive_skill=skill,
                    sessions_completed=0,
                    average_accuracy=None,
                    average_duration_seconds=None,
                    average_attempts=None,
                    trend="NO_DATA",
                    status="UNEXPLORED",
                    insight=f"No completed {label} sessions yet. Try one to broaden your training.",
                )
            )
            continue

        accs = [float(s.accuracy) for s in sessions if s.accuracy is not None]
        durs = [float(s.duration_seconds) for s in sessions if s.duration_seconds is not None]
        atts = [float(s.attempts) for s in sessions if s.attempts is not None]
        avg_acc = round(sum(accs) / len(accs), 2)
        avg_dur = round(sum(durs) / len(durs), 2) if durs else None
        avg_att = round(sum(atts) / len(atts), 2) if atts else None
        trend, delta = _compute_trend(accs)

        if avg_acc < weakest_acc:
            weakest_acc = avg_acc
            weakest_skill = label
        if avg_acc > strongest_acc:
            strongest_acc = avg_acc
            strongest_skill = label

        if avg_acc >= 85.0:
            status = "STRONG"
            insight = (
                f"Strong performance in {label} ({avg_acc}% average accuracy across {len(sessions)} session"
                f"{'s' if len(sessions) != 1 else ''})."
            )
        elif avg_acc >= 65.0:
            status = "DEVELOPING"
            insight = (
                f"Steady progress in {label} ({avg_acc}% average accuracy). "
                "Consistent practice will push this skill into the strong tier."
            )
        else:
            status = "FOCUS_AREA"
            insight = (
                f"{label} is a good focus area ({avg_acc}% average accuracy). "
                "Practice at your current level with fewer distractions."
            )

        if trend == "IMPROVING":
            insight += f" Trending up (+{delta:.1f}%)."
        elif trend == "NEEDS_FOCUS":
            insight += f" Recent sessions dipped ({delta:.1f}%)."

        skill_insights.append(
            SkillInsight(
                cognitive_skill=skill,
                sessions_completed=len(sessions),
                average_accuracy=avg_acc,
                average_duration_seconds=avg_dur,
                average_attempts=avg_att,
                trend=trend,
                status=status,
                insight=insight,
            )
        )

    # Rank game recommendations using real signals:
    # - unexplored games get variety bonus
    # - lower recent accuracy gets targeted practice bonus
    # - games played longest ago get freshness bonus
    # - completed games (30/30) get lower priority
    recent_codes = [s.game_code for s in completed_sorted[-3:]]
    recommendations: List[GameRecommendation] = []
    for g in payload.games:
        gsessions = by_game.get(g.code, [])
        skill_label = SKILL_LABELS.get(g.cognitive_skill, g.cognitive_skill.replace("_", " ").title())
        rec_level = max(1, min(g.current_level, max(1, g.total_levels or 30)))

        if g.completed_levels >= max(1, g.total_levels) and g.total_levels > 0:
            priority = 25.0
            reason = f"All {g.total_levels} levels completed! Replay higher tiers to sharpen speed."
            rec_diff = "EXPERT"
        elif not gsessions:
            priority = 88.0
            reason = f"You haven't tried {g.title} yet—explore it to train {skill_label}."
            rec_diff = "BEGINNER"
        else:
            accs = [float(s.accuracy) for s in gsessions if s.accuracy is not None]
            avg_acc = sum(accs) / len(accs)
            last_acc = accs[-1]
            # Lower accuracy -> higher priority for targeted practice; balanced with progression
            priority = 70.0 + max(0.0, (85.0 - avg_acc) * 0.5)
            # Slight cooldown if just played repeatedly
            if recent_codes and recent_codes[-1] == g.code:
                priority -= 10.0
            if len(gsessions) < 3:
                priority += 5.0
            rec_diff = _recommend_difficulty(last_acc, rec_level)
            if avg_acc < 70.0:
                reason = (
                    f"Targeted {skill_label} practice: current average accuracy is {avg_acc:.1f}%. "
                    f"Try Level {rec_level} steadily."
                )
            elif last_acc >= 90.0:
                reason = (
                    f"Great momentum ({last_acc:.1f}% last accuracy)! "
                    f"Ready for Level {rec_level} ({_difficulty_for_level(rec_level)})."
                )
            else:
                reason = (
                    f"Continue progressing in {g.title} (avg {avg_acc:.1f}% across "
                    f"{len(gsessions)} session{'s' if len(gsessions) != 1 else ''})."
                )

        recommendations.append(
            GameRecommendation(
                game_code=g.code,
                game_title=g.title,
                cognitive_skill=g.cognitive_skill,
                dimension=g.dimension,
                recommended_level=rec_level,
                recommended_difficulty=rec_diff,
                priority_score=round(priority, 1),
                reason=reason,
            )
        )

    recommendations.sort(key=lambda r: r.priority_score, reverse=True)

    suggestions: List[str] = []
    if weakest_skill and weakest_acc < 80.0:
        suggestions.append(
            f"Prioritize {weakest_skill} next (currently {weakest_acc:.1f}% average accuracy)."
        )
    unexplored_games = [g.title for g in payload.games if g.code not in by_game]
    if unexplored_games:
        suggestions.append(
            f"Try {', '.join(unexplored_games[:2])} for balanced cognitive training across all six skills."
        )
    if strongest_skill and strongest_acc >= 85.0:
        suggestions.append(
            f"Keep up your strength in {strongest_skill} ({strongest_acc:.1f}% avg) by advancing to the next unlocked level."
        )
    if overall_trend == "IMPROVING":
        suggestions.append(
            f"Your overall accuracy trend is improving (+{overall_delta:.1f}%). Consider tackling {recommended_difficulty} levels."
        )
    elif overall_trend == "NEEDS_FOCUS":
        suggestions.append(
            f"Recent accuracy dipped ({overall_delta:.1f}%). Take short breaks and focus on accuracy over speed."
        )
    if not suggestions:
        suggestions.append(
            f"Stay consistent with {recommended_difficulty} challenges to build lasting cognitive habits."
        )

    # Ensure strictly truthful data flag
    return RecommendationResponse(
        source="AI_SERVICE",
        has_sufficient_data=len(completed_sorted) >= 3,
        completed_sessions_analyzed=len(completed_sorted),
        overall_trend=overall_trend,
        recommended_difficulty=recommended_difficulty,
        recommended_next_activity=recommendations[0] if recommendations else None,
        recommendations=recommendations,
        skill_insights=skill_insights,
        practice_suggestions=suggestions,
        disclaimer=DISCLAIMER,
    )
