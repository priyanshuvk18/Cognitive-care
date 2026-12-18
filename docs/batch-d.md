# Batch D â€” User, Caregiver and Admin Management

Applies to the committed Batch B backend (Java 21, Spring Boot 4.2.0, MySQL, JWT resource server). Run the installer from the repository root. It does not change V1, V2, pom.xml or datasource secrets. V3 adds user preferences, consent relationships, audit records, and a user authentication version. It invalidates access tokens issued before this upgrade; sign in again. Keep the JWT signing secret stable during local testing. A password change or admin role/status change invalidates existing access tokens on subsequent requests and revokes all refresh tokens for that account.

## API (Bearer access token required)

| Method | Path under /api/v1 | Payload / purpose |
|---|---|---|
| GET | /users/me | Own profile |
| PATCH | /users/me | fullName and/or preferredLanguage |
| PUT | /users/me/password | currentPassword, newPassword (12â€“72 characters, max 72 UTF-8 bytes); 204; re-login |
| GET | /users/me/preferences | Defaults if not saved |
| PUT | /users/me/preferences | fontScale (1â€“2), highContrast, reducedMotion, audioEnabled, timezone |
| POST | /caregivers/invitations | caregiverEmail; registered, enabled CAREGIVER only |
| POST | /caregivers/invitations/accept | invitationId; exact invited caregiver only |
| GET | /caregivers/links | Own incoming/outgoing links (up to 200, newest first) |
| GET | /caregivers/users | Active scoped linked profiles (up to 200) |
| GET | /caregivers/users/{playerId} | One linked profile; 404 without consent |
| DELETE | /caregivers/links/{linkId} | Either party can revoke; 204 |
| GET | /admin/users?page=0&size=20 | Admin-only paginated accounts |
| PATCH | /admin/users/{userId}/status | enabled: boolean |
| PATCH | /admin/users/{userId}/role | role: USER or CAREGIVER |

Preferences locale codes (profile preferredLanguage): en, hi, mr, gu, ta, te, kn, ml, bn, pa. They are stored now; translations will come later. Invitations expire in seven days, acceptance is consent-bound and targeted, and revocation removes profile access. Only VIEW_PROFILE is implemented; game progress and reminders must enforce their own explicitly granted scopes in later batches. Former caregivers cannot see revoked incoming relationships through the link list. Admins cannot change their own or other admins' role or activation via the API. Account deactivation revokes relationships; demotion revokes outgoing caregiver access. The public registration route remains USER-only. The first administrator must be explicitly provisioned by the database owner, not by a public endpoint.

## Optional admin bootstrap (developer database only)

Register a dedicated administrator account through /api/v1/auth/register using a strong unique password through your own local client. Do not share it. In a MySQL administrator session connected to cognitive_care, confirm the exact account email and ID. Then update only that dedicated enabled USER account:
```sql
START TRANSACTION;
UPDATE users SET role='ADMIN',auth_version=auth_version+1 WHERE id=<CONFIRMED_ID> AND email='<CONFIRMED_EMAIL>' AND role='USER' AND enabled=TRUE;
SELECT ROW_COUNT(); -- confirm exactly one row; otherwise ROLLBACK
UPDATE refresh_tokens SET revoked_at=CURRENT_TIMESTAMP WHERE user_id=<CONFIRMED_ID> AND revoked_at IS NULL;
COMMIT;
```
Replace placeholders with the confirmed local test account. Do not execute against a production database or a different account. Sign in again. Use the administrator API to grant CAREGIVER to an explicitly chosen existing USER. Do not publish the admin credentials.

## Verification (local dev only)

From backend, set JWT_SECRET and datasource environment variables privately; run .\mvnw.cmd clean test, then .\mvnw.cmd spring-boot:run (stop the old application process first). From project root in a different terminal:
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\batch-d-smoke.ps1
# Optional: use an explicitly provisioned developer admin for positive caregiver/admin tests
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\batch-d-smoke.ps1 -IncludeAdmin
```
Smoke tests create uniquely named synthetic example.com accounts, alter only those accounts, and leave them in the developer database. They do not use real data or perform destructive cleanup. The script reports only HTTP checks and response assertions, not secrets. Run against localhost only. Full admin/caregiver positive-path, concurrency and security regression tests still need verification. Production rate limiting, browser HttpOnly refresh-cookie + CSRF design, TLS, and consent for progress/reminders remain pending. No medical diagnosis or therapeutic claims are made.

Reference: Spring Security JWT resource server customization and Spring JDBC template documentation:
https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html
https://docs.spring.io/spring-framework/reference/data-access/jdbc/core.html