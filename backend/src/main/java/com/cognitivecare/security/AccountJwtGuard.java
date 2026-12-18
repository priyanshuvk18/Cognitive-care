package com.cognitivecare.security;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.InvalidBearerTokenException;
import org.springframework.stereotype.Component;

@Component
public class AccountJwtGuard {
    private final JdbcTemplate db;
    public AccountJwtGuard(JdbcTemplate db){this.db=db;}
    // Signature and standard claims are checked by JwtDecoder before this guard.
    public void check(Jwt jwt){
        Object version=jwt.getClaims().get("auth_version");
        if(!(version instanceof Number number)) throw new InvalidBearerTokenException("Session expired");
        long id;
        try{id=Long.parseLong(jwt.getSubject());}
        catch(NumberFormatException ex){throw new InvalidBearerTokenException("Invalid session");}
        var result=db.query("SELECT role,enabled,auth_version FROM users WHERE id=?",
            (rs,n)->rs.getBoolean("enabled") && rs.getString("role").equals(jwt.getClaimAsString("role"))
                    && rs.getLong("auth_version")==number.longValue(),id);
        if(result.size()!=1 || !result.getFirst()) throw new InvalidBearerTokenException("Session expired");
    }
}