package com.cognitivecare.service;

import com.cognitivecare.dto.GameSessionDtos.*;
import com.cognitivecare.exception.AuthException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;

import java.sql.ResultSet;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class GameSessionServiceTest {

    private JdbcTemplate db;
    private LevelCompletionService levelCompletion;
    private GameSessionService service;

    @BeforeEach
    void setUp() {
        db = mock(JdbcTemplate.class);
        levelCompletion = mock(LevelCompletionService.class);
        service = new GameSessionService(db, levelCompletion);
    }

    @Test
    @SuppressWarnings("unchecked")
    void startLevelRejectsLockedLevelWithForbidden() {
        when(db.query(contains("FROM game_levels gl"), any(RowMapper.class), eq("masala-match"), eq(5)))
            .thenAnswer(inv -> {
                RowMapper<Object> mapper = inv.getArgument(1);
                ResultSet rs = mock(ResultSet.class);
                when(rs.getLong("id")).thenReturn(35L);
                when(rs.getLong("game_id")).thenReturn(2L);
                when(rs.getString("game_code")).thenReturn("masala-match");
                when(rs.getString("difficulty")).thenReturn("BEGINNER");
                when(rs.getInt("challenge_length")).thenReturn(4);
                when(rs.getInt("preview_seconds")).thenReturn(8);
                return List.of(mapper.mapRow(rs, 0));
            });

        when(db.queryForObject(contains("SELECT current_level"), eq(Integer.class), eq(10L), eq(2L)))
            .thenReturn(1);

        AuthException ex = assertThrows(
            AuthException.class,
            () -> service.startLevel(10L, "masala-match", 5)
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
        assertEquals("Level is locked", ex.getMessage());
    }

    @Test
    @SuppressWarnings("unchecked")
    void startLevelGeneratesTablaRhythmBeatsWithinValidRange() {
        when(db.query(contains("FROM game_levels gl"), any(RowMapper.class), eq("tabla-rhythm"), eq(1)))
            .thenAnswer(inv -> {
                RowMapper<Object> mapper = inv.getArgument(1);
                ResultSet rs = mock(ResultSet.class);
                when(rs.getLong("id")).thenReturn(91L);
                when(rs.getLong("game_id")).thenReturn(4L);
                when(rs.getString("game_code")).thenReturn("tabla-rhythm");
                when(rs.getString("difficulty")).thenReturn("BEGINNER");
                when(rs.getInt("challenge_length")).thenReturn(4);
                when(rs.getInt("preview_seconds")).thenReturn(8);
                return List.of(mapper.mapRow(rs, 0));
            });

        when(db.queryForObject(contains("SELECT current_level"), eq(Integer.class), eq(10L), eq(4L)))
            .thenReturn(1);

        ChallengeResponse challenge = service.startLevel(10L, "tabla-rhythm", 1);

        assertEquals("tabla-rhythm", challenge.gameCode());
        assertEquals(4, challenge.challenge().size());
        assertTrue(challenge.challenge().stream().allMatch(v -> v >= 0 && v <= 5));
    }

    @Test
    @SuppressWarnings("unchecked")
    void completeComputesScoreAccuracyAndForwardsAttempts() {
        when(db.query(contains("FROM game_sessions"), any(RowMapper.class), eq("sess-1"), eq(10L)))
            .thenAnswer(inv -> {
                RowMapper<Object> mapper = inv.getArgument(1);
                ResultSet rs = mock(ResultSet.class);
                when(rs.getLong("id")).thenReturn(55L);
                when(rs.getLong("game_id")).thenReturn(2L);
                when(rs.getObject("level_id", Long.class)).thenReturn(31L);
                when(rs.getString("session_uuid")).thenReturn("sess-1");
                when(rs.getString("status")).thenReturn("STARTED");
                when(rs.getString("challenge")).thenReturn("1,2,3,4");
                when(rs.getTimestamp("started_at")).thenReturn(Timestamp.from(Instant.now().minusSeconds(12)));
                return List.of(mapper.mapRow(rs, 0));
            });

        ResultResponse result = service.complete(
            10L, "sess-1", new CompleteRequest(List.of(1, 2, 3, 0), 6)
        );

        assertEquals(300, result.score());
        assertEquals(75.0, result.accuracy());
        assertEquals(6, result.attempts());
        assertEquals("COMPLETED", result.status());
        verify(levelCompletion).process(eq(10L), eq(55L), eq(2L), eq(31L), eq(300), eq(75.0), anyInt());
    }

    @Test
    @SuppressWarnings("unchecked")
    void completePreventsCrossUserAccessWithNotFound() {
        when(db.query(contains("FROM game_sessions"), any(RowMapper.class), eq("sess-other"), eq(99L)))
            .thenReturn(List.of());

        AuthException ex = assertThrows(
            AuthException.class,
            () -> service.complete(99L, "sess-other", new CompleteRequest(List.of(1, 2, 3)))
        );
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }
}
