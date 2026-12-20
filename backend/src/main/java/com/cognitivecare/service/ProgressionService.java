
package com.cognitivecare.service;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cognitivecare.exception.AuthException;

import java.util.*;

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

    private void initializeProgress(long userId, long gameId) {
        db.update("""
            INSERT IGNORE INTO user_game_progress
                (user_id, game_id, current_level, total_xp, total_stars)
            VALUES (?, ?, 1, 0, 0)
            """, userId, gameId);
    }

    @Transactional
    public Map<String, Object> getLevels(long userId, String gameCode) {
        long gameId = getGameId(gameCode);

        initializeProgress(userId, gameId);

        Map<String, Object> progress = db.queryForMap("""
            SELECT current_level, total_xp, total_stars
            FROM user_game_progress
            WHERE user_id = ? AND game_id = ?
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
        result.put("totalXp", progress.get("total_xp"));
        result.put("totalStars", progress.get("total_stars"));
        result.put("levels", levels);

        return result;
    }

    @Transactional
    public Map<String, Object> getProgress(long userId, String gameCode) {
        long gameId = getGameId(gameCode);

        initializeProgress(userId, gameId);

        Map<String, Object> result = db.queryForMap("""
            SELECT
                g.code AS gameCode,
                g.title AS gameTitle,
                p.current_level AS currentLevel,
                p.total_xp AS totalXp,
                p.total_stars AS totalStars,
                (
                    SELECT COUNT(*)
                    FROM user_level_completions c
                    WHERE c.user_id = p.user_id
                      AND c.game_id = p.game_id
                ) AS completedLevels
            FROM user_game_progress p
            JOIN games g ON g.id = p.game_id
            WHERE p.user_id = ? AND p.game_id = ?
            """, userId, gameId);

        return result;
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
