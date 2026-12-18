package com.cognitivecare.controller;

import com.cognitivecare.dto.AccountDtos.*;
import com.cognitivecare.service.AccountService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/caregivers")
public class CaregiverController {
    private final AccountService accounts;
    public CaregiverController(AccountService accounts){this.accounts=accounts;}
    private long id(Jwt jwt){return Long.parseLong(jwt.getSubject());}
    @PostMapping("/invitations") public ResponseEntity<Link> invite(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Invitation request){
        return ResponseEntity.status(201).body(accounts.invite(id(jwt),request));
    }
    @PostMapping("/invitations/accept") public Link accept(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody AcceptInvitation request){
        return accounts.accept(id(jwt),request.invitationId());
    }
    @GetMapping("/links") public List<Link> links(@AuthenticationPrincipal Jwt jwt){
        return accounts.listLinks(id(jwt));
    }
    @GetMapping("/users") public List<SharedProfile> users(@AuthenticationPrincipal Jwt jwt){
        return accounts.linkedUsers(id(jwt));
    }
    @GetMapping("/users/{playerId}") public SharedProfile user(@AuthenticationPrincipal Jwt jwt,@PathVariable long playerId){
        return accounts.sharedProfile(id(jwt),playerId);
    }
    @DeleteMapping("/links/{linkId}") public ResponseEntity<Void> revoke(@AuthenticationPrincipal Jwt jwt,@PathVariable long linkId){
        accounts.revoke(id(jwt),linkId);
        return ResponseEntity.noContent().build();
    }
}