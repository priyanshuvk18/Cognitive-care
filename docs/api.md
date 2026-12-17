# API contracts (proposed v1)
Base /api/v1; JSON UTF-8; Bearer access token except public auth/catalog routes; refresh cookie for refresh/logout. UUID IDs, UTC ISO timestamps. List responses {items,page,size,total}; errors {code,message,fieldErrors,requestId}. Status 400 invalid, 401 unauthenticated, 403 forbidden, 404 absent, 409 conflict, 429 rate limited, 503 unavailable. Validate ownership server-side; never accept userId as authority.

| Method and route | Request / response | Access |
|---|---|---|
| POST /auth/register | email,password,displayName → user | Public |
| POST /auth/login | email,password → accessToken,user; refresh cookie | Public |
| POST /auth/refresh | cookie → accessToken, rotated cookie | Session |
| POST /auth/logout | cookie → 204 | Session |
| GET/PATCH /users/me | profile/preferences → user | Owner |
| GET/PATCH /users/me/accessibility | fontScale,highContrast,reducedMotion,gameSpeed,voiceEnabled | Owner |
| GET /games | category,dimension,page → catalog | Public |
| GET /games/{id} | → game,difficulties,instructions | Public |
| POST /game-sessions | gameId,difficultyId,locale → sessionId,seed | Player |
| POST /game-sessions/{id}/events | events[{sequence,type,payload,occurredAt}] → acceptedThrough | Owner |
| POST /game-sessions/{id}/complete | finalSequence → validated result | Owner |
| POST /game-sessions/{id}/abandon | → status | Owner |
| GET /game-sessions/me | → history | Owner |
| GET /performance/me | from,to → aggregates | Owner |
| POST /recommendations/generate | → ranked recommendations | Owner |
| GET /recommendations/me | → current recommendations | Owner |
| GET /recommendations/history | → paginated history | Owner |
| POST /recommendations/feedback | recommendationId,rating,comment → feedback | Owner |
| GET/POST /reminders | title,notes,timezone,recurrence,dueAt → reminder | Owner |
| PATCH/DELETE /reminders/{id} | changes → reminder or 204 | Owner |
| POST /reminder-occurrences/{id}/snooze | until → occurrence | Owner |
| POST /reminder-occurrences/{id}/complete | → occurrence | Owner |
| GET /notifications | → notifications | Owner |
| PATCH /notifications/{id} | read → notification | Owner |
| GET /languages | → locales | Public |
| GET /translations/{locale} | → resource map | Public |
| GET /achievements/me | → achievements | Owner |
| POST /caregivers/invitations | caregiverEmail,scopes → invitation | Player |
| POST /caregivers/{id}/accept | → relationship | Invited caregiver |
| DELETE /caregivers/{id} | → 204 revoke | Player |
| GET /caregivers/{id}/progress | → permitted aggregates | Scoped caregiver |
| POST /caregivers/{id}/reminders | reminder payload → reminder | Scoped caregiver |
| GET/PATCH /admin/users/{id} | status,role → user | Admin |
| GET/POST/PATCH /admin/games | catalog configuration (PATCH uses /{id}) | Admin |
| GET/PATCH /admin/recommendation-config | rules → config | Admin |
| GET/PATCH /admin/languages | locale config (PATCH uses /{id}) | Admin |
| GET /admin/analytics | → aggregate metrics | Admin |
| GET /admin/audit-logs | → paginated audit | Admin |
| GET /users/me/export | → private export | Owner |
| DELETE /users/me | → deletion confirmation | Owner |

## Game telemetry contract
Session result: sessionId, gameId, userId (server derived), startedAt, endedAt, status, durationMs, score, maxScore, accuracy, correctCount, incorrectCount, attempts, difficulty, hintsUsed, category, locale, optional deviceCategory. Event types START, ANSWER, HINT, PAUSE, RESUME, COMPLETE; game-specific payload validated against seed. Accuracy = correct evaluated attempts / evaluated attempts × 100; zero attempts returns null in analytics, not a fabricated score. Exclude paused time; abandoned sessions remain separate. Repeated completion returns existing result; reject inconsistent sequences. Game-specific scoring rules must be documented before implementation.
## Internal FastAPI
GET /health; GET /models/version; POST /recommendations/predict; POST /performance/analyze; POST /difficulty/suggest. Authenticate internal requests. Input: minimized history with scores, accuracy, duration, attempts, difficulty, frequency, preferences, trends, recent games, skills, goals, accessibility, candidate catalog. Output: ranked gameId, difficulty, reasonCode, reasonParams, modelVersion; analytics returns aggregates and sample counts. Proposed baseline ranking combines goal relevance, practice need, preference and novelty; normalize by game/difficulty, avoid medical labels. Cold start uses goals and beginner options. Difficulty changes only after consistent recent sessions, with manual override; thresholds configurable and tested. On timeout use deterministic backend fallback. Exact weights and OpenAPI schemas finalized with implementation.
