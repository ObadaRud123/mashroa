# Story Generator — AI Illustrated Stories Platform

## Graduation Project Presentation

---

# Table of Contents

1. [Introduction](#1-introduction)
2. [Project Problem (Problem Statement)](#2-project-problem-problem-statement)
3. [Project Objectives](#3-project-objectives)
4. [Proposed Solution / Project Idea](#4-proposed-solution--project-idea)
5. [System Overview / Components](#5-system-overview--components)
6. [Analysis Phase](#6-analysis-phase)
7. [Use Case Diagrams](#7-use-case-diagrams)
8. [Planning Phase](#8-planning-phase)
9. [Design Phase](#9-design-phase)
10. [Implementation](#10-implementation)
11. [Testing](#11-testing)
12. [Results / Screenshots](#12-results--screenshots)
13. [Future Work](#13-future-work)
14. [Conclusion](#14-conclusion)
15. [Thank You / Q&A](#15-thank-you--qa)

---

# 1. Introduction

**Project Title:** Story Generator — AI Illustrated Stories Platform

**Brief Description:** A full-stack web application that combines artificial intelligence (OpenAI for text generation and Stable Diffusion for image generation) to create illustrated stories from user ideas. The system supports both English and Arabic languages with full RTL layout for Arabic.

**Project Type:** Graduation / Capstone Project

---

# 2. Project Problem (Problem Statement)

## 2.1 What Issue Are You Solving?

**Problem:** Creating illustrated stories manually is time-consuming, requires both writing and drawing skills, and is difficult for people who lack creative talent or time. Existing tools either:
- Separate text creation from image generation
- Do not support Arabic content properly
- Lack character consistency across illustrations
- Require multiple tools and manual steps

**Specific Issues:**
- **Time:** Writing a story and drawing illustrations takes hours or days
- **Skill:** Users need both writing and artistic abilities
- **Consistency:** Keeping characters visually consistent across multiple scenes is difficult
- **Language:** Arabic content creators often lack tools with proper RTL support
- **Accessibility:** Professional illustration tools are expensive and complex

## 2.2 Why Is It Important?

- **Education:** Teachers and parents need quick, personalized illustrated stories for children
- **Content Creation:** Writers and storytellers can prototype ideas faster
- **Accessibility:** Anyone can create stories without specialized skills
- **Cultural:** Arabic-speaking users deserve tools that support their language natively
- **Digital:** AI adoption in creative workflows is growing; this project demonstrates practical AI integration

## 2.3 Who Suffers from This Problem?

| Stakeholder | Pain Point |
|-------------|------------|
| **Parents** | Struggle to create bedtime stories for children; lack time and creativity |
| **Teachers** | Need customized illustrated stories for lessons; manual creation is time-consuming |
| **Writers** | Need visual mockups for ideas; illustration is expensive to outsource |
| **Students** | Want to practice storytelling but lack drawing skills |
| **Content Creators** | Need quick, coherent illustrated content for social media or presentations |
| **Arabic-speaking Users** | Few tools support Arabic content creation with proper RTL layout |

## 2.4 What Happens If No Solution Exists?

- Users continue to spend excessive time creating stories manually
- People without artistic skills are excluded from creating illustrated content
- Arabic content remains underserved in AI-powered creative tools
- Education and entertainment sectors miss opportunities for personalized, engaging content
- Inefficiency and high costs persist for anyone needing illustrated stories

---

# 3. Project Objectives

## Primary Objectives

1. **Automate Story Creation** — Use AI to generate coherent story text from user ideas
2. **Automate Illustration** — Generate scene images using AI without manual drawing
3. **Support Bilingual Use** — Full support for English and Arabic (including RTL)
4. **Provide User Management** — Secure accounts so each user owns their stories
5. **Maintain Character Consistency** — Keep characters visually consistent across scenes

## Secondary Objectives

6. **Improve Efficiency** — Reduce time from idea to finished story from hours to minutes
7. **Reduce Errors** — Validate input and handle AI failures gracefully (fallback generator)
8. **Save Cost** — Avoid manual illustration or hiring designers
9. **Provide Flexibility** — Allow users to edit, regenerate, accept, or reject scenes
10. **Enable Export** — Allow users to export stories as PDF

---

# 4. Proposed Solution / Project Idea

## 4.1 What Is Your System/App?

**Story Generator** is a web application that:
- Accepts a story idea, setting, style, and optional character descriptions from the user
- Uses OpenAI to generate the story text (divided into scenes)
- Uses Stable Diffusion to generate an illustration for each scene
- Displays the complete illustrated story with the ability to edit, regenerate, or export

## 4.2 What Does It Do?

| Feature | Description |
|---------|-------------|
| User Registration & Login | Secure accounts with JWT authentication |
| Create Story | User enters title, idea, setting, style, language, characters; generates story + images |
| View Stories | List all user stories; view with scenes and images |
| Edit Story | Update title, idea, setting, style, characters |
| Edit Scenes | Regenerate images; accept or reject scenes |
| Export to PDF | Download story as PDF document |
| Language Toggle | Switch between English and Arabic |

## 4.3 Who Are the Users?

| User Type | Role |
|-----------|------|
| **Guest** | Can view landing page; must register to use the app |
| **Registered User** | Can create, view, edit, delete stories; export to PDF |
| **Admin** (Future) | Could manage users, reports, system settings |

## 4.4 What Makes It Special?

- **AI-Powered:** Combines OpenAI (text) and Stable Diffusion (images) in one flow
- **Bilingual:** Full English and Arabic support with RTL layout
- **Fallback:** Local fallback story generator when OpenAI quota is exceeded
- **Character Consistency:** Character descriptions in prompts for consistent visuals
- **Responsive:** Works on desktop and mobile
- **Modern Stack:** Next.js, FastAPI, MongoDB, Docker

---

# 5. System Overview / Components

## 5.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER (Browser)                            │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                            │
│  • Landing Page  • Dashboard  • Create Story  • View/Edit Story   │
│  • Registration  • Login  • Language Switcher (EN/AR)            │
└───────────────────────────────┬─────────────────────────────────┘
                                │ HTTP / REST API
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (FastAPI)                             │
│  • Auth API  • Story API  • Scene API  • Static Files (/uploads)  │
└───────┬───────────────────────┬─────────────────────────────────┘
        │                         │
        ▼                         ▼
┌───────────────┐         ┌───────────────────────────────────────┐
│   MongoDB     │         │         EXTERNAL APIs                 │
│  • users      │         │  • OpenAI (Story Text)                 │
│  • stories    │         │  • Stable Diffusion (Images)           │
│  • scenes     │         └───────────────────────────────────────┘
│  • characters │
└───────────────┘
```

## 5.2 Components Summary

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Website / Web App** | Next.js 14, React, TypeScript | User interface; all pages and interactions |
| **Backend Server** | FastAPI, Python 3.11 | Business logic; API endpoints; AI orchestration |
| **Database** | MongoDB | Store users, stories, scenes, characters |
| **Cache** | Redis | Reserved for future async jobs (Celery) |
| **AI Integrations** | OpenAI API, Stable Diffusion API | External services for text and image generation |
| **Storage** | Local filesystem | Uploaded/generated images |

---

# 6. Analysis Phase

## 6.1 Requirement Analysis

### a) Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR1 | User shall be able to register with email, username, password | High |
| FR2 | User shall be able to login and receive access token | High |
| FR3 | User shall be able to create a story with title, idea, setting, style, language | High |
| FR4 | User shall be able to add character descriptions (name, appearance, personality) | High |
| FR5 | System shall generate story text using AI (OpenAI) | High |
| FR6 | System shall generate scene images using AI (Stable Diffusion) | High |
| FR7 | User shall be able to view all their stories in a dashboard | High |
| FR8 | User shall be able to view a single story with all scenes and images | High |
| FR9 | User shall be able to edit story metadata and characters | High |
| FR10 | User shall be able to delete a story | High |
| FR11 | User shall be able to regenerate images for specific scenes | High |
| FR12 | User shall be able to accept or reject scene images | High |
| FR13 | User shall be able to export story to PDF | Medium |
| FR14 | User shall be able to switch between English and Arabic | High |
| FR15 | System shall display content in RTL when Arabic is selected | High |

### b) Non-Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR1 | System shall be responsive (web and mobile) | High |
| NFR2 | Passwords shall be hashed with bcrypt | High |
| NFR3 | API shall use JWT for authentication | High |
| NFR4 | System shall validate all inputs (Pydantic) | High |
| NFR5 | System shall sanitize prompts to prevent injection | High |
| NFR6 | System shall handle OpenAI quota errors (fallback) | High |
| NFR7 | System shall support CORS for frontend origins | Medium |
| NFR8 | API responses shall be consistent (JSON) | Medium |


## 6.2 Stakeholders / Actors

| Actor | Description | Actions |
|-------|-------------|---------|
| **Guest** | Unauthenticated visitor | View landing page; navigate to register/login |
| **User** | Registered user | Register, login, create/edit/delete stories, view stories, export PDF |
| **System** | Backend + AI services | Generate story text, generate images, store data |

---

# 7. Use Case Diagrams

## 7.1 Use Case List

| Use Case | Actor | Description |
|----------|-------|-------------|
| UC1: Register | Guest | Create new account with email, username, password |
| UC2: Login | Guest | Authenticate and receive JWT |
| UC3: Logout | User | Clear session and redirect to home |
| UC4: Create Story | User | Enter idea, setting, style, characters; generate story |
| UC5: View Stories | User | See list of all own stories |
| UC6: View Story | User | See single story with scenes and images |
| UC7: Edit Story | User | Update title, idea, setting, style, characters |
| UC8: Delete Story | User | Remove story and all associated data |
| UC9: Generate Scene Image | User | Generate or regenerate image for a scene |
| UC10: Accept Scene | User | Mark scene as accepted |
| UC11: Reject Scene | User | Mark scene as rejected |
| UC12: Export to PDF | User | Download story as PDF |
| UC13: Switch Language | User | Toggle between English and Arabic |

## 7.2 Use Case Diagram (Text Representation)

```
                    ┌─────────────────────────────────────┐
                    │         Story Generator System       │
                    └─────────────────────────────────────┘
                                         │
    Guest ────────────────► Register     │
    Guest ────────────────► Login        │
                                         │
    User ─────────────────► Create Story │
    User ─────────────────► View Stories│
    User ─────────────────► View Story  │
    User ─────────────────► Edit Story │
    User ─────────────────► Delete Story│
    User ─────────────────► Generate Image│
    User ─────────────────► Accept Scene│
    User ─────────────────► Reject Scene│
    User ─────────────────► Export PDF  │
    User ─────────────────► Switch Language│
```

---

# 8. Planning Phase

## 8.1 Development Methodology

**Methodology:** Agile

**Reasoning:**
- Iterative development with small deliverables
- Flexibility to adjust requirements and features
- Regular feedback from testing and demo
- Focus on working software over documentation

**Sprints:** (Example structure)
- Sprint 1: Setup project, backend, database, auth
- Sprint 2: Story creation, AI integration (OpenAI)
- Sprint 3: Image generation (Stable Diffusion)

## 8.2 Gantt Chart

| Phase | Task | Weeks 1–2 | Weeks 3–4 | Weeks 5–6 | Weeks 7–8 |
|-------|------|-----------|-----------|-----------|-----------|
| **Planning** | Requirements, design | ████████ | | | |
| **Design** | Database, UI mockups | | ████████ | | |
| **Backend** | Auth, models, API | | ████████ | ████ | |
| **Backend** | AI integration | | | ████████ | ████ |
| **Frontend** | Pages, components | | | ████████ | ████████ |
| **Frontend** | i18n, PDF export | | | | ████████ |
| **Testing** | Manual, integration | | | | ████████ |
| **Documentation** | README, report | | | | ████████ |

---

# 9. Design Phase

## 9.1 Database Design

### a) ER Diagram (Entity-Relationship)

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│    User     │         │   Story     │         │   Scene     │
├─────────────┤         ├─────────────┤         ├─────────────┤
│ id          │───┐     │ id          │───┐     │ id          │
│ email       │   │     │ user_id     │◄──┘     │ story_id    │
│ username    │   │     │ title       │         │ scene_number│
│ hashed_pwd  │   │     │ idea        │     ┌───│ title       │
│ full_name   │   │     │ setting     │     │   │ text        │
│ is_active   │   │     │ style       │     │   │ image_url   │
│ created_at  │   │     │ language    │     │   │ prompt      │
│ updated_at  │   │     │ characters[]│     │   │ accepted    │
└─────────────┘   │     │ scenes[]    │     │   │ created_at  │
                  │     │ status      │     │   │ updated_at  │
                  │     │ created_at  │     │   └─────────────┘
                  │     │ updated_at  │     │
                  └────►│             │     │   ┌─────────────────────────────────┐
                        └─────────────┘     │   │         CharacterProfile        │
                                │           │   ├─────────────────────────────────┤
                                │           │   │ id                              │
                                │           │   │ story_id                         │
                                │           └──►│ name                             │
                                │               │ description                      │
                                │               │ appearance (hair, clothes, etc.) │
                                │               │ personality                      │
                                │               │ created_at                       │
                                │               └─────────────────────────────────┘
                                │
                                │               ┌─────────────────────────────────┐
                                │               │         ImageMetadata           │
                                │               ├─────────────────────────────────┤
                                └──────────────►│ id                              │
                                                │ scene_id                         │
                                                │ image_url                        │
                                                │ prompt                           │
                                                │ generation_params                │
                                                │ status                           │
                                                │ created_at                       │
                                                └─────────────────────────────────┘
```

### b) Tables & Relationships

| Table | Primary Key | Foreign Keys | Relationships |
|-------|-------------|--------------|---------------|
| **users** | id | — | 1 User → N Stories |
| **stories** | id | user_id | N Stories → 1 User; 1 Story → N Scenes; 1 Story → N CharacterProfiles |
| **scenes** | id | story_id | N Scenes → 1 Story |
| **character_profiles** | id | story_id | N CharacterProfiles → 1 Story |
| **image_metadata** | id | scene_id | 1 ImageMetadata → 1 Scene |

---

## 9.2 UI / UX Mockups

### Screens Overview

| Screen | Route | Purpose |
|--------|-------|---------|
| **Landing** | `/` | Hero, features, login/register links |
| **Login** | `/auth/login` | Email, password form |
| **Register** | `/auth/register` | Email, username, password, full name |
| **Dashboard** | `/dashboard` | List of stories with thumbnails; create/edit/delete |
| **Create Story** | `/story/create` | Form: title, idea, setting, style, language, characters |
| **View Story** | `/story/[id]` | Scenes with text and images; generate/accept/reject; export PDF |
| **Edit Story** | `/story/[id]/edit` | Edit title, idea, setting, style, characters |

### Layout / Components

- **Navbar:** Logo, Dashboard, Create, Language switcher, Login/Register or User + Logout
- **Cards:** Story cards with image, title, status, idea preview, actions
- **Forms:** Consistent styling with labels, validation, loading states
- **Toast:** Success/error notifications (react-hot-toast)

---

# 10. Implementation

## 10.1 Technologies Used

| Layer | Technology | Version |
|-------|------------|---------|
| **Frontend (UI)** | Next.js | 14.0.4 |
| **Frontend (Language)** | TypeScript | 5.3.3 |
| **Frontend (UI Library)** | React | 18.2.0 |
| **Frontend (Styling)** | Tailwind CSS | 3.3.6 |
| **Frontend (State)** | Zustand | 4.4.7 |
| **Frontend (i18n)** | next-intl | 3.3.0 |
| **Frontend (HTTP)** | Axios | 1.6.2 |
| **Frontend (PDF)** | jspdf, html2canvas | 4.0.0, 1.4.1 |
| **Backend (Framework)** | FastAPI | 0.104.1 |
| **Backend (Runtime)** | Python | 3.11 |
| **Backend (Server)** | Uvicorn | 0.24.0 |
| **Database** | MongoDB | 7.0 |
| **Database (ORM)** | Beanie (Motor) | 1.23.6 |
| **Auth (Backend)** | python-jose, passlib, bcrypt | — |
| **AI (Text)** | OpenAI API | — |
| **AI (Image)** | Stable Diffusion (Stability AI) | — |
| **Cache** | Redis | 7.0 |
| **Tools** | Git, Docker, Docker Compose | — |

---

# 11. Testing

## 11.1 Unit Testing

- **Backend:** Service layer logic (e.g., StoryService, SceneService); validation logic
- **Tools:** pytest
- **Coverage:** Core business logic and utilities

## 11.2 Integration Testing

- **Backend:** API endpoints (auth, story, scene); database operations
- **Tools:** pytest with TestClient; Motor in-memory or test DB
- **Coverage:** Full request-response cycle

## 11.3 System Testing

- **Manual:** User flows (register → login → create story → view → edit → export)
- **Browser:** Chrome, Firefox, Safari; mobile viewport
- **Scenarios:** Happy path, error handling (invalid input, API failures)

## 11.4 Testing Results / Percentages

| Test Type | Status | Notes |
|-----------|--------|-------|
| Unit Tests | Implemented | pytest for backend services |
| Integration Tests | Implemented | API endpoint tests |
| Manual / E2E | Performed | Full user flows verified |
| Responsive | Passed | Mobile and desktop tested |

*Note: Exact coverage percentages can be added after running pytest with coverage.*

---

# 12. Results / Screenshots

## 12.1 Key Screens to Show

| Screen | What to Show |
|--------|--------------|
| **Landing Page** | Hero section, feature cards, login/register buttons |
| **Dashboard** | Story cards with thumbnails, status badges, actions |
| **Create Story** | Form with title, idea, setting, style, language, characters |
| **View Story** | Scenes with text and images; generate/accept/reject buttons |
| **Arabic Mode** | RTL layout, Arabic text, language switcher |
| **Export PDF** | Downloaded PDF with story content |

## 12.2 Features in Action

- **Story Generation:** Enter idea → generate → see story with images
- **Character Consistency:** Add character with appearance → see consistent visuals across scenes
- **Regenerate:** Reject scene → regenerate → new image
- **Language Switch:** Toggle EN/AR → layout and content update

---

# 13. Future Work

## 13.1 Planned Improvements

| Area | Improvement |
|------|-------------|
| **Performance** | Async image generation (Celery + Redis); background jobs |
| **AI** | Fine-tuned models; better character consistency; style transfer |
| **Features** | Story templates; collaborative editing; story sharing |
| **Mobile** | Native mobile app (React Native / Flutter) |
| **Analytics** | Dashboard for usage; popular stories; metrics |
| **Export** | Multiple formats (eBook, EPUB) |
| **Notifications** | Email when story is ready; in-app notifications |
| **Offline** | PWA support; offline mode for viewing stories |

---

# 14. Conclusion

## 14.1 What You Achieved

- **Full-stack application:** Implemented frontend (Next.js) and backend (FastAPI) with MongoDB
- **AI integration:** Connected OpenAI and Stable Diffusion for text and image generation
- **Bilingual support:** English and Arabic with RTL layout
- **Security:** JWT authentication, bcrypt password hashing, input validation
- **User experience:** Responsive design, clear feedback, error handling

## 14.2 Impact of the Project

- **Practical:** Users can create illustrated stories in minutes instead of hours
- **Educational:** Useful for teachers, parents, students
- **Technical:** Demonstrates modern full-stack architecture and AI integration
- **Cultural:** Addresses Arabic content creation needs

## 14.3 Lessons Learned

- **AI APIs:** Quota management and fallback strategies are important
- **Integration:** Combining multiple AI services requires careful orchestration
- **i18n:** RTL support requires layout and design considerations
- **Architecture:** Separation of concerns (API, services, AI) improves maintainability

---

# 15. Thank You / Q&A

## Thank Supervisor

Thank you to my project supervisor for guidance and feedback throughout this graduation project.

## Thank Committee

Thank you to the committee members for their time and evaluation.

## Invite Questions

Thank you for your attention. I am happy to answer any questions.

---

**End of Presentation**
