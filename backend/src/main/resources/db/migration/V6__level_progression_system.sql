
-- V6: Advanced level progression system

-- 1. Expand supported difficulty tiers.
ALTER TABLE game_sessions
    DROP CHECK chk_game_difficulty;

ALTER TABLE game_sessions
    MODIFY COLUMN difficulty VARCHAR(10) NOT NULL;

ALTER TABLE game_sessions
    ADD CONSTRAINT chk_game_difficulty
    CHECK (difficulty IN (
        'BEGINNER', 'EASY', 'MEDIUM', 'HARD', 'EXPERT'
    ));

-- 2. Define levels for all six games.
CREATE TABLE game_levels (
    id BIGINT NOT NULL AUTO_INCREMENT,
    game_id BIGINT NOT NULL,
    level_number INT NOT NULL,
    difficulty VARCHAR(10) NOT NULL,
    challenge_length INT NOT NULL,
    preview_seconds INT NOT NULL,
    xp_reward INT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_game_level (game_id, level_number),
    CONSTRAINT fk_level_game
        FOREIGN KEY (game_id) REFERENCES games(id),
    CONSTRAINT chk_level_number
        CHECK (level_number BETWEEN 1 AND 30),
    CONSTRAINT chk_level_difficulty
        CHECK (difficulty IN (
            'BEGINNER', 'EASY', 'MEDIUM', 'HARD', 'EXPERT'
        )),
    CONSTRAINT chk_level_challenge
        CHECK (challenge_length BETWEEN 3 AND 20),
    CONSTRAINT chk_level_preview
        CHECK (preview_seconds BETWEEN 2 AND 15),
    CONSTRAINT chk_level_xp
        CHECK (xp_reward > 0)
);

-- Generate 30 levels for every game.
-- Only the two currently implemented games are active.
INSERT INTO game_levels (
    game_id,
    level_number,
    difficulty,
    challenge_length,
    preview_seconds,
    xp_reward,
    is_active
)
SELECT
    g.id,
    n.level_number,
    CASE
        WHEN n.level_number <= 6 THEN 'BEGINNER'
        WHEN n.level_number <= 12 THEN 'EASY'
        WHEN n.level_number <= 18 THEN 'MEDIUM'
        WHEN n.level_number <= 24 THEN 'HARD'
        ELSE 'EXPERT'
    END,
    LEAST(12, 3 + FLOOR((n.level_number - 1) / 3)),
    CASE
        WHEN n.level_number <= 6 THEN 8
        WHEN n.level_number <= 12 THEN 7
        WHEN n.level_number <= 18 THEN 6
        WHEN n.level_number <= 24 THEN 5
        ELSE 4
    END,
    20 + (n.level_number * 5),
    CASE
        WHEN g.code IN ('rangoli-memory', 'festival-sequence')
            THEN TRUE
        ELSE FALSE
    END
FROM games g
CROSS JOIN (
    SELECT 1 AS level_number UNION ALL SELECT 2
    UNION ALL SELECT 3 UNION ALL SELECT 4
    UNION ALL SELECT 5 UNION ALL SELECT 6
    UNION ALL SELECT 7 UNION ALL SELECT 8
    UNION ALL SELECT 9 UNION ALL SELECT 10
    UNION ALL SELECT 11 UNION ALL SELECT 12
    UNION ALL SELECT 13 UNION ALL SELECT 14
    UNION ALL SELECT 15 UNION ALL SELECT 16
    UNION ALL SELECT 17 UNION ALL SELECT 18
    UNION ALL SELECT 19 UNION ALL SELECT 20
    UNION ALL SELECT 21 UNION ALL SELECT 22
    UNION ALL SELECT 23 UNION ALL SELECT 24
    UNION ALL SELECT 25 UNION ALL SELECT 26
    UNION ALL SELECT 27 UNION ALL SELECT 28
    UNION ALL SELECT 29 UNION ALL SELECT 30
) n
WHERE g.enabled = TRUE;

-- 3. Store each user's progress separately for each game.
CREATE TABLE user_game_progress (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    game_id BIGINT NOT NULL,
    current_level INT NOT NULL DEFAULT 1,
    total_xp BIGINT NOT NULL DEFAULT 0,
    total_stars INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_game_progress (user_id, game_id),
    CONSTRAINT fk_progress_user
        FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_progress_game
        FOREIGN KEY (game_id) REFERENCES games(id),
    CONSTRAINT chk_progress_level
        CHECK (current_level BETWEEN 1 AND 30),
    CONSTRAINT chk_progress_xp
        CHECK (total_xp >= 0),
    CONSTRAINT chk_progress_stars
        CHECK (total_stars >= 0)
);

-- 4. Link new sessions to a level.
-- Existing sessions remain unchanged because this is nullable.
ALTER TABLE game_sessions
    ADD COLUMN level_id BIGINT NULL,
    ADD KEY idx_game_session_level (level_id),
    ADD CONSTRAINT fk_game_session_level
        FOREIGN KEY (level_id) REFERENCES game_levels(id);

-- 5. Store verified level completions.
CREATE TABLE user_level_completions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    game_id BIGINT NOT NULL,
    level_id BIGINT NOT NULL,
    session_id BIGINT NOT NULL,
    score INT NOT NULL,
    accuracy DECIMAL(5,2) NOT NULL,
    duration_seconds INT NOT NULL,
    stars INT NOT NULL,
    xp_earned INT NOT NULL,
    completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_level_completion_session (session_id),
    UNIQUE KEY uk_user_level_completion (user_id, level_id),
    KEY idx_user_completion (user_id, completed_at),
    CONSTRAINT fk_completion_user
        FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_completion_game
        FOREIGN KEY (game_id) REFERENCES games(id),
    CONSTRAINT fk_completion_level
        FOREIGN KEY (level_id) REFERENCES game_levels(id),
    CONSTRAINT fk_completion_session
        FOREIGN KEY (session_id) REFERENCES game_sessions(id),
    CONSTRAINT chk_completion_stars
        CHECK (stars BETWEEN 1 AND 3),
    CONSTRAINT chk_completion_accuracy
        CHECK (accuracy BETWEEN 0 AND 100),
    CONSTRAINT chk_completion_xp
        CHECK (xp_earned >= 0)
);

-- 6. Achievement definitions.
CREATE TABLE achievements (
    id BIGINT NOT NULL AUTO_INCREMENT,
    code VARCHAR(80) NOT NULL,
    title VARCHAR(150) NOT NULL,
    description VARCHAR(500) NOT NULL,
    icon VARCHAR(80) NOT NULL,
    xp_reward INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uk_achievement_code (code)
);

CREATE TABLE user_achievements (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    achievement_id BIGINT NOT NULL,
    earned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_achievement (user_id, achievement_id),
    CONSTRAINT fk_user_achievement_user
        FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_user_achievement_definition
        FOREIGN KEY (achievement_id) REFERENCES achievements(id)
);

INSERT INTO achievements
    (code, title, description, icon, xp_reward)
VALUES
    ('FIRST_VICTORY', 'First Victory',
     'Complete your first cognitive game level.', 'trophy', 50),
    ('PERFECT_MEMORY', 'Perfect Memory',
     'Complete a level with 100% accuracy.', 'brain', 100),
    ('FIVE_LEVELS', 'Getting Stronger',
     'Complete five different game levels.', 'star', 100),
    ('TEN_LEVELS', 'Memory Champion',
     'Complete ten different game levels.', 'medal', 200),
    ('THREE_STAR', 'Three-Star Performer',
     'Earn three stars on a level.', 'award', 75);
