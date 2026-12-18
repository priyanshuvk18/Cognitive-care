CREATE TABLE games (
    id BIGINT NOT NULL AUTO_INCREMENT,
    code VARCHAR(80) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    description VARCHAR(500) NOT NULL,
    dimension VARCHAR(2) NOT NULL,
    cognitive_skill VARCHAR(80) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
);

INSERT INTO games
(code, title, description, dimension, cognitive_skill)
VALUES
('rangoli-memory', 'Rangoli Memory',
 'Remember and recreate traditional rangoli patterns.',
 '2D', 'VISUAL_MEMORY'),

('masala-match', 'Masala Match',
 'Match cards featuring traditional Indian spices.',
 '2D', 'RECOGNITION'),

('festival-sequence', 'Festival Sequence',
 'Remember the sequence of Indian festival objects.',
 '2D', 'SEQUENTIAL_MEMORY'),

('tabla-rhythm', 'Tabla Rhythm',
 'Listen to and repeat rhythmic patterns.',
 '2D', 'AUDITORY_MEMORY'),

('village-explorer', 'Village Explorer',
 'Explore an Indian village and remember locations.',
 '3D', 'SPATIAL_MEMORY'),

('bazaar-challenge', 'Bazaar Challenge',
 'Remember shopping lists and find objects.',
 '3D', 'ATTENTION_PLANNING');

CREATE TABLE game_sessions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    session_uuid CHAR(36) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    game_id BIGINT NOT NULL,
    difficulty VARCHAR(10) NOT NULL,
    status VARCHAR(15) NOT NULL DEFAULT 'STARTED',
    score INT,
    accuracy DECIMAL(5,2),
    duration_seconds INT,
    attempts INT,
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,

    PRIMARY KEY (id),

    CONSTRAINT fk_game_session_user
        FOREIGN KEY (user_id) REFERENCES users(id),

    CONSTRAINT fk_game_session_game
        FOREIGN KEY (game_id) REFERENCES games(id),

    CONSTRAINT chk_game_difficulty
        CHECK (difficulty IN ('EASY','MEDIUM','HARD')),

    CONSTRAINT chk_game_status
        CHECK (status IN ('STARTED','COMPLETED','ABANDONED')),

    CONSTRAINT chk_game_accuracy
        CHECK (accuracy BETWEEN 0 AND 100),

    CONSTRAINT chk_game_score
        CHECK (score >= 0),

    CONSTRAINT chk_game_duration
        CHECK (duration_seconds >= 0),

    CONSTRAINT chk_game_attempts
        CHECK (attempts >= 0),

    INDEX idx_game_session_user (user_id, started_at),
    INDEX idx_game_session_game (game_id)
);