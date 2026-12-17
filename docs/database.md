# MySQL logical schema

All tables use InnoDB, utf8mb4, UUID CHAR(36) primary key `id`, created_at and updated_at UTC DATETIME(6). FK columns match PK type; U means unique; composite U applies to the entire listed index. Non-null unless marked nullable. Proposed types: counts INT UNSIGNED, duration BIGINT UNSIGNED, scores DECIMAL(12,3), accuracy DECIMAL(5,2), weights DECIMAL(8,4), flags BOOLEAN, timestamps DATETIME(6), text keys VARCHAR(191), notes/comments TEXT, JSON as indicated. Status values constrained by service and migration checks.

| Table | Fields beyond common columns | Indexes |
|---|---|---|
| users | email U, password_hash, role_id FK roles, status | email |
| roles | name U | name |
| user_profiles | user_id FK users U, display_name, timezone | user_id |
| user_preferences | user_id FK users U, language_id FK supported_languages, preferred_categories JSON, audio_enabled | user_id |
| caregiver_relationships | player_id FK users, caregiver_id FK users, status, scopes JSON, revoked_at nullable | player_id,caregiver_id U |
| games | slug U, title_key, category_id FK game_categories, dimension, active | category_id,active |
| game_categories | code U, label_key | code |
| game_difficulties | game_id FK games, level, config JSON | game_id,level U |
| game_sessions | user_id FK users, game_id FK games, difficulty_id FK game_difficulties, language_id FK supported_languages, status, seed, started_at, ended_at nullable | user_id,started_at |
| game_results | session_id FK game_sessions U, score, max_score, accuracy, correct_count, incorrect_count, attempts, hints, duration_ms | session_id |
| game_events | session_id FK game_sessions, sequence_no, event_type, payload JSON, occurred_at | session_id,sequence_no U |
| cognitive_skill_categories | code U, label_key | code |
| game_skill_mappings | game_id FK games, skill_id FK cognitive_skill_categories, weight | game_id,skill_id U |
| user_goals | user_id FK users, skill_id FK cognitive_skill_categories, target, active | user_id,skill_id U |
| performance_summaries | user_id FK users, skill_id FK cognitive_skill_categories, period_start, period_end, metrics JSON | user_id,skill_id,period_start,period_end U |
| recommendations | user_id FK users, game_id FK games, difficulty_id FK game_difficulties, model_version_id FK model_versions, rank_score, reason_code, reason_params JSON, generated_at | user_id,generated_at |
| recommendation_feedback | recommendation_id FK recommendations, user_id FK users, rating, comment nullable | recommendation_id,user_id U |
| reminders | user_id FK users, title, notes nullable, timezone, recurrence JSON, next_due_at, active | active,next_due_at |
| reminder_occurrences | reminder_id FK reminders, due_at, status, snoozed_until nullable, completed_at nullable | reminder_id,due_at U |
| notifications | user_id FK users, occurrence_id FK reminder_occurrences nullable, channel, status, read_at nullable, dedupe_key U, payload JSON | user_id,read_at |
| achievements | code U, label_key, criteria JSON | code |
| user_achievements | user_id FK users, achievement_id FK achievements, earned_at | user_id,achievement_id U |
| supported_languages | locale U, label, active | locale |
| translation_resources | language_id FK supported_languages, resource_key, value | language_id,resource_key U |
| accessibility_settings | user_id FK users U, font_scale, high_contrast, reduced_motion, game_speed, voice_enabled | user_id |
| audit_logs | actor_id FK users nullable, action, resource_type, resource_id, metadata JSON | actor_id,created_at |
| refresh_tokens | user_id FK users, token_hash U, family_id, expires_at, revoked_at nullable | user_id,family_id |
| model_versions | version U, kind, config JSON, active | version |
## Integrity and lifecycle
Restrict deletion of catalog records referenced by results; deactivate instead. Account deletion transaction removes or anonymizes dependent personal data according to retention policy. Enforce accuracy 0–100, score 0–max, nonnegative counts, valid difficulty levels, unique event sequences and one result per session. Validate that difficulty belongs to game, feedback belongs to recommendation owner, and caregiver is distinct from player. Use transactions and locking for result finalization and reminder occurrence generation. Create Flyway migrations in FK dependency order; seed catalog and locales separately from development demo data.
```mermaid
erDiagram
 roles ||--o{ users : assigns
 users ||--|| user_profiles : owns
 users ||--o{ game_sessions : plays
 games ||--o{ game_sessions : defines
 games ||--o{ game_difficulties : offers
 game_sessions ||--o| game_results : yields
 game_sessions ||--o{ game_events : records
 users ||--o{ recommendations : receives
 model_versions ||--o{ recommendations : generates
 users ||--o{ reminders : owns
 reminders ||--o{ reminder_occurrences : schedules
 reminder_occurrences ||--o{ notifications : triggers
 users ||--o{ caregiver_relationships : authorizes
```
The table inventory is the full logical schema; the diagram shows core relationships only. Physical DDL and migration execution are Phase 2 tasks.
