# Architecture

### 2. REQUIRED TECHNOLOGY STACK

**Frontend**
- React.js with TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- React Router
- Zustand for state management
- React i18next for multilingual localization
- Recharts for performance analytics
- Lucide React icons
- Responsive, accessible UI components

**2D Game Development**
- Phaser 3
- HTML5 Canvas
- TypeScript
- Custom sprites and culturally themed game assets

**3D Game Development**
- Three.js
- React Three Fiber
- React Three Drei
- Optimized WebGL rendering
- GSAP where appropriate for animation
- Low-performance fallback mode

**Backend**
- Java 21
- Spring Boot 3
- Spring Security
- Spring Data JPA
- Hibernate
- RESTful APIs
- JWT authentication with secure refresh-token handling
- Bean Validation
- Spring Scheduler for reminders

**Database**
- MySQL 8
- Flyway database migrations
- Proper relational schema
- Indexing and foreign keys
- Transaction management

**AI/ML Module**
- Python
- FastAPI
- scikit-learn
- pandas
- NumPy
- Joblib
- Recommendation algorithms
- Explainable personalization rules
- Optional trained ML models when sufficient reliable data exists

**Development and Deployment**
- Git and GitHub
- Docker and Docker Compose
- Maven
- Vitest and React Testing Library
- JUnit and Mockito
- Playwright for end-to-end tests
- CI/CD with GitHub Actions

All modules must communicate through documented APIs.

---

### 16. BACKEND MODULES

Organize Spring Boot into modular packages.

Required modules:

- Authentication
- User Management
- Roles and Permissions
- Game Catalog
- Game Sessions
- Performance Analytics
- Recommendations
- Memory Assistance
- Notifications
- Localization
- Caregiver Access
- Administration
- Audit and Security

Use layered architecture:

Controller → Service → Repository → Database

Include:
- DTOs
- Validation
- Global exception handling
- Consistent API responses
- Pagination
- Filtering
- Structured logging
- API documentation with OpenAPI/Swagger
- Proper HTTP status codes
- Transaction boundaries
- Integration tests

---

### 17. AI SERVICE INTEGRATION

Create a separate FastAPI service.

Example endpoints:

GET /health

POST /recommendations/predict

POST /performance/analyze

POST /difficulty/suggest

GET /models/version

The Spring Boot backend communicates with FastAPI through internal service APIs.

The frontend must not directly access protected AI service endpoints.

Include:
- Request validation
- Service authentication
- Timeouts
- Retry policy
- Safe fallback recommendations
- Structured error handling
- Model version tracking

If the AI service becomes unavailable, the platform must still allow gameplay and store performance records.

---
## Service boundaries
```mermaid
flowchart TD
 UI[React Vite UI and game engines] -->|HTTPS REST| API[Spring Boot]
 API -->|JPA Flyway| DB[(MySQL 8)]
 API -->|Authenticated internal HTTP| AI[FastAPI]
 API --> S[Scheduler and notification delivery]
```
Local proposed ports: frontend 5173, API 8080, AI 8000, MySQL 3306. In Compose use service DNS; avoid publishing AI and database ports in production. Spring owns persistence; AI receives minimized feature snapshots, not database credentials. Use UTC timestamps and user IANA timezone for scheduling.
## Authentication flow
Register with validated email and hashed password; login returns short-lived access token and rotated refresh cookie (HttpOnly, Secure in production, SameSite). Store access token in memory. Refresh and logout enforce origin/CSRF controls; revoke refresh token family on reuse. Authorize every resource by owner or active scoped consent.
## Game flow
Server creates session and challenge seed; client renders game and sends ordered events; server validates event sequence and computes or checks score; transaction finalizes result once; analytics and recommendation features read committed results. AI failure does not roll back results.
## Deployment and failure handling
Use separate Docker images, health checks, bounded AI timeout and fallback rules. Flyway runs before API readiness. Back up database and test restoration. No secrets in frontend bundles. Record request IDs without tokens or private notes.
