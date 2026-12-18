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
            SELECT id, code, title, description,
                   dimension, cognitive_skill
            FROM games
            WHERE enabled = TRUE
            ORDER BY id
            """);
    }

    public List<Map<String, Object>> findByCode(String code) {
        return jdbc.queryForList("""
            SELECT id, code, title, description,
                   dimension, cognitive_skill
            FROM games
            WHERE code = ? AND enabled = TRUE
            """, code);
    }
}