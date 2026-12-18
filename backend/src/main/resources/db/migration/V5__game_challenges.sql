ALTER TABLE game_sessions
    ADD COLUMN challenge VARCHAR(500) NULL,
    ADD COLUMN submitted_answer VARCHAR(500) NULL;