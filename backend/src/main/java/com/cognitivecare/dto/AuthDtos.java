package com.cognitivecare.dto;
import jakarta.validation.constraints.*;
public final class AuthDtos {
 public record RegisterRequest(@NotBlank @Size(max=150) String fullName, @NotBlank @Email @Size(max=254) String email, @NotBlank @Size(min=8,max=72) String password) {}
 public record LoginRequest(@NotBlank @Email @Size(max=254) String email, @NotBlank @Size(max=72) String password) {}
 public record RefreshRequest(@NotBlank @Size(max=200) String refreshToken) {}
 public record UserResponse(Long id,String fullName,String email,String role,String preferredLanguage) {}
 public record AuthResponse(String accessToken,String refreshToken,String tokenType,long expiresIn,UserResponse user) {}
}