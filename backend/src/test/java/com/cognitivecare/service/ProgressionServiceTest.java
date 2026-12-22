package com.cognitivecare.service;

import com.cognitivecare.exception.AuthException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ProgressionServiceTest {

    private JdbcTemplate db;
    private ProgressionService service;

    @BeforeEach
    void setUp() {
        db = mock(JdbcTemplate.class);
        service = new ProgressionService(db);
    }

    @Test
    @SuppressWarnings("unchecked")
    void getProgressReturnsInitialDefaultsForNewUserWithoutInserting() {
        when(db.query(contains("SELECT id FROM games"), any(RowMapper.class), eq("rangoli-memory")))
            .thenReturn(List.of(1L));

        when(db.queryForMap(contains("LEFT JOIN user_game_progress"), eq(42L), eq(42L), eq(1L)))
            .thenReturn(Map.of(
                "gameCode", "rangoli-memory",
                "gameTitle", "Rangoli Memory",
                "currentLevel", 1,
                "totalXp", 0L,
                "totalStars", 0,
                "completedLevels", 0L
            ));

        Map<String, Object> progress = service.getProgress(42L, "rangoli-memory");

        assertEquals("rangoli-memory", progress.get("gameCode"));
        assertEquals(1, progress.get("currentLevel"));
        assertEquals(0L, progress.get("totalXp"));
        assertEquals(0, progress.get("totalStars"));
        assertEquals(0, progress.get("completedLevels"));
        verify(db, never()).update(anyString(), any(Object[].class));
    }

    @Test
    @SuppressWarnings("unchecked")
    void getLevelsReturns30LevelPayloadWithoutDeadlockProneWrites() {
        when(db.query(contains("SELECT id FROM games"), any(RowMapper.class), eq("rangoli-memory")))
            .thenReturn(List.of(1L));

        when(db.queryForMap(contains("LEFT JOIN user_game_progress"), eq(9L), eq(1L)))
            .thenReturn(Map.of(
                "current_level", 2,
                "total_xp", 80L,
                "total_stars", 3
            ));

        when(db.queryForList(contains("FROM game_levels gl"), eq(2), eq(9L), eq(1L)))
            .thenReturn(List.of(
                Map.of("id", 1L, "level_number", 1, "level_status", "COMPLETED", "stars", 3),
                Map.of("id", 2L, "level_number", 2, "level_status", "UNLOCKED", "stars", 0)
            ));

        Map<String, Object> response = service.getLevels(9L, "rangoli-memory");

        assertEquals("rangoli-memory", response.get("gameCode"));
        assertEquals(2, response.get("currentLevel"));
        assertEquals(80L, response.get("totalXp"));
        assertEquals(3, response.get("totalStars"));
        assertEquals(2, ((List<?>) response.get("levels")).size());
        verify(db, never()).update(anyString(), any(Object[].class));
    }

    @Test
    @SuppressWarnings("unchecked")
    void getProgressThrowsNotFoundForUnknownGame() {
        when(db.query(contains("SELECT id FROM games"), any(RowMapper.class), eq("unknown-game")))
            .thenReturn(List.of());

        AuthException ex = assertThrows(
            AuthException.class,
            () -> service.getProgress(1L, "unknown-game")
        );
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }
}
