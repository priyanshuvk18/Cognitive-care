package com.cognitivecare.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class GameCatalogService {

    private final JdbcTemplate jdbc;

    public GameCatalogService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Map<String, Object>> findAll() {
        return jdbc.queryForList("""
            SELECT g.id, g.code, g.title, g.description,
                   g.dimension, g.cognitive_skill,
                   (
                       SELECT COUNT(*)
                       FROM game_levels gl
                       WHERE gl.game_id = g.id AND gl.is_active = TRUE
                   ) AS active_levels
            FROM games g
            WHERE g.enabled = TRUE
            ORDER BY g.id
            """);
    }

    public List<Map<String, Object>> findByCode(String code) {
        return jdbc.queryForList("""
            SELECT g.id, g.code, g.title, g.description,
                   g.dimension, g.cognitive_skill,
                   (
                       SELECT COUNT(*)
                       FROM game_levels gl
                       WHERE gl.game_id = g.id AND gl.is_active = TRUE
                   ) AS active_levels
            FROM games g
            WHERE g.code = ? AND g.enabled = TRUE
            """, code);
    }
}