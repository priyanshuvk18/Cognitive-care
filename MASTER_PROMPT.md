# MASTER DEVELOPMENT PROMPT
## Cognitive Care: AI-Based Cognitive Gaming and Memory Assistance Platform

### 1. ROLE AND PROJECT OBJECTIVE

Act as a team of senior full-stack software engineers, AI/ML engineers, professional game developers, UI/UX designers, database architects, accessibility specialists, and QA engineers.

Your task is to design and develop a complete, professional, scalable, secure, and fully functional web-based application named:

**Cognitive Care — AI-Based Cognitive Gaming and Memory Assistance Platform**

**Project Vision:**

Build an intelligent, culturally inclusive cognitive gaming and memory assistance platform that helps users engage in activities targeting memory, attention, concentration, reasoning, problem-solving, processing speed, and cognitive flexibility.

The platform must combine:

- Interactive 2D cognitive games
- Immersive 3D cognitive games
- AI-driven personalized recommendations
- Memory assistance and daily reminders
- Indian cultural themes and traditional games
- Multiple Indian regional languages
- Real-time performance tracking
- Personalized cognitive activity dashboards
- Accessible and elderly-friendly interfaces
- Caregiver support with user consent
- Secure backend and MySQL database

The application must be an actual working system, not a static prototype, a UI-only demonstration, or a collection of mock features.

Do not claim that the games diagnose, prevent, or treat dementia or other cognitive disorders. Position the application as a cognitive engagement and memory assistance platform.

---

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

### 3. WEBSITE DESIGN AND USER EXPERIENCE

Create a visually impressive, professional website with an Indian cultural identity and modern healthcare-inspired aesthetics.

**Design Theme**

- Clean, welcoming, premium interface
- Soft cream, saffron, teal, royal blue, and subtle gold accents
- Modern typography with support for Indian scripts
- Carefully designed cultural illustrations
- Subtle Indian-inspired patterns
- Smooth transitions between sections
- Accessible color contrast
- Dark and light modes
- Responsive layouts
- Consistent spacing and component styling

Avoid excessive animation, distracting backgrounds, and complex navigation.

**Landing Page**

Develop a polished landing page containing:

1. Professional navigation bar
2. Animated hero section
3. Introduction to Cognitive Care
4. Interactive 2D/3D game preview
5. Cognitive skill categories
6. AI personalization explanation
7. Indian culture gaming showcase
8. Multilingual accessibility showcase
9. Memory assistance features
10. How the platform works
11. Privacy and safety information
12. FAQ section
13. Professional footer

Use subtle 3D elements and parallax effects on the landing page without sacrificing performance.

**Accessibility Requirements**

- Large readable text
- Adjustable font size
- High-contrast mode
- Large interactive buttons
- Keyboard navigation
- Screen-reader compatibility
- Audio instructions
- Optional voice guidance
- Reduced-motion setting
- Simple game controls
- Error-tolerant interactions
- Adjustable game speed
- Clear progress indicators
- Pause and resume controls
- No unnecessary time pressure
- Accessible alternatives for drag-and-drop interactions

Accessibility must be integrated into all pages and games.

---

### 4. USER ROLES AND AUTHENTICATION

Implement role-based access control for three roles.

**A. User / Player**

Users can:
- Register and log in securely
- Manage their profile
- Choose their preferred language
- Select cognitive goals
- Play 2D and 3D games
- View scores and achievements
- Receive AI recommendations
- Track performance trends
- Configure reminders
- Manage memory assistance activities
- Adjust accessibility settings
- Control caregiver access

**B. Caregiver / Family Member**

With explicit user authorization, caregivers can:
- View permitted activity summaries
- Monitor shared progress information
- Assist with reminder schedules
- Receive approved notifications
- View activity participation trends
- Suggest activities

Caregivers must not automatically receive unrestricted access to personal information.

**C. Administrator**

Administrators can:
- Manage users and permissions
- Manage game catalogs
- Manage languages and translations
- Configure game difficulty
- Review aggregated analytics
- Manage recommendation configurations
- Review system logs
- Manage notification templates
- Monitor application health

Implement secure authentication, authorization, password hashing, rate limiting, and audit logging.

---

### 5. COGNITIVE GAME LIBRARY

Create a dedicated Game Zone with separate categories:

- Memory
- Attention
- Concentration
- Logical Reasoning
- Problem Solving
- Processing Speed
- Cognitive Flexibility
- Visual Recognition
- Spatial Awareness
- Language and Word Skills

Every game must have:

- Game instructions
- Cognitive skill tags
- Language selection
- Difficulty settings
- Start, pause, resume, restart, and exit
- Score calculation
- Accuracy calculation
- Attempt tracking
- Completion time tracking
- Responsive controls
- Audio feedback settings
- Result screen
- Performance history
- AI recommendation integration

Games must use actual gameplay logic, not static screenshots or simulated scores.

---

### 6. INDIAN CULTURE-BASED 2D GAMES

Develop a rich library of 2D games inspired by Indian traditions, daily life, architecture, festivals, arts, and familiar cultural objects.

**Game 1: Indian Memory Card Match**

Cognitive Skill: Visual Memory

Create a card matching game using images such as:
- Diya
- Lotus
- Peacock
- Tabla
- Sitar
- Mango
- Elephant
- Traditional Indian art motifs

Players flip cards and match identical pairs.

Track attempts, correct matches, accuracy, and time.

**Game 2: Rangoli Pattern Recall**

Cognitive Skill: Visual Memory and Attention

Display a colorful Rangoli pattern briefly.

Hide the original pattern.

Ask the player to recreate it using colors, shapes, and positions.

Difficulty increases through pattern complexity.

**Game 3: Indian Festival Sequence**

Cognitive Skill: Sequential Memory

Show a sequence of festival-related objects, sounds, or images.

Players must reproduce the correct order.

Use themes inspired by Diwali, Holi, Pongal, Onam, Baisakhi, and other regional festivals.

**Game 4: Indian Market Memory**

Cognitive Skill: Working Memory

Display items in a traditional Indian marketplace.

Players memorize a shopping list and select the correct items.

Introduce additional items as difficulty increases.

**Game 5: Classical Music Sound Match**

Cognitive Skill: Auditory Memory

Play short original instrument sounds inspired by Indian musical traditions.

Players identify and match sounds.

Use original or properly licensed audio assets.

**Game 6: Indian Monument Puzzle**

Cognitive Skill: Spatial Reasoning

Create jigsaw and tile puzzles featuring Indian architecture and landmarks.

Provide multiple puzzle sizes.

**Game 7: Traditional Word Builder**

Cognitive Skill: Language and Reasoning

Players form words using letters.

Support Indian languages and language-specific word validation.

**Game 8: Cultural Object Recognition**

Cognitive Skill: Visual Recognition

Display a group of culturally familiar objects.

Ask players to identify a specific object or the object that differs.

**Game 9: Number and Pattern Challenge**

Cognitive Skill: Logical Reasoning

Create numerical and visual pattern-completion challenges inspired by Indian geometric designs.

**Game 10: Traditional Path Finder**

Cognitive Skill: Planning and Problem Solving

Players navigate an illustrated village, garden, or cultural setting to reach a destination.

**Game 11: Indian Food Memory**

Cognitive Skill: Memory and Recognition

Display regional Indian food images.

Ask users to remember and recognize previously displayed items.

**Game 12: Festival Color Sorting**

Cognitive Skill: Attention and Cognitive Flexibility

Players sort colors, symbols, or festival objects according to changing rules.

All games must include original artwork or appropriately licensed assets.

---

### 7. IMMERSIVE INDIAN CULTURE-BASED 3D GAMES

Create a dedicated 3D Cognitive World with fully interactive environments.

Use React Three Fiber and Three.js.

**3D Game 1: Ancient Indian Temple Memory Quest**

Cognitive Skill: Spatial Memory

Create an explorable temple-inspired environment.

Players observe a sequence of symbols, objects, and pathways.

After a short observation phase, players navigate to recall their locations.

Include:
- Third-person or first-person controls
- Touch-friendly navigation
- Cultural architecture
- Memory checkpoints
- Adjustable difficulty
- Hint system
- Performance tracking

**3D Game 2: Indian Village Memory Explorer**

Cognitive Skill: Spatial Awareness

Build an interactive Indian village environment with houses, trees, markets, and landmarks.

Players memorize object positions and identify changes.

**3D Game 3: Rangoli 3D Puzzle Studio**

Cognitive Skill: Visual-Spatial Reasoning

Players rotate and arrange 3D geometric objects to recreate a given Rangoli-inspired design.

**3D Game 4: Heritage Treasure Hunt**

Cognitive Skill: Attention and Memory

Create an Indian heritage-inspired environment.

Players observe clues, remember locations, and locate hidden objects.

**3D Game 5: Traditional Indian Market Simulator**

Cognitive Skill: Working Memory and Planning

Players explore a 3D market, remember shopping requirements, and select items in the correct order.

**3D Game 6: Indian Garden Pattern Walk**

Cognitive Skill: Sequential Memory

Players observe a path through a garden and reproduce the route.

**3D Game 7: Monument Observation Challenge**

Cognitive Skill: Attention to Detail

Players explore a 3D architectural scene.

After the observation period, they answer questions about objects and details.

**3D Game 8: Cultural Object Arrangement**

Cognitive Skill: Planning and Spatial Reasoning

Players arrange traditional objects in a 3D environment based on a reference layout.

**3D Game Requirements**

- Real-time interaction
- Smooth camera movement
- Collision detection where necessary
- Optimized geometry and textures
- Mobile-friendly controls
- Adjustable graphics quality
- Pause and resume
- Clear instructions
- Proper scoring
- Performance telemetry
- Keyboard and touch support
- 2D alternative where feasible

Avoid empty 3D scenes, nonfunctional objects, and placeholder gameplay.

---

### 8. AI PERSONALIZATION AND RECOMMENDATION ENGINE

Build an actual recommendation service that analyzes historical gameplay data.

**Required Inputs**

- Previous game scores
- Accuracy percentage
- Completion time
- Number of attempts
- Difficulty level
- Frequency of activity
- Game preferences
- Performance trends
- Recently completed activities
- Skill category performance
- User-selected goals
- Accessibility preferences

**Required Capabilities**

1. Generate personalized game recommendations.
2. Identify relative strengths and areas needing practice.
3. Suggest suitable difficulty levels.
4. Avoid excessive repetition of recently played activities.
5. Adapt to user preferences.
6. Analyze performance trends over time.
7. Recommend a balanced set of cognitive activities.
8. Generate understandable recommendation explanations.
9. Adjust recommendations when sufficient new evidence is available.
10. Handle users with no gameplay history.

**Recommendation Architecture**

Implement a hybrid recommendation engine.

Phase 1:
- Deterministic rules
- Content-based recommendations
- Weighted performance analysis
- Cold-start recommendations

Phase 2:
- Statistical trend analysis
- User preference modeling
- Difficulty adaptation
- Recommendation ranking

Phase 3:
- Optional trained ML models
- Model evaluation
- Versioning
- Drift monitoring
- Feedback-based improvement

Do not present rule-based outputs as trained ML predictions.

**Example**

A user frequently completes memory games accurately but struggles with attention tasks.

The engine may recommend:
- A beginner-friendly attention game
- A moderate memory challenge
- A short visual recognition activity

Show explanations such as:

"Recommended because you have been practicing memory activities frequently and selected attention as an area you want to improve."

Avoid medical conclusions from game scores.

**Recommendation API**

POST /api/v1/recommendations/generate

GET /api/v1/recommendations/me

GET /api/v1/recommendations/history

POST /api/v1/recommendations/feedback

All recommendations must use actual stored performance records.

---

### 9. ADAPTIVE DIFFICULTY SYSTEM

Every game must support:

- Beginner
- Easy
- Medium
- Hard
- Advanced

Difficulty can change based on:
- Recent accuracy
- Number of attempts
- Completion time relative to game-specific benchmarks
- Consistency across sessions
- User-selected difficulty
- Accessibility settings

Create a configurable adaptation algorithm.

Difficulty changes must be gradual.

Allow users to manually override recommendations.

Avoid increasing difficulty based on one unusually good performance.

Record why each automatic difficulty change occurred.

---

### 10. MEMORY ASSISTANCE MODULE

Develop a dedicated Memory Assistant section.

Features:

- Daily reminders
- Custom tasks
- Calendar events
- Important date reminders
- Routine planning
- Personal notes
- Daily activity checklist
- Recurring reminders
- Optional audio reminders
- Reminder completion history
- Caregiver-shared reminders with permission

**Memory Assistant Dashboard**

Display:
- Today's reminders
- Upcoming tasks
- Completed tasks
- Missed reminders
- Weekly routine overview
- Add Reminder button

Support:
- One-time reminders
- Daily reminders
- Weekly reminders
- Custom recurrence
- Snooze
- Mark as completed
- Edit
- Delete

Use real backend scheduling and notification infrastructure.

Browser push notifications require user permission and supported browser capabilities.

Provide in-app reminders as a reliable fallback.

---

### 11. MULTILINGUAL INDIAN LANGUAGE SUPPORT

Implement multilingual support throughout the platform.

Initial languages:

1. English
2. Hindi — हिन्दी
3. Marathi — मराठी
4. Gujarati — ગુજરાતી
5. Tamil — தமிழ்
6. Telugu — తెలుగు
7. Kannada — ಕನ್ನಡ
8. Malayalam — മലയാളം
9. Bengali — বাংলা
10. Punjabi — ਪੰਜਾਬੀ

Build an extensible localization system for additional languages.

**Localization Requirements**

- Language selector
- Persistent language preference
- Localized navigation
- Localized game instructions
- Localized notifications
- Localized reminders
- Localized dashboards
- Localized error messages
- Localized AI recommendation explanations
- Language-specific fonts
- Unicode support
- Proper date and number formatting
- Accessible audio guidance where supported

Do not use hardcoded English strings throughout components.

Store translation resources in structured locale files.

Use fallback translations when a language resource is missing.

Ensure game content, not just the interface, is localized.

Test Indian-script rendering, text wrapping, and font compatibility.

---

### 12. USER DASHBOARD

Create a modern personalized dashboard.

Include:

**Overview**
- Welcome message
- Daily activity summary
- Recommended game
- Recent activities
- Upcoming reminders
- Continue playing

**Performance**
- Total games played
- Average accuracy
- Average session duration
- Activity frequency
- Completion trends
- Cognitive skill activity breakdown

**Charts**
- Weekly performance trend
- Monthly activity chart
- Accuracy by game category
- Time spent on activities
- Difficulty progression
- Game participation frequency

**Personalization**
- Recommended activities
- Preferred game categories
- Selected goals
- Personalized difficulty suggestions

Use real database data.

Avoid fake analytics, fabricated performance statistics, or unsupported cognitive health scores.

---

### 13. GAME PERFORMANCE TRACKING

Create a standardized gameplay event and result tracking system.

Each completed game session should record:

- User ID
- Game ID
- Session ID
- Start time
- End time
- Completion status
- Duration
- Score
- Maximum possible score
- Accuracy percentage
- Correct answers
- Incorrect answers
- Number of attempts
- Difficulty level
- Hints used
- Game category
- Selected language
- Device category where appropriate

Each game must implement a consistent result interface.

Validate scores on the server where practical.

Do not trust arbitrary client-submitted scores without validation.

Allow unfinished and abandoned sessions to be represented accurately.

---

### 14. GAMIFICATION AND ENGAGEMENT

Implement optional, non-pressuring engagement features:

- Achievement badges
- Personal milestones
- Daily goals
- Weekly goals
- Game completion rewards
- Progress celebrations
- New game discovery
- Optional activity streaks

Avoid manipulative engagement patterns.

Do not penalize users for missing activity days.

Avoid competitive public leaderboards by default.

Prioritize positive engagement, autonomy, and accessibility.

---

### 15. DATABASE DESIGN — MYSQL

Create a normalized relational database.

Required tables:

1. users
2. roles
3. user_profiles
4. user_preferences
5. caregiver_relationships
6. games
7. game_categories
8. game_difficulties
9. game_sessions
10. game_results
11. game_events
12. cognitive_skill_categories
13. game_skill_mappings
14. user_goals
15. performance_summaries
16. recommendations
17. recommendation_feedback
18. reminders
19. reminder_occurrences
20. notifications
21. achievements
22. user_achievements
23. supported_languages
24. translation_resources
25. accessibility_settings
26. audit_logs
27. refresh_tokens
28. model_versions

Include:
- Primary keys
- Foreign keys
- Unique constraints
- Appropriate indexes
- Created and updated timestamps
- Data validation constraints
- Referential integrity
- Database migrations

Use Flyway to manage schema changes.

Create realistic development seed data, clearly separated from production data.

Do not display seeded performance data as genuine user activity.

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

### 18. NOTIFICATIONS AND REMINDERS

Implement:

- In-app notifications
- Browser notifications
- Optional email notifications
- Reminder scheduling
- Recurring task generation
- Notification preferences
- Read/unread status
- Snooze
- Notification history

Use Spring Scheduler for an initial implementation.

Design scheduling to prevent duplicate delivery.

Support user time zones and daylight-saving behavior.

Do not claim a notification was delivered unless delivery is confirmed.

---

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

### 21. REQUIRED PAGES

Create all necessary pages and connect them through working navigation.

Public Pages:
- Home
- About
- Features
- Games Showcase
- How It Works
- Login
- Register
- Privacy Policy
- Terms of Use

User Pages:
- Dashboard
- My Profile
- 2D Game Library
- 3D Game Library
- Individual Game Screen
- Game Results
- Performance Analytics
- AI Recommendations
- Memory Assistant
- Reminder Calendar
- Achievements
- Notifications
- Language Settings
- Accessibility Settings
- Account Settings

Caregiver Pages:
- Caregiver Dashboard
- Linked Users
- Shared Progress
- Reminder Assistance

Admin Pages:
- Admin Dashboard
- User Management
- Game Management
- Recommendation Configuration
- Language Management
- System Analytics
- Audit Logs
- System Settings

---

### 22. PROJECT FOLDER STRUCTURE

Use the following architecture:

```text
cognitive-care/
│
├── frontend/
│   ├── public/
│   │   ├── images/
│   │   ├── audio/
│   │   ├── models/
│   │   └── fonts/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── games/
│   │   │   ├── two-dimensional/
│   │   │   ├── three-dimensional/
│   │   │   ├── shared/
│   │   │   └── engine/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── stores/
│   │   ├── i18n/
│   │   ├── types/
│   │   ├── utils/
│   │   └── styles/
│   └── package.json
│
├── backend/
│   ├── src/main/java/com/cognitivecare/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── games/
│   │   ├── performance/
│   │   ├── recommendations/
│   │   ├── reminders/
│   │   ├── notifications/
│   │   ├── caregivers/
│   │   ├── localization/
│   │   ├── admin/
│   │   ├── security/
│   │   └── config/
│   ├── src/main/resources/
│   │   ├── db/migration/
│   │   └── application.yml
│   └── pom.xml
│
├── ai-service/
│   ├── app/
│   │   ├── main.py
│   │   ├── models/
│   │   ├── recommenders/
│   │   ├── analytics/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/
│   └── requirements.txt
│
├── database/
│   └── seed/
│
├── docs/
│   ├── prd.md
│   ├── architecture.md
│   ├── rules.md
│   ├── phases.md
│   ├── design.md
│   ├── memory.md
│   ├── api.md
│   └── database.md
│
├── tests/
├── docker-compose.yml
├── .env.example
└── README.md
```

---

### 23. DEVELOPMENT DOCUMENTATION

Before implementation, create:

**prd.md**
- Project vision
- User personas
- Functional requirements
- Nonfunctional requirements
- Acceptance criteria
- Success metrics

**architecture.md**
- System architecture
- Component architecture
- Data flow
- Authentication architecture
- AI integration
- Database architecture

**rules.md**
- Coding standards
- Naming conventions
- Security requirements
- API conventions
- Testing requirements
- Git workflow rules

**phases.md**
- Development milestones
- Dependencies
- Implementation sequence
- Testing checkpoints
- Completion criteria

**design.md**
- Design system
- Colors
- Typography
- Component patterns
- Responsive breakpoints
- Accessibility requirements
- Game interface guidelines

**memory.md**
- Current project status
- Completed modules
- Pending tasks
- Important technical decisions
- Known issues
- Next implementation steps

Update documentation whenever important architecture or scope decisions change.

---

### 24. DEVELOPMENT EXECUTION PLAN

Implement the project in the following order.

**Phase 1 — Planning and Architecture**
- Analyze requirements
- Create project documentation
- Define database schema
- Define API contracts
- Establish game telemetry standards

**Phase 2 — Project Setup**
- Initialize frontend
- Initialize Spring Boot
- Initialize FastAPI
- Configure MySQL
- Configure Docker
- Establish Git workflow

**Phase 3 — UI and Authentication**
- Design landing page
- Create reusable UI components
- Implement registration and login
- Implement role-based navigation
- Create profile and settings pages

**Phase 4 — 2D Gaming Engine**
- Implement shared game infrastructure
- Develop the first fully working 2D game
- Connect gameplay results to backend
- Implement additional 2D games

**Phase 5 — 3D Gaming Engine**
- Implement shared 3D scene framework
- Create one fully working 3D game
- Optimize rendering and controls
- Add remaining 3D environments

**Phase 6 — AI Personalization**
- Implement performance analytics
- Build cold-start recommendation rules
- Add recommendation ranking
- Implement adaptive difficulty
- Integrate FastAPI

**Phase 7 — Memory Assistance**
- Implement reminders
- Implement scheduling
- Implement notifications
- Build reminder calendar

**Phase 8 — Multilingual and Accessibility**
- Implement localization
- Translate core UI and games
- Add voice instructions
- Test Indian-language rendering
- Complete accessibility improvements

**Phase 9 — Dashboards and Caregiver Features**
- Build performance dashboards
- Implement charts
- Add caregiver permissions
- Create admin dashboard

**Phase 10 — Testing and Deployment**
- Unit testing
- Integration testing
- End-to-end testing
- Game testing
- Security review
- Performance optimization
- Production build
- Deployment documentation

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

### 26. ACCEPTANCE CRITERIA

The project is considered complete only when:

- Users can register, log in, and manage accounts.
- Users can play implemented 2D and 3D games.
- Gameplay interactions work correctly.
- Game scores and results are stored in MySQL.
- Performance dashboards display real records.
- AI recommendations use actual user activity.
- Difficulty adaptation operates according to defined rules.
- Users can create and manage reminders.
- Notifications function in supported environments.
- Language switching updates relevant application content.
- Accessibility settings affect the actual interface.
- Caregiver permissions are enforced.
- Admin functionality is protected by role-based authorization.
- Backend APIs are documented and tested.
- Application builds and starts successfully.
- Docker configuration supports local development.
- README includes installation and run instructions.
- Major features have automated or documented manual tests.

---

### 27. FINAL DELIVERABLES

Provide:

1. Complete frontend source code
2. Complete Spring Boot backend
3. FastAPI recommendation service
4. MySQL schema and migrations
5. Functional 2D games
6. Functional 3D games
7. Multilingual localization resources
8. AI recommendation implementation
9. Memory assistance system
10. User, caregiver, and admin dashboards
11. API documentation
12. Architecture documentation
13. Automated tests
14. Docker configuration
15. Setup instructions
16. Deployment instructions
17. Final README

---

### 28. START DEVELOPMENT NOW

Begin by inspecting the existing repository, if any.

Do not overwrite existing work without checking it.

First:

1. Generate the complete project architecture.
2. Create the required documentation files.
3. Define the MySQL database schema.
4. Establish frontend, backend, and AI service API contracts.
5. Create the initial project folder structure.
6. Configure the development environment.
7. Implement the first complete vertical slice:

   **Register/Login → Dashboard → Play Indian Memory Card Match → Save Result in MySQL → View Performance → Receive Personalized Recommendation.**

This first vertical slice must work end-to-end before expanding to other games.

After completing it, proceed through the remaining development phases systematically.

At every milestone, report:
- Features completed
- Files created or modified
- Tests performed
- Known limitations
- Next tasks

**Final Goal:**

Build Cognitive Care as a polished, culturally inspired, multilingual, AI-personalized cognitive gaming and memory assistance platform with real gameplay, reliable performance tracking, accessible interfaces, secure data management, and a professional production-style architecture.

Start with architecture and implementation. Do not stop after providing a project explanation.