package com.cognitivecare.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AiRecommendationService {

    private static final Logger log = LoggerFactory.getLogger(AiRecommendationService.class);

    private final ProgressionService progression;
    private final GameSessionService sessions;
    private final AiIntegrationService aiClient;

    public AiRecommendationService(
            ProgressionService progression,
            GameSessionService sessions,
            AiIntegrationService aiClient) {
        this.progression = progression;
        this.sessions = sessions;
        this.aiClient = aiClient;
    }

    @Transactional(readOnly = true)
    @SuppressWarnings("unchecked")
    public Map<String, Object> recommendForUser(long userId) {
        Map<String, Object> summary = progression.getSummary(userId);
        List<Map<String, Object>> gameRows =
            (List<Map<String, Object>>) summary.getOrDefault("games", List.of());
        List<Map<String, Object>> historyRows = sessions.history(userId);

        List<Map<String, Object>> gamesPayload = new ArrayList<>();
        for (Map<String, Object> g : gameRows) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("code", g.get("gameCode"));
            entry.put("title", g.get("gameTitle"));
            entry.put("dimension", g.get("dimension"));
            entry.put("cognitive_skill", g.get("cognitiveSkill"));
            entry.put("current_level", ((Number) g.get("currentLevel")).intValue());
            entry.put("completed_levels", ((Number) g.get("completedLevels")).intValue());
            entry.put("total_levels", ((Number) g.get("totalLevels")).intValue());
            gamesPayload.add(entry);
        }

        List<Map<String, Object>> sessionsPayload = new ArrayList<>();
        for (Map<String, Object> s : historyRows) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("game_code", s.get("code"));
            entry.put("cognitive_skill", s.get("cognitive_skill"));
            entry.put("difficulty", s.get("difficulty"));
            entry.put("status", s.get("status"));
            entry.put("score", s.get("score") instanceof Number n ? n.intValue() : null);
            entry.put("accuracy", s.get("accuracy") instanceof Number n ? n.doubleValue() : null);
            entry.put("duration_seconds",
                s.get("duration_seconds") instanceof Number n ? n.intValue() : null);
            entry.put("attempts", s.get("attempts") instanceof Number n ? n.intValue() : null);
            entry.put("level_number",
                s.get("level_number") instanceof Number n ? n.intValue() : null);
            entry.put("started_at", toIso(s.get("started_at")));
            entry.put("completed_at", toIso(s.get("completed_at")));
            sessionsPayload.add(entry);
        }

        Map<String, Object> requestPayload = new LinkedHashMap<>();
        requestPayload.put("games", gamesPayload);
        requestPayload.put("sessions", sessionsPayload);

        try {
            Map<String, Object> response = aiClient.getRecommendations(requestPayload);
            if (response != null) {
                Map<String, Object> enriched = new LinkedHashMap<>(response);
                enriched.put("ai_service_available", true);
                return enriched;
            }
        } catch (RestClientException ex) {
            log.warn("AI recommendation service unavailable; using local data-driven fallback: {}",
                ex.getMessage());
        }

        return buildLocalFallback(gamesPayload, sessionsPayload);
    }

    private String toIso(Object ts) {
        if (ts == null) return null;
        if (ts instanceof Timestamp t) return t.toInstant().toString();
        if (ts instanceof Instant i) return i.toString();
        return ts.toString();
    }

    private Map<String, Object> buildLocalFallback(
            List<Map<String, Object>> games,
            List<Map<String, Object>> sessions) {
        List<Map<String, Object>> completed = sessions.stream()
            .filter(s -> "COMPLETED".equals(s.get("status")) && s.get("accuracy") instanceof Number)
            .toList();

        Set<String> playedCodes = completed.stream()
            .map(s -> String.valueOf(s.get("game_code")))
            .collect(Collectors.toSet());

        Map<String, List<Double>> accByGame = completed.stream()
            .collect(Collectors.groupingBy(
                s -> String.valueOf(s.get("game_code")),
                Collectors.mapping(s -> ((Number) s.get("accuracy")).doubleValue(), Collectors.toList())
            ));

        List<Map<String, Object>> recs = new ArrayList<>();
        for (Map<String, Object> g : games) {
            String code = String.valueOf(g.get("code"));
            int currentLevel = ((Number) g.get("current_level")).intValue();
            int totalLevels = Math.max(1, ((Number) g.get("total_levels")).intValue());
            int recLevel = Math.min(currentLevel, totalLevels);
            boolean played = playedCodes.contains(code);

            double priority;
            String reason;
            if (!played) {
                priority = 88.0;
                reason = completed.isEmpty()
                    ? "Recommended beginner activity to establish your baseline."
                    : "Explore this unplayed game to train another cognitive skill.";
            } else {
                List<Double> accs = accByGame.getOrDefault(code, List.of());
                double avg = accs.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
                priority = 70.0 + Math.max(0.0, (85.0 - avg) * 0.5);
                reason = String.format(
                    "Continue at Level %d (recorded average accuracy: %.1f%%).",
                    recLevel, avg
                );
            }

            Map<String, Object> rec = new LinkedHashMap<>();
            rec.put("game_code", code);
            rec.put("game_title", g.get("title"));
            rec.put("cognitive_skill", g.get("cognitive_skill"));
            rec.put("dimension", g.get("dimension"));
            rec.put("recommended_level", recLevel);
            rec.put("recommended_difficulty", difficultyForLevel(recLevel));
            rec.put("priority_score", Math.round(priority * 10.0) / 10.0);
            rec.put("reason", reason);
            recs.add(rec);
        }

        recs.sort(Comparator.comparingDouble(
            r -> -((Number) r.get("priority_score")).doubleValue()
        ));

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("source", "BACKEND_RULE_FALLBACK");
        out.put("ai_service_available", false);
        out.put("has_sufficient_data", completed.size() >= 3);
        out.put("completed_sessions_analyzed", completed.size());
        out.put("overall_trend", completed.isEmpty() ? "NO_DATA" : "STEADY");
        out.put("recommended_difficulty",
            completed.isEmpty() ? "BEGINNER" : String.valueOf(recs.getFirst().get("recommended_difficulty")));
        out.put("recommended_next_activity", recs.isEmpty() ? null : recs.getFirst());
        out.put("recommendations", recs);
        out.put("skill_insights", List.of());
        out.put("practice_suggestions", completed.isEmpty()
            ? List.of("Start with Level 1 to record your first real performance baseline.")
            : List.of("AI service is temporarily offline; showing recommendations computed directly from your saved scores."));
        out.put("disclaimer",
            "Recommendations are based solely on your recorded gameplay statistics for cognitive exercise and recreation.");
        return out;
    }

    private String difficultyForLevel(int level) {
        if (level <= 6) return "BEGINNER";
        if (level <= 12) return "EASY";
        if (level <= 18) return "MEDIUM";
        if (level <= 24) return "HARD";
        return "EXPERT";
    }
}
