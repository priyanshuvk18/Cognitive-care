package com.cognitivecare.service;

import com.cognitivecare.dto.AccountDtos.*;
import com.cognitivecare.exception.AuthException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Locale;

@Service
public class AccountService {
    private final JdbcTemplate db;
    private final PasswordEncoder passwords;

    public AccountService(JdbcTemplate db, PasswordEncoder passwords) {
        this.db=db;
        this.passwords=passwords;
    }

    private static final String USER_FIELDS="id,full_name,email,role,preferred_language,enabled";
    private static final RowMapper<Profile> PROFILE=(rs,n)->new Profile(
        rs.getLong("id"),rs.getString("full_name"),rs.getString("email"),
        rs.getString("role"),rs.getString("preferred_language"),rs.getBoolean("enabled"));
    private static final String LINK_FIELDS="""
        SELECT l.id,l.player_id,p.full_name AS player_name,l.caregiver_id,c.full_name AS caregiver_name,
               l.status,l.scope,l.invitation_expires_at,l.consented_at,l.revoked_at
          FROM caregiver_relationships l JOIN users p ON p.id=l.player_id
          JOIN users c ON c.id=l.caregiver_id
        """;
    private static Instant instant(Timestamp t){return t==null?null:t.toInstant();}
    private static final RowMapper<Link> LINK=(rs,n)->new Link(
        rs.getLong("id"),rs.getLong("player_id"),rs.getString("player_name"),
        rs.getLong("caregiver_id"),rs.getString("caregiver_name"),rs.getString("status"),rs.getString("scope"),
        instant(rs.getTimestamp("invitation_expires_at")),instant(rs.getTimestamp("consented_at")),
        instant(rs.getTimestamp("revoked_at")));
    private static AuthException fail(HttpStatus status,String message){return new AuthException(status,message);}
    private Profile account(long id,boolean lock){
        return db.query("SELECT "+USER_FIELDS+" FROM users WHERE id=?"+(lock?" FOR UPDATE":""),PROFILE,id)
            .stream().findFirst().orElseThrow(()->fail(HttpStatus.NOT_FOUND,"Account not found"));
    }
    private Profile actor(long id,boolean lock){
        Profile u=account(id,lock);
        if(!u.enabled()) throw fail(HttpStatus.UNAUTHORIZED,"Account disabled");
        return u;
    }
    private Profile requireRole(long id,String role,boolean lock){
        Profile u=actor(id,lock);
        if(!role.equals(u.role())) throw fail(HttpStatus.FORBIDDEN,"Insufficient permissions");
        return u;
    }
    private void audit(long actor,Long target,String action,Long relationship){
        db.update("INSERT INTO audit_logs(actor_id,target_id,action,relationship_id) VALUES(?,?,?,?)",
            actor,target,action,relationship);
    }
    private void revokeSessions(long id){
        db.update("UPDATE users SET auth_version=auth_version+1 WHERE id=?",id);
        db.update("UPDATE refresh_tokens SET revoked_at=CURRENT_TIMESTAMP WHERE user_id=? AND revoked_at IS NULL",id);
    }

    @Transactional(readOnly=true)
    public Profile profile(long id){return actor(id,false);}

    @Transactional
    public Profile updateProfile(long id,ProfileUpdate r){
        Profile old=actor(id,true);
        String name=r.fullName()==null?old.fullName():r.fullName().strip();
        if(name.isBlank()) throw fail(HttpStatus.BAD_REQUEST,"Name cannot be blank");
        String language=r.preferredLanguage()==null?old.preferredLanguage():r.preferredLanguage();
        db.update("UPDATE users SET full_name=?,preferred_language=? WHERE id=?",name,language,id);
        audit(id,id,"PROFILE_UPDATED",null);
        return account(id,false);
    }

    @Transactional
    public void changePassword(long id,PasswordUpdate r){
        actor(id,true);
        if(r.currentPassword().getBytes(StandardCharsets.UTF_8).length>72 ||
           r.newPassword().getBytes(StandardCharsets.UTF_8).length>72)
            throw fail(HttpStatus.BAD_REQUEST,"Password exceeds 72 UTF-8 bytes");
        String hash=db.queryForObject("SELECT password_hash FROM users WHERE id=?",String.class,id);
        if(!passwords.matches(r.currentPassword(),hash))
            throw fail(HttpStatus.UNAUTHORIZED,"Invalid current password");
        if(passwords.matches(r.newPassword(),hash))
            throw fail(HttpStatus.BAD_REQUEST,"Choose a different password");
        db.update("UPDATE users SET password_hash=? WHERE id=?",passwords.encode(r.newPassword()),id);
        revokeSessions(id);
        audit(id,id,"PASSWORD_CHANGED",null);
    }

    @Transactional(readOnly=true)
    public Preferences preferences(long id){
        actor(id,false);
        return db.query("SELECT * FROM user_preferences WHERE user_id=?",(rs,n)->new Preferences(
             rs.getBigDecimal("font_scale"),rs.getBoolean("high_contrast"),rs.getBoolean("reduced_motion"),
             rs.getBoolean("audio_enabled"),rs.getString("timezone")),id)
            .stream().findFirst().orElse(new Preferences(new BigDecimal("1.00"),false,false,true,"Asia/Kolkata"));
    }

    @Transactional
    public Preferences updatePreferences(long id,PreferencesUpdate r){
        actor(id,true);
        try{ZoneId.of(r.timezone());}catch(java.time.DateTimeException ex){
            throw fail(HttpStatus.BAD_REQUEST,"Invalid timezone");
        }
        db.update("""
            INSERT INTO user_preferences(user_id,font_scale,high_contrast,reduced_motion,audio_enabled,timezone)
            VALUES(?,?,?,?,?,?) ON DUPLICATE KEY UPDATE font_scale=?,high_contrast=?,reduced_motion=?,audio_enabled=?,timezone=?
            """,id,r.fontScale(),r.highContrast(),r.reducedMotion(),r.audioEnabled(),r.timezone(),
            r.fontScale(),r.highContrast(),r.reducedMotion(),r.audioEnabled(),r.timezone());
        audit(id,id,"PREFERENCES_UPDATED",null);
        return new Preferences(r.fontScale(),r.highContrast(),r.reducedMotion(),r.audioEnabled(),r.timezone());
    }

    private Link link(long id){
        return db.query(LINK_FIELDS+" WHERE l.id=?",LINK,id).stream().findFirst()
            .orElseThrow(()->fail(HttpStatus.NOT_FOUND,"Invitation or link not found"));
    }
    private record LinkState(long id,long player,long caregiver,String status,Instant expiry){}
    private LinkState lockedLink(long id){
        return db.query("SELECT id,player_id,caregiver_id,status,invitation_expires_at FROM caregiver_relationships WHERE id=? FOR UPDATE",
            (rs,n)->new LinkState(rs.getLong(1),rs.getLong(2),rs.getLong(3),rs.getString(4),instant(rs.getTimestamp(5))),id)
            .stream().findFirst().orElseThrow(()->fail(HttpStatus.NOT_FOUND,"Invitation or link not found"));
    }
    @Transactional
    public Link invite(long player,Invitation r){
        actor(player,true);
        String email=r.caregiverEmail().strip().toLowerCase(Locale.ROOT);
        Profile caregiver=db.query("SELECT "+USER_FIELDS+" FROM users WHERE email=? AND role='CAREGIVER' AND enabled=TRUE",
             PROFILE,email).stream().findFirst()
             .orElseThrow(()->fail(HttpStatus.BAD_REQUEST,"Caregiver is not available for invitations"));
        if(caregiver.id()==player) throw fail(HttpStatus.BAD_REQUEST,"Cannot invite yourself");
        List<Long> existing=db.query("SELECT id FROM caregiver_relationships WHERE player_id=? AND caregiver_id=? FOR UPDATE",
            (rs,n)->rs.getLong(1),player,caregiver.id());
        long linkId;
        if(existing.isEmpty()){
            db.update("INSERT INTO caregiver_relationships(player_id,caregiver_id,invitation_expires_at) VALUES(?,?,DATE_ADD(CURRENT_TIMESTAMP,INTERVAL 7 DAY))",
                player,caregiver.id());
            linkId=db.queryForObject("SELECT id FROM caregiver_relationships WHERE player_id=? AND caregiver_id=?",Long.class,player,caregiver.id());
        }else{
            linkId=existing.getFirst();
            LinkState old=lockedLink(linkId);
            if("ACTIVE".equals(old.status()) || ("PENDING".equals(old.status()) && old.expiry().isAfter(Instant.now())))
                throw fail(HttpStatus.CONFLICT,"A current invitation or link already exists");
            db.update("UPDATE caregiver_relationships SET status='PENDING',invitation_expires_at=DATE_ADD(CURRENT_TIMESTAMP,INTERVAL 7 DAY),consented_at=NULL,revoked_at=NULL WHERE id=?",linkId);
        }
        audit(player,caregiver.id(),"CAREGIVER_INVITED",linkId);
        return link(linkId);
    }
    @Transactional
    public Link accept(long caregiver,long id){
        requireRole(caregiver,"CAREGIVER",true);
        LinkState l=lockedLink(id);
        if(l.caregiver()!=caregiver) throw fail(HttpStatus.NOT_FOUND,"Invitation or link not found");
        if(!"PENDING".equals(l.status()) || !l.expiry().isAfter(Instant.now()))
            throw fail(HttpStatus.CONFLICT,"Invitation is no longer pending");
        if(!account(l.player(),false).enabled()) throw fail(HttpStatus.CONFLICT,"Invitation unavailable");
        db.update("UPDATE caregiver_relationships SET status='ACTIVE',consented_at=CURRENT_TIMESTAMP WHERE id=?",id);
        audit(caregiver,l.player(),"CAREGIVER_ACCEPTED",id);
        return link(id);
    }
    @Transactional(readOnly=true)
    public List<Link> listLinks(long user){
        actor(user,false);
        return db.query(LINK_FIELDS+" WHERE l.player_id=? OR (l.caregiver_id=? AND l.status<>'REVOKED') ORDER BY l.updated_at DESC,l.id DESC LIMIT 200",LINK,user,user);
    }
    @Transactional(readOnly=true)
    public List<SharedProfile> linkedUsers(long caregiver){
        requireRole(caregiver,"CAREGIVER",false);
        return db.query("""
           SELECT p.id,p.full_name,p.preferred_language FROM caregiver_relationships l
           JOIN users p ON p.id=l.player_id
           WHERE l.caregiver_id=? AND l.status='ACTIVE' AND l.scope='VIEW_PROFILE' AND p.enabled=TRUE
           ORDER BY p.full_name,p.id LIMIT 200
           """,(rs,n)->new SharedProfile(rs.getLong(1),rs.getString(2),rs.getString(3)),caregiver);
    }
    @Transactional(readOnly=true)
    public SharedProfile sharedProfile(long caregiver,long player){
        requireRole(caregiver,"CAREGIVER",false);
        return db.query("""
           SELECT p.id,p.full_name,p.preferred_language FROM caregiver_relationships l
           JOIN users p ON p.id=l.player_id
           WHERE l.caregiver_id=? AND l.player_id=? AND l.status='ACTIVE' AND l.scope='VIEW_PROFILE' AND p.enabled=TRUE
           """,(rs,n)->new SharedProfile(rs.getLong(1),rs.getString(2),rs.getString(3)),caregiver,player)
           .stream().findFirst().orElseThrow(()->fail(HttpStatus.NOT_FOUND,"Linked profile not found"));
    }
    @Transactional
    public void revoke(long user,long id){
        actor(user,true);
        LinkState l=lockedLink(id);
        if(l.player()!=user && l.caregiver()!=user) throw fail(HttpStatus.NOT_FOUND,"Invitation or link not found");
        if(!"REVOKED".equals(l.status())){
            db.update("UPDATE caregiver_relationships SET status='REVOKED',revoked_at=CURRENT_TIMESTAMP WHERE id=?",id);
            audit(user,user==l.player()?l.caregiver():l.player(),"CAREGIVER_REVOKED",id);
        }
    }

    @Transactional(readOnly=true)
    public AccountPage listAccounts(long admin,int page,int size){
        requireRole(admin,"ADMIN",false);
        if(page<0 || page>100000 || size<1 || size>100)
            throw fail(HttpStatus.BAD_REQUEST,"Invalid page or size");
        Long total=db.queryForObject("SELECT COUNT(*) FROM users",Long.class);
        var items=db.query("SELECT "+USER_FIELDS+" FROM users ORDER BY id LIMIT ? OFFSET ?",PROFILE,size,(long)page*size);
        return new AccountPage(items,page,size,total);
    }
    private Profile managed(long admin,long target){
        requireRole(admin,"ADMIN",true);
        if(admin==target) throw fail(HttpStatus.FORBIDDEN,"Cannot modify your own administrative account");
        Profile t=account(target,true);
        if("ADMIN".equals(t.role())) throw fail(HttpStatus.FORBIDDEN,"Cannot modify another administrator");
        return t;
    }
    private void revokeCaregiverLinks(long target){
        db.update("UPDATE caregiver_relationships SET status='REVOKED',revoked_at=CURRENT_TIMESTAMP WHERE (player_id=? OR caregiver_id=?) AND status<>'REVOKED'",target,target);
    }
    @Transactional
    public Profile updateStatus(long admin,long target,boolean enabled){
        Profile t=managed(admin,target);
        if(t.enabled()!=enabled){
            db.update("UPDATE users SET enabled=? WHERE id=?",enabled,target);
            revokeSessions(target);
            if(!enabled) revokeCaregiverLinks(target);
            audit(admin,target,enabled?"ACCOUNT_ENABLED":"ACCOUNT_DISABLED",null);
        }
        return account(target,false);
    }
    @Transactional
    public Profile updateRole(long admin,long target,String role){
        Profile t=managed(admin,target);
        if(!"USER".equals(role) && !"CAREGIVER".equals(role)) throw fail(HttpStatus.BAD_REQUEST,"Invalid assignable role");
        if(!t.role().equals(role)){
            db.update("UPDATE users SET role=? WHERE id=?",role,target);
            revokeSessions(target);
            if("USER".equals(role))
                db.update("UPDATE caregiver_relationships SET status='REVOKED',revoked_at=CURRENT_TIMESTAMP WHERE caregiver_id=? AND status<>'REVOKED'",target);
            audit(admin,target,"ACCOUNT_ROLE_CHANGED",null);
        }
        return account(target,false);
    }
}