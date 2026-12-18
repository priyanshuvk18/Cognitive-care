package com.cognitivecare.controller;
import com.cognitivecare.dto.AuthDtos.*;
import com.cognitivecare.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
 private final AuthService auth;
 public AuthController(AuthService auth){this.auth=auth;}
 @PostMapping("/register") public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest r){return ResponseEntity.status(201).cacheControl(CacheControl.noStore()).body(auth.register(r));}
 @PostMapping("/login") public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest r){return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(auth.login(r));}
 @PostMapping("/refresh") public ResponseEntity<AuthResponse> refresh(@Valid @RequestBody RefreshRequest r){return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(auth.refresh(r.refreshToken()));}
 @PostMapping("/logout") public ResponseEntity<Void> logout(@Valid @RequestBody RefreshRequest r){auth.logout(r.refreshToken());return ResponseEntity.noContent().build();}
 @GetMapping("/me") public ResponseEntity<UserResponse> me(@AuthenticationPrincipal Jwt jwt){return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(auth.profile(Long.valueOf(jwt.getSubject())));}
}