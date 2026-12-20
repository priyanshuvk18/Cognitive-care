package com.cognitivecare.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class LevelCompletionServiceTest {

    private JdbcTemplate db;
    private LevelCompletionService service;
    private int completionInsertResult;

    @BeforeEach
    void setUp() {
        db = mock(JdbcTemplate.class);
        service = new LevelCompletionService(db);
        completionInsertResult = 1;

        when(db.queryForMap(anyString(), any(Object[].class)))
            .thenReturn(Map.of(
                "level_number", 1,
                "xp_reward", 30
            ));

        when(db.queryForObject(
                contains("COUNT(*)"),
                eq(Long.class),
                any(Object[].class)))
            .thenReturn(1L);

        when(db.queryForObject(
                contains("SELECT xp_reward"),
                eq(Integer.class),
                any(Object[].class)))
            .thenReturn(50);

        when(db.update(anyString(), any(Object[].class)))
            .thenAnswer(invocation -> {
                String sql = invocation.getArgument(0);

                if (sql.contains("INSERT IGNORE INTO user_level_completions")) {
                    return completionInsertResult;
                }

                return 1;
            });
    }

    @Test
    void awardsThreeStarsAndFullLevelXpAt90PercentAccuracy() {
        service.process(7L, 101L, 11L, 21L, 900, 90.0, 30);

        verify(db).update(
            contains("SET current_level"),
            eq(2),
            eq(30),
            eq(3),
            eq(7L),
            eq(11L)
        );
    }

    @Test
    void awardsTwoStarsAndTwoThirdsLevelXpAt70PercentAccuracy() {
        service.process(7L, 102L, 11L, 21L, 700, 70.0, 40);

        verify(db).update(
            contains("SET current_level"),
            eq(2),
            eq(20),
            eq(2),
            eq(7L),
            eq(11L)
        );
    }

    @Test
    void awardsOneStarAndOneThirdLevelXpBelow70PercentAccuracy() {
        service.process(7L, 103L, 11L, 21L, 400, 40.0, 50);

        verify(db).update(
            contains("SET current_level"),
            eq(2),
            eq(10),
            eq(1),
            eq(7L),
            eq(11L)
        );
    }

    @Test
    void doesNotAwardDuplicateCompletionRewards() {
        completionInsertResult = 0;

        service.process(7L, 101L, 11L, 21L, 900, 90.0, 30);

        verify(db, never()).update(
            contains("SET current_level"),
            any(Object[].class)
        );

        verify(db, never()).queryForObject(
            contains("COUNT(*)"),
            eq(Long.class),
            any(Object[].class)
        );
    }
}
