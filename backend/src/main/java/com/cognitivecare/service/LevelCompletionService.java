package com.cognitivecare.service;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cognitivecare.exception.AuthException;

import java.util.Map;

@Service
public class LevelCompletionService {

    private final JdbcTemplate db;

    public LevelCompletionService(JdbcTemplate db) {
        this.db = db;
    }

    private AuthException fail(HttpStatus status, String message) {
        return new AuthException(status, message);
    }

    @Transactional
    public void process(
            long userId,
            long sessionId,
            long gameId,
            long levelId,
            int score,
            double accuracy,
            int duration) {

        Map<String, Object> level = db.queryForMap("""
            SELECT level_number, xp_reward
            FROM game_levels
            WHERE id = ? AND game_id = ?
            """, levelId, gameId);

        int levelNumber =
            ((Number) level.get("level_number")).intValue();

        int baseXp =
            ((Number) level.get("xp_reward")).intValue();

        int stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
        int levelXp = (baseXp * stars) / 3;

        db.update("""
            INSERT IGNORE INTO user_game_progress
                (user_id, game_id, current_level, total_xp, total_stars)
            VALUES (?, ?, 1, 0, 0)
            """, userId, gameId);

        // Unique session and unique user-level constraints prevent reward farming.
        int inserted = db.update("""
            INSERT IGNORE INTO user_level_completions
                (user_id, game_id, level_id, session_id,
                 score, accuracy, duration_seconds, stars, xp_earned)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            userId, gameId, levelId, sessionId,
            score, accuracy, duration, stars, levelXp
        );

        if (inserted == 0) {
            return;
        }

        int nextLevel = Math.min(30, levelNumber + 1);

        db.update("""
            UPDATE user_game_progress
            SET current_level = GREATEST(current_level, ?),
                total_xp = total_xp + ?,
                total_stars = total_stars + ?
            WHERE user_id = ? AND game_id = ?
            """,
            nextLevel, levelXp, stars, userId, gameId
        );

        awardEligibleAchievements(userId, gameId, accuracy, stars);
    }

    private void awardEligibleAchievements(
            long userId, long gameId, double accuracy, int stars) {

        long completed = db.queryForObject("""
            SELECT COUNT(*) FROM user_level_completions
            WHERE user_id = ?
            """, Long.class, userId);

        if (completed >= 1) {
            award(userId, gameId, "FIRST_VICTORY");
        }

        if (accuracy >= 100) {
            award(userId, gameId, "PERFECT_MEMORY");
        }

        if (completed >= 5) {
            award(userId, gameId, "FIVE_LEVELS");
        }

        if (completed >= 10) {
            award(userId, gameId, "TEN_LEVELS");
        }

        if (stars == 3) {
            award(userId, gameId, "THREE_STAR");
        }
    }

    private void award(long userId, long gameId, String code) {

        int inserted = db.update("""
            INSERT IGNORE INTO user_achievements
                (user_id, achievement_id)
            SELECT ?, id FROM achievements WHERE code = ?
            """, userId, code);

        if (inserted == 0) {
            return;
        }

        Integer reward = db.queryForObject("""
            SELECT xp_reward FROM achievements WHERE code = ?
            """, Integer.class, code);

        if (reward != null && reward > 0) {
            db.update("""
                UPDATE user_game_progress
                SET total_xp = total_xp + ?
                WHERE user_id = ? AND game_id = ?
                """, reward, userId, gameId);
        }
    }
}