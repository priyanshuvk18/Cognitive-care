package com.cognitivecare.config;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.authentication.*;
import org.springframework.security.web.SecurityFilterChain;
@Configuration @EnableWebSecurity
public class SecurityConfig {
 @Bean public SecurityFilterChain securityFilterChain(HttpSecurity http, com.cognitivecare.security.AccountJwtGuard guard) throws Exception {
  var authorities=new JwtGrantedAuthoritiesConverter();authorities.setAuthoritiesClaimName("role");authorities.setAuthorityPrefix("ROLE_");
  var converter=new JwtAuthenticationConverter();converter.setJwtGrantedAuthoritiesConverter(authorities);
  http.csrf(AbstractHttpConfigurer::disable).formLogin(AbstractHttpConfigurer::disable).httpBasic(AbstractHttpConfigurer::disable).logout(AbstractHttpConfigurer::disable)
   .sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
   .authorizeHttpRequests(a->a.requestMatchers(HttpMethod.GET,"/actuator/health","/actuator/health/liveness","/actuator/health/readiness","/api/v1/ai/health").permitAll()
   .requestMatchers(HttpMethod.POST,"/api/v1/auth/register","/api/v1/auth/login","/api/v1/auth/refresh","/api/v1/auth/logout").permitAll()
   .requestMatchers("/api/v1/admin/**").hasRole("ADMIN").requestMatchers("/api/v1/caregivers/users","/api/v1/caregivers/users/**","/api/v1/caregivers/invitations/accept").hasRole("CAREGIVER").requestMatchers("/api/v1/caregiver/**").hasAnyRole("CAREGIVER","ADMIN").anyRequest().authenticated())
   .oauth2ResourceServer(o->o.jwt(j->j.jwtAuthenticationConverter(token -> { guard.check(token); return converter.convert(token); })));
  return http.build();
 }
}