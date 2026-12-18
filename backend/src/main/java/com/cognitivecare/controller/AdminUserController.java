package com.cognitivecare.controller;

import com.cognitivecare.dto.AccountDtos.*;
import com.cognitivecare.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/users")
public class AdminUserController {
    private final AccountService accounts;
    public AdminUserController(AccountService accounts){this.accounts=accounts;}
    private long id(Jwt jwt){return Long.parseLong(jwt.getSubject());}
    @GetMapping public AccountPage list(@AuthenticationPrincipal Jwt jwt,
        @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size){
        return accounts.listAccounts(id(jwt),page,size);
    }
    @PatchMapping("/{userId}/status") public Profile status(@AuthenticationPrincipal Jwt jwt,@PathVariable long userId,@Valid @RequestBody AccountStatus request){
        return accounts.updateStatus(id(jwt),userId,request.enabled());
    }
    @PatchMapping("/{userId}/role") public Profile role(@AuthenticationPrincipal Jwt jwt,@PathVariable long userId,@Valid @RequestBody RoleUpdate request){
        return accounts.updateRole(id(jwt),userId,request.role());
    }
}