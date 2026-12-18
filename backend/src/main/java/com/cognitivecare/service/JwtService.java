package com.cognitivecare.service;
import com.cognitivecare.entity.User;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.*;
@Service
public class JwtService {
 public static final long ACCESS_TOKEN_SECONDS=900;
 private final JwtEncoder encoder;
 public JwtService(JwtEncoder encoder){this.encoder=encoder;}
 public String generateAccessToken(User user){
  Instant now=Instant.now();
  var claims=JwtClaimsSet.builder().issuer("cognitive-care").audience(List.of("cognitive-care-api")).subject(user.getId().toString()).issuedAt(now).expiresAt(now.plusSeconds(ACCESS_TOKEN_SECONDS)).id(UUID.randomUUID().toString()).claim("role",user.getRole().name()).claim("auth_version",user.getAuthVersion()).build();
  return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue();
 }
}