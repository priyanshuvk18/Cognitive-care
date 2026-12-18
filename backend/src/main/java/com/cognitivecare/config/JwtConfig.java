package com.cognitivecare.config;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.util.Base64;
@Configuration
public class JwtConfig {
 @Bean PasswordEncoder passwordEncoder(){return new BCryptPasswordEncoder(12);}
 @Bean SecretKey jwtSecretKey(@Value("${JWT_SECRET}") String secret){
  byte[] bytes=Base64.getDecoder().decode(secret);
  if(bytes.length<32) throw new IllegalArgumentException("JWT_SECRET requires 32 random bytes");
  return new SecretKeySpec(bytes,"HmacSHA256");
 }
 @Bean JwtEncoder jwtEncoder(SecretKey key){return new NimbusJwtEncoder(new ImmutableSecret<>(key));}
 @Bean JwtDecoder jwtDecoder(SecretKey key){
  NimbusJwtDecoder decoder=NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
  OAuth2TokenValidator<Jwt> claims = jwt -> {
   boolean valid=jwt.getAudience()!=null && jwt.getAudience().contains("cognitive-care-api") && jwt.getExpiresAt()!=null && jwt.getSubject()!=null && jwt.getSubject().matches("[1-9][0-9]{0,17}") && java.util.Set.of("USER","CAREGIVER","ADMIN").contains(java.util.Objects.toString(jwt.getClaimAsString("role"),""));
   return valid ? OAuth2TokenValidatorResult.success() : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token","Invalid claims",null));
  };
  decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(JwtValidators.createDefaultWithIssuer("cognitive-care"),claims));
  return decoder;
 }
}