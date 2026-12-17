# Engineering rules

### 19. SECURITY AND PRIVACY

Implement professional security practices.

Requirements:

- BCrypt or Argon2 password hashing
- Secure JWT handling
- Refresh-token rotation
- Role-based authorization
- Input validation
- SQL injection protection
- XSS protection
- CSRF protection where applicable
- CORS configuration
- API rate limiting
- HTTPS in production
- Environment-based secrets
- Secure file uploads if supported
- Audit logging
- Data export
- Account deletion
- Privacy settings

Collect only necessary information.

Do not require sensitive medical information to play games.

User performance information must remain private.

Caregiver sharing must require explicit authorization and support revocation.

Provide clear consent and privacy explanations.

---

### 20. PERFORMANCE AND OPTIMIZATION

The platform must run smoothly on ordinary laptops and mobile devices.

Frontend:
- Lazy-loaded routes
- Code splitting
- Optimized images
- Asset caching
- Skeleton loading states
- Minimal unnecessary re-renders

2D Games:
- Optimized sprite sheets
- Proper asset lifecycle management
- Efficient input handling
- Stable frame rates

3D Games:
- Level-of-detail optimization
- Texture compression
- Geometry reuse
- Frustum culling
- Efficient lighting
- Adaptive graphics quality
- Proper resource disposal
- Optional low-graphics mode

Target smooth performance without requiring high-end hardware.

Provide graceful fallback when WebGL is unavailable.

---

### 25. IMPLEMENTATION RULES FOR THE CODING AGENT

Follow these instructions strictly.

1. Do not generate only a UI mockup.
2. Implement functional frontend and backend integration.
3. Do not fabricate AI recommendations.
4. Do not create fake gameplay scores.
5. Do not leave visible buttons without functionality.
6. Do not leave empty pages.
7. Do not use placeholder 3D scenes as finished games.
8. Do not silently skip required features.
9. Do not hardcode database credentials.
10. Do not expose sensitive information.
11. Use reusable, maintainable components.
12. Build and test each major module before proceeding.
13. Maintain clear documentation.
14. Implement responsive layouts.
15. Ensure language support works across actual game content.
16. Ensure all games produce consistent performance records.
17. Provide meaningful loading, empty, and error states.
18. Prioritize usability for older adults and users with accessibility needs.
19. Keep game interactions enjoyable and culturally respectful.
20. Do not claim medical effectiveness without appropriate evidence.

If an external asset, service, or credential is unavailable, document the limitation and implement a legitimate local alternative where possible.

---
## Conventions
TypeScript strict mode; PascalCase components, camelCase functions; Java package-by-feature and DTO validation; Python type hints and Pydantic schemas; SQL snake_case. Version API under /api/v1. Use ISO 8601 UTC, UUID identifiers, paginated lists, consistent error codes. Never log credentials or private notes. Commit one verified milestone at a time; review diffs and run tests before commit. Never edit applied Flyway migrations; add a new version. Maintain asset license manifest and translation review records.
