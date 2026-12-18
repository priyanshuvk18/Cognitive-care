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
    private final SecureRandom random = new SecureRandom();

    public GameSessionService(JdbcTemplate db) {
        this.db = db;
    }

    private AuthException fail(HttpStatus status, String message) {
        return new AuthException(status, message);
    }

    private record Session(
        String uuid,
        String status,
        String challenge,
        Instant startedAt
    ) {}

    private Session lock(long userId, String uuid) {
        return db.query("""
            SELECT session_uuid,status,challenge,started_at
            FROM game_sessions
            WHERE session_uuid=? AND user_id=?
            FOR UPDATE
            """,
            (rs,n) -> new Session(
                rs.getString("session_uuid"),
                rs.getString("status"),
                rs.getString("challenge"),
                rs.getTimestamp("started_at").toInstant()
            ), uuid,userId
        ).stream().findFirst().orElseThrow(
            () -> fail(HttpStatus.NOT_FOUND,"Session not found")
        );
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

        if (!Set.of("rangoli-memory","festival-sequence")
                .contains(r.gameCode())) {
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

        List<Integer> challenge = new ArrayList<>();

        for (int i=0;i<length;i++) {
            challenge.add(random.nextInt(9));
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

        int score = correct*100;
        int duration = (int)elapsed;

        String submitted = answer.stream()
            .map(String::valueOf)
            .collect(Collectors.joining(","));

        db.update("""
            UPDATE game_sessions
            SET status='COMPLETED',
                score=?,accuracy=?,duration_seconds=?,
                attempts=1,submitted_answer=?,
                completed_at=CURRENT_TIMESTAMP
            WHERE session_uuid=? AND user_id=?
            """,score,accuracy,duration,submitted,uuid,userId);

        return new ResultResponse(
            uuid,score,accuracy,duration,1,"COMPLETED"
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
            SELECT s.session_uuid,g.code,g.title,
                   s.difficulty,s.status,s.score,s.accuracy,
                   s.duration_seconds,s.attempts,
                   s.started_at,s.completed_at
            FROM game_sessions s
            JOIN games g ON g.id=s.game_id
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