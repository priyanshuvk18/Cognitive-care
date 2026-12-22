package com.cognitivecare.controller;

import com.cognitivecare.service.ProgressionService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/progression")
public class ProgressionController {

    private final ProgressionService progression;

    public ProgressionController(ProgressionService progression) {
        this.progression = progression;
    }

    private long id(Jwt jwt) {
        return Long.parseLong(jwt.getSubject());
    }

    @GetMapping("/{gameCode}/levels")
    public ResponseEntity<Map<String, Object>> levels(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String gameCode) {

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(progression.getLevels(id(jwt), gameCode));
    }

    @GetMapping("/{gameCode}/progress")
    public ResponseEntity<Map<String, Object>> progress(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String gameCode) {

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(progression.getProgress(id(jwt), gameCode));
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> summary(
            @AuthenticationPrincipal Jwt jwt) {

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(progression.getSummary(id(jwt)));
    }

    @GetMapping("/achievements")
    public ResponseEntity<List<Map<String, Object>>> achievements(
            @AuthenticationPrincipal Jwt jwt) {

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(progression.getAchievements(id(jwt)));
    }
}