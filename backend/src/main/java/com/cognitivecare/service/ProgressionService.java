package com.cognitivecare.service;

import com.cognitivecare.exception.AuthException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ProgressionService {

    private final JdbcTemplate db;

    public ProgressionService(JdbcTemplate db) {
        this.db = db;
    }

    private AuthException fail(HttpStatus status, String message) {
        return new AuthException(status, message);
    }

    private long getGameId(String gameCode) {
        return db.query("""
            SELECT id FROM games
            WHERE code = ? AND enabled = TRUE
            """,
            (rs, n) -> rs.getLong("id"),
            gameCode
        ).stream().findFirst().orElseThrow(
            () -> fail(HttpStatus.NOT_FOUND, "Game not found")
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getLevels(long userId, String gameCode) {
        long gameId = getGameId(gameCode);

        // Read-only LEFT JOIN avoids concurrent INSERT IGNORE deadlocks on MySQL
        // and returns valid initial progression defaults for new users.
        Map<String, Object> progress = db.queryForMap("""
            SELECT
                COALESCE(p.current_level, 1) AS current_level,
                COALESCE(p.total_xp, 0) AS total_xp,
                COALESCE(p.total_stars, 0) AS total_stars
            FROM games g
            LEFT JOIN user_game_progress p
                ON p.game_id = g.id
                AND p.user_id = ?
            WHERE g.id = ?
            """, userId, gameId);

        int currentLevel =
            ((Number) progress.get("current_level")).intValue();

        List<Map<String, Object>> levels = db.queryForList("""
            SELECT
                gl.id,
                gl.level_number,
                gl.difficulty,
                gl.challenge_length,
                gl.preview_seconds,
                gl.xp_reward,
                CASE
                    WHEN ulc.id IS NOT NULL THEN 'COMPLETED'
                    WHEN gl.level_number <= ? THEN 'UNLOCKED'
                    ELSE 'LOCKED'
                END AS level_status,
                COALESCE(ulc.stars, 0) AS stars,
                COALESCE(ulc.xp_earned, 0) AS xp_earned
            FROM game_levels gl
            LEFT JOIN user_level_completions ulc
                ON ulc.level_id = gl.id
                AND ulc.user_id = ?
            WHERE gl.game_id = ?
              AND gl.is_active = TRUE
            ORDER BY gl.level_number
            """, currentLevel, userId, gameId);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("gameCode", gameCode);
        result.put("currentLevel", currentLevel);
        result.put("totalXp", ((Number) progress.get("total_xp")).longValue());
        result.put("totalStars", ((Number) progress.get("total_stars")).intValue());
        result.put("levels", levels);

        return result;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getProgress(long userId, String gameCode) {
        long gameId = getGameId(gameCode);

        // Read-only LEFT JOIN ensures new users without a progress row
        // always receive a valid initial progression payload with no lock contention.
        Map<String, Object> raw = db.queryForMap("""
            SELECT
                g.code AS gameCode,
                g.title AS gameTitle,
                COALESCE(p.current_level, 1) AS currentLevel,
                COALESCE(p.total_xp, 0) AS totalXp,
                COALESCE(p.total_stars, 0) AS totalStars,
                (
                    SELECT COUNT(*)
                    FROM user_level_completions c
                    WHERE c.user_id = ?
                      AND c.game_id = g.id
                ) AS completedLevels
            FROM games g
            LEFT JOIN user_game_progress p
                ON p.game_id = g.id
                AND p.user_id = ?
            WHERE g.id = ?
            """, userId, userId, gameId);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("gameCode", raw.get("gameCode"));
        result.put("gameTitle", raw.get("gameTitle"));
        result.put("currentLevel", ((Number) raw.get("currentLevel")).intValue());
        result.put("totalXp", ((Number) raw.get("totalXp")).longValue());
        result.put("totalStars", ((Number) raw.get("totalStars")).intValue());
        result.put("completedLevels", ((Number) raw.get("completedLevels")).intValue());
        return result;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getSummary(long userId) {
        List<Map<String, Object>> gameRows = db.queryForList("""
            SELECT
                g.code AS gameCode,
                g.title AS gameTitle,
                g.dimension AS dimension,
                g.cognitive_skill AS cognitiveSkill,
                COALESCE(p.current_level, 1) AS currentLevel,
                COALESCE(p.total_xp, 0) AS totalXp,
                COALESCE(p.total_stars, 0) AS totalStars,
                (
                    SELECT COUNT(*)
                    FROM user_level_completions c
                    WHERE c.user_id = ?
                      AND c.game_id = g.id
                ) AS completedLevels,
                (
                    SELECT COUNT(*)
                    FROM game_levels gl
                    WHERE gl.game_id = g.id
                      AND gl.is_active = TRUE
                ) AS totalLevels
            FROM games g
            LEFT JOIN user_game_progress p
                ON p.game_id = g.id
                AND p.user_id = ?
            WHERE g.enabled = TRUE
            ORDER BY g.id
            """, userId, userId);

        long totalXp = 0;
        int totalStars = 0;
        int totalCompletedLevels = 0;
        int totalAvailableLevels = 0;
        int highestLevel = 1;

        for (Map<String, Object> row : gameRows) {
            totalXp += ((Number) row.get("totalXp")).longValue();
            totalStars += ((Number) row.get("totalStars")).intValue();
            totalCompletedLevels += ((Number) row.get("completedLevels")).intValue();
            totalAvailableLevels += ((Number) row.get("totalLevels")).intValue();
            int level = ((Number) row.get("currentLevel")).intValue();
            if (level > highestLevel) {
                highestLevel = level;
            }
        }

        List<Map<String, Object>> achievements = getAchievements(userId);
        long earnedAchievements = achievements.stream()
            .filter(a -> Boolean.TRUE.equals(a.get("earned"))
                || (a.get("earned") instanceof Number n && n.intValue() == 1))
            .count();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalXp", totalXp);
        summary.put("totalStars", totalStars);
        summary.put("highestLevel", highestLevel);
        summary.put("completedLevels", totalCompletedLevels);
        summary.put("totalLevels", totalAvailableLevels);
        summary.put("earnedAchievements", earnedAchievements);
        summary.put("totalAchievements", achievements.size());
        summary.put("games", gameRows);
        return summary;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAchievements(long userId) {
        return db.queryForList("""
            SELECT
                a.code,
                a.title,
                a.description,
                a.icon,
                a.xp_reward,
                CASE
                    WHEN ua.id IS NOT NULL THEN TRUE
                    ELSE FALSE
                END AS earned,
                ua.earned_at
            FROM achievements a
            LEFT JOIN user_achievements ua
                ON ua.achievement_id = a.id
                AND ua.user_id = ?
            ORDER BY a.id
            """, userId);
    }
}
