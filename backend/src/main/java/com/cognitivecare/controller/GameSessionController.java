package com.cognitivecare.controller;

import com.cognitivecare.dto.GameSessionDtos.*;
import com.cognitivecare.service.GameSessionService;

import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/game-sessions")
public class GameSessionController {

    private final GameSessionService sessions;

    public GameSessionController(GameSessionService sessions) {
        this.sessions = sessions;
    }

    private long id(Jwt jwt) {
        return Long.parseLong(jwt.getSubject());
    }

    @PostMapping
    public ResponseEntity<ChallengeResponse> start(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody StartRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
            .cacheControl(CacheControl.noStore())
            .body(sessions.start(id(jwt),request));
    }

    @PostMapping("/levels/{gameCode}/{levelNumber}")
    public ResponseEntity<ChallengeResponse> startLevel(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String gameCode,
            @PathVariable int levelNumber) {

        return ResponseEntity.status(HttpStatus.CREATED)
            .cacheControl(CacheControl.noStore())
            .body(sessions.startLevel(id(jwt), gameCode, levelNumber));
    }
    @PostMapping("/{uuid}/complete")
    public ResultResponse complete(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String uuid,
            @Valid @RequestBody CompleteRequest request) {

        return sessions.complete(id(jwt),uuid,request);
    }

    @PostMapping("/{uuid}/abandon")
    public ResponseEntity<Void> abandon(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String uuid) {

        sessions.abandon(id(jwt),uuid);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/history")
    public ResponseEntity<List<Map<String,Object>>> history(
            @AuthenticationPrincipal Jwt jwt) {

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(sessions.history(id(jwt)));
    }

    @GetMapping("/statistics")
    public ResponseEntity<Map<String,Object>> statistics(
            @AuthenticationPrincipal Jwt jwt) {

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(sessions.statistics(id(jwt)));
    }
}