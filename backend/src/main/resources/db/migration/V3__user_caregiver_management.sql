ALTER TABLE users ADD COLUMN auth_version BIGINT NOT NULL DEFAULT 0;
CREATE TABLE user_preferences (
 user_id BIGINT PRIMARY KEY,
 font_scale DECIMAL(3,2) NOT NULL DEFAULT 1.00,
 high_contrast BOOLEAN NOT NULL DEFAULT FALSE,
 reduced_motion BOOLEAN NOT NULL DEFAULT FALSE,
 audio_enabled BOOLEAN NOT NULL DEFAULT TRUE,
 timezone VARCHAR(80) NOT NULL DEFAULT 'Asia/Kolkata',
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_preferences_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT chk_preferences_font CHECK(font_scale BETWEEN 1.00 AND 2.00)
);
CREATE TABLE caregiver_relationships (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 player_id BIGINT NOT NULL,
 caregiver_id BIGINT NOT NULL,
 status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
 scope VARCHAR(30) NOT NULL DEFAULT 'VIEW_PROFILE',
 invitation_expires_at TIMESTAMP NOT NULL,
 consented_at TIMESTAMP NULL,
 revoked_at TIMESTAMP NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_link_player FOREIGN KEY(player_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_link_caregiver FOREIGN KEY(caregiver_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT uq_link_pair UNIQUE(player_id,caregiver_id),
 CONSTRAINT chk_link_distinct CHECK(player_id <> caregiver_id),
 CONSTRAINT chk_link_status CHECK(status IN ('PENDING','ACTIVE','REVOKED')),
 CONSTRAINT chk_link_scope CHECK(scope='VIEW_PROFILE'),
 INDEX idx_link_caregiver(caregiver_id,status)
);
CREATE TABLE audit_logs (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 actor_id BIGINT NOT NULL,
 target_id BIGINT NULL,
 action VARCHAR(60) NOT NULL,
 relationship_id BIGINT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_audit_actor(actor_id,created_at),
 INDEX idx_audit_target(target_id,created_at)
);