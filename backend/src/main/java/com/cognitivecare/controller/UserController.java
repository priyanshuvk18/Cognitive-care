package com.cognitivecare.controller;

import com.cognitivecare.dto.AccountDtos.*;
import com.cognitivecare.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.http.CacheControl;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users/me")
public class UserController {
    private final AccountService accounts;
    public UserController(AccountService accounts){this.accounts=accounts;}
    private long id(Jwt jwt){return Long.parseLong(jwt.getSubject());}
    @GetMapping public ResponseEntity<Profile> profile(@AuthenticationPrincipal Jwt jwt){
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(accounts.profile(id(jwt)));
    }
    @PatchMapping public Profile update(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ProfileUpdate request){
        return accounts.updateProfile(id(jwt),request);
    }
    @PutMapping("/password") public ResponseEntity<Void> password(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody PasswordUpdate request){
        accounts.changePassword(id(jwt),request);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/preferences") public Preferences preferences(@AuthenticationPrincipal Jwt jwt){
        return accounts.preferences(id(jwt));
    }
    @PutMapping("/preferences") public Preferences updatePreferences(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody PreferencesUpdate request){
        return accounts.updatePreferences(id(jwt),request);
    }
}