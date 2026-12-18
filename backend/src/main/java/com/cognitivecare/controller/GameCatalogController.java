package com.cognitivecare.controller;

import com.cognitivecare.service.GameCatalogService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/games")
public class GameCatalogController {

    private final GameCatalogService games;

    public GameCatalogController(GameCatalogService games) {
        this.games = games;
    }

    @GetMapping
    public List<Map<String, Object>> catalog() {
        return games.findAll();
    }

    @GetMapping("/{code}")
    public ResponseEntity<Map<String, Object>> game(
            @PathVariable String code) {

        var result = games.findByCode(code);

        if (result.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(result.getFirst());
    }
}