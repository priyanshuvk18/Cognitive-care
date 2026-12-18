package com.cognitivecare.service;
import com.cognitivecare.dto.AuthDtos.*;
import com.cognitivecare.entity.*;
import com.cognitivecare.exception.AuthException;
import com.cognitivecare.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
@Service
public class AuthService {
 private final UserRepository users;
 private final RefreshTokenRepository tokens;
 private final PasswordEncoder passwords;
 private final JwtService jwt;
 private final EntityManager em;
 private final SecureRandom random=new SecureRandom();
 private final String dummyHash;
 public AuthService(UserRepository users,RefreshTokenRepository tokens,PasswordEncoder passwords,JwtService jwt,EntityManager em){this.users=users;this.tokens=tokens;this.passwords=passwords;this.jwt=jwt;this.em=em;this.dummyHash=passwords.encode(UUID.randomUUID().toString());}
 @Transactional public AuthResponse register(RegisterRequest r){
  validate(r.password()); String email=normalize(r.email());
  if(users.existsByEmailIgnoreCase(email)) throw new AuthException(HttpStatus.CONFLICT,"Email is already registered");
  User user=users.saveAndFlush(new User(r.fullName().trim(),email,passwords.encode(r.password())));
  return issue(user,UUID.randomUUID().toString(),Instant.now().plus(7,ChronoUnit.DAYS));
 }
 @Transactional public AuthResponse login(LoginRequest r){
  validate(r.password()); User user=em.createQuery("select u from User u where lower(u.email)=:email",User.class).setParameter("email",normalize(r.email())).setLockMode(LockModeType.PESSIMISTIC_WRITE).getResultList().stream().findFirst().orElse(null);
  boolean match=passwords.matches(r.password(),user==null?dummyHash:user.getPasswordHash());
  if(user==null || !match || !user.isEnabled()) throw unauthorized();
  return issue(user,UUID.randomUUID().toString(),Instant.now().plus(7,ChronoUnit.DAYS));
 }
 private RefreshToken lockToken(String raw){
  // Serialize refresh and logout for the same user before locking token rows.
  String hash=hash(raw);
  var ids=em.createQuery("select t.user.id from RefreshToken t where t.tokenHash=:hash",Long.class).setParameter("hash",hash).getResultList();
  if(ids.isEmpty()) throw unauthorized();
  User user=em.find(User.class,ids.getFirst(),LockModeType.PESSIMISTIC_WRITE);
  if(user==null) throw unauthorized();
  return tokens.findByTokenHashForUpdate(hash).orElseThrow(this::unauthorized);
 }
 @Transactional(noRollbackFor=AuthException.class) public AuthResponse refresh(String raw){
  RefreshToken t=lockToken(raw);
  if(t.isRevoked() || t.isExpired() || !t.getUser().isEnabled()){revoke(t.getTokenFamily());throw unauthorized();}
  t.revoke(); return issue(t.getUser(),t.getTokenFamily(),t.getExpiresAt());
 }
 @Transactional public void logout(String raw){
  try{revoke(lockToken(raw).getTokenFamily());}catch(AuthException ignored){}
 }
 private void revoke(String family){
  em.createQuery("update RefreshToken t set t.revokedAt=:now where t.tokenFamily=:family and t.revokedAt is null").setParameter("now",Instant.now()).setParameter("family",family).executeUpdate();
 }
 @Transactional(readOnly=true) public UserResponse profile(Long id){return response(users.findById(id).filter(User::isEnabled).orElseThrow(this::unauthorized));}
 private AuthResponse issue(User user,String family,Instant expiry){
  byte[] bytes=new byte[32];random.nextBytes(bytes);String raw=Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
  tokens.save(new RefreshToken(user,hash(raw),family,expiry));
  return new AuthResponse(jwt.generateAccessToken(user),raw,"Bearer",JwtService.ACCESS_TOKEN_SECONDS,response(user));
 }
 private static String hash(String raw){try{return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8)));}catch(NoSuchAlgorithmException e){throw new IllegalStateException(e);}}
 private static String normalize(String email){return email.trim().toLowerCase(Locale.ROOT);}
 private static void validate(String password){if(password.getBytes(StandardCharsets.UTF_8).length>72)throw new AuthException(HttpStatus.BAD_REQUEST,"Password exceeds 72 UTF-8 bytes");}
 private AuthException unauthorized(){return new AuthException(HttpStatus.UNAUTHORIZED,"Invalid credentials or token");}
 private UserResponse response(User u){return new UserResponse(u.getId(),u.getFullName(),u.getEmail(),u.getRole().name(),u.getPreferredLanguage());}
}