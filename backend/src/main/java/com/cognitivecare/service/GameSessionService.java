package com.cognitivecare.service;

import com.cognitivecare.dto.GameSessionDtos.*;
import com.cognitivecare.exception.AuthException;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GameSessionService {

    private final JdbcTemplate db;
    private final LevelCompletionService levelCompletion;
    private final SecureRandom random = new SecureRandom();

    public GameSessionService(
            JdbcTemplate db,
            LevelCompletionService levelCompletion) {
        this.db = db;
        this.levelCompletion = levelCompletion;
    }

    private AuthException fail(HttpStatus status, String message) {
        return new AuthException(status, message);
    }

    private record Session(
        long id,
        long gameId,
        Long levelId,
        String uuid,
        String status,
        String challenge,
        Instant startedAt
    ) {}

    private Session lock(long userId, String uuid) {
        return db.query("""
            SELECT id,game_id,level_id,session_uuid,status,challenge,started_at
            FROM game_sessions
            WHERE session_uuid=? AND user_id=?
            FOR UPDATE
            """,
            (rs,n) -> new Session(
                rs.getLong("id"),
                rs.getLong("game_id"),
                rs.getObject("level_id", Long.class),
                rs.getString("session_uuid"),
                rs.getString("status"),
                rs.getString("challenge"),
                rs.getTimestamp("started_at").toInstant()
            ), uuid,userId
        ).stream().findFirst().orElseThrow(
            () -> fail(HttpStatus.NOT_FOUND,"Session not found")
        );
    }

    private static final Set<String> SUPPORTED_GAMES = Set.of(
        "rangoli-memory",
        "masala-match",
        "festival-sequence",
        "tabla-rhythm",
        "village-explorer",
        "bazaar-challenge"
    );

    private int symbolBoundForGame(String gameCode) {
        return "tabla-rhythm".equals(gameCode) ? 6 : 9;
    }

    @Transactional
    public ChallengeResponse start(long userId, StartRequest r) {

        Long gameId = db.query("""
            SELECT id FROM games
            WHERE code=? AND enabled=TRUE
            """,
            (rs,n) -> rs.getLong(1),r.gameCode()
        ).stream().findFirst().orElseThrow(
            () -> fail(HttpStatus.NOT_FOUND,"Game not found")
        );

        if (!SUPPORTED_GAMES.contains(r.gameCode())) {
            throw fail(HttpStatus.BAD_REQUEST,
                "Game engine not yet available");
        }

        int length = switch(r.difficulty()) {
            case "EASY" -> 3;
            case "MEDIUM" -> 5;
            case "HARD" -> 7;
            default -> throw fail(
                HttpStatus.BAD_REQUEST,"Invalid difficulty");
        };

        int preview = switch(r.difficulty()) {
            case "EASY" -> 8;
            case "MEDIUM" -> 6;
            default -> 5;
        };

        int bound = symbolBoundForGame(r.gameCode());
        List<Integer> challenge = new ArrayList<>();

        for (int i=0;i<length;i++) {
            challenge.add(random.nextInt(bound));
        }

        String encoded = challenge.stream()
            .map(String::valueOf)
            .collect(Collectors.joining(","));

        String uuid = UUID.randomUUID().toString();

        db.update("""
            INSERT INTO game_sessions
            (session_uuid,user_id,game_id,difficulty,status,challenge)
            VALUES(?,?,?,?,'STARTED',?)
            """,uuid,userId,gameId,r.difficulty(),encoded);

        return new ChallengeResponse(
            uuid,r.gameCode(),r.difficulty(),
            challenge,preview
        );
    }

    private record Level(
        long id,
        long gameId,
        String gameCode,
        String difficulty,
        int challengeLength,
        int previewSeconds
    ) {}

    @Transactional
    public ChallengeResponse startLevel(
            long userId, String gameCode, int levelNumber) {

        if (levelNumber < 1 || levelNumber > 30) {
            throw fail(HttpStatus.BAD_REQUEST, "Invalid level number");
        }

        if (!SUPPORTED_GAMES.contains(gameCode)) {
            throw fail(HttpStatus.BAD_REQUEST,
                "Game engine not yet available");
        }

        Level level = db.query("""
            SELECT gl.id, gl.game_id, g.code AS game_code,
                   gl.difficulty, gl.challenge_length,
                   gl.preview_seconds
            FROM game_levels gl
            JOIN games g ON g.id = gl.game_id
            WHERE g.code = ?
              AND g.enabled = TRUE
              AND gl.level_number = ?
              AND gl.is_active = TRUE
            """,
            (rs, n) -> new Level(
                rs.getLong("id"),
                rs.getLong("game_id"),
                rs.getString("game_code"),
                rs.getString("difficulty"),
                rs.getInt("challenge_length"),
                rs.getInt("preview_seconds")
            ),
            gameCode, levelNumber
        ).stream().findFirst().orElseThrow(
            () -> fail(HttpStatus.NOT_FOUND, "Active level not found")
        );

        db.update("""
            INSERT IGNORE INTO user_game_progress
                (user_id, game_id, current_level, total_xp, total_stars)
            VALUES (?, ?, 1, 0, 0)
            """, userId, level.gameId());

        Integer currentLevel = db.queryForObject("""
            SELECT current_level
            FROM user_game_progress
            WHERE user_id = ? AND game_id = ?
            FOR UPDATE
            """, Integer.class, userId, level.gameId());

        if (currentLevel == null || levelNumber > currentLevel) {
            throw fail(HttpStatus.FORBIDDEN, "Level is locked");
        }

        int bound = symbolBoundForGame(gameCode);
        List<Integer> challenge = new ArrayList<>();
        for (int i = 0; i < level.challengeLength(); i++) {
            challenge.add(random.nextInt(bound));
        }

        String encoded = challenge.stream()
            .map(String::valueOf)
            .collect(Collectors.joining(","));

        String uuid = UUID.randomUUID().toString();

        db.update("""
            INSERT INTO game_sessions
                (session_uuid, user_id, game_id, level_id,
                 difficulty, status, challenge)
            VALUES (?, ?, ?, ?, ?, 'STARTED', ?)
            """,
            uuid, userId, level.gameId(), level.id(),
            level.difficulty(), encoded
        );

        return new ChallengeResponse(
            uuid,
            level.gameCode(),
            level.difficulty(),
            challenge,
            level.previewSeconds()
        );
    }
    @Transactional
    public ResultResponse complete(
            long userId,String uuid,CompleteRequest request) {

        Session session = lock(userId,uuid);

        if (!"STARTED".equals(session.status())) {
            throw fail(HttpStatus.CONFLICT,
                "Session already finalized");
        }

        if (session.challenge()==null) {
            throw fail(HttpStatus.CONFLICT,
                "Session has no challenge");
        }

        long elapsed = Math.max(0,
            Duration.between(
                session.startedAt(),Instant.now()
            ).getSeconds());

        if (elapsed>3600) {
            throw fail(HttpStatus.CONFLICT,"Session expired");
        }

        List<Integer> expected = Arrays.stream(
            session.challenge().split(",")
        ).map(Integer::parseInt).toList();

        List<Integer> answer = request.answer();

        if (answer.size()!=expected.size()) {
            throw fail(HttpStatus.BAD_REQUEST,
                "Answer length must match challenge");
        }

        int correct = 0;

        for (int i=0;i<expected.size();i++) {
            if (Objects.equals(expected.get(i),answer.get(i))) {
                correct++;
            }
        }

        double accuracy = Math.round(
            10000.0*correct/expected.size()
        )/100.0;

        int score = correct * 100;
        int duration = (int) elapsed;
        int attempts = request.attempts() == null ? 1 : Math.max(1, request.attempts());

        String submitted = answer.stream()
            .map(String::valueOf)
            .collect(Collectors.joining(","));

        db.update("""
            UPDATE game_sessions
            SET status='COMPLETED',
                score=?,accuracy=?,duration_seconds=?,
                attempts=?,submitted_answer=?,
                completed_at=CURRENT_TIMESTAMP
            WHERE session_uuid=? AND user_id=?
            """, score, accuracy, duration, attempts, submitted, uuid, userId);

        if (session.levelId() != null) {
            levelCompletion.process(
                userId,
                session.id(),
                session.gameId(),
                session.levelId(),
                score,
                accuracy,
                duration
            );
        }

        return new ResultResponse(
            uuid, score, accuracy, duration, attempts, "COMPLETED"
        );
    }

    @Transactional
    public void abandon(long userId,String uuid) {

        Session session = lock(userId,uuid);

        if (!"STARTED".equals(session.status())) {
            throw fail(HttpStatus.CONFLICT,
                "Session already finalized");
        }

        db.update("""
            UPDATE game_sessions
            SET status='ABANDONED',
                completed_at=CURRENT_TIMESTAMP
            WHERE session_uuid=? AND user_id=?
            """,uuid,userId);
    }

    @Transactional(readOnly=true)
    public List<Map<String,Object>> history(long userId) {

        return db.queryForList("""
            SELECT s.session_uuid,g.code,g.title,g.dimension,g.cognitive_skill,
                   gl.level_number,
                   s.difficulty,s.status,s.score,s.accuracy,
                   s.duration_seconds,s.attempts,
                   s.started_at,s.completed_at
            FROM game_sessions s
            JOIN games g ON g.id=s.game_id
            LEFT JOIN game_levels gl ON gl.id=s.level_id
            WHERE s.user_id=?
            ORDER BY s.started_at DESC,s.id DESC
            LIMIT 100
            """,userId);
    }

    @Transactional(readOnly=true)
    public Map<String,Object> statistics(long userId) {

        return db.queryForMap("""
            SELECT COUNT(*) AS completed_games,
                   COALESCE(SUM(score),0) AS total_score,
                   COALESCE(ROUND(AVG(accuracy),2),0)
                       AS average_accuracy,
                   COALESCE(SUM(duration_seconds),0)
                       AS total_play_seconds
            FROM game_sessions
            WHERE user_id=? AND status='COMPLETED'
            """,userId);
    }
}