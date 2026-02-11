# Story Generator — Project Structure

> A comprehensive reference for Backend (BE) and Frontend (FE) architecture.
>
> **For non-technical audiences** (no programming background): see [PROJECT_EXPLAINED_SIMPLE.md](PROJECT_EXPLAINED_SIMPLE.md) instead.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Backend (BE)](#2-backend-be)
3. [Frontend (FE)](#3-frontend-fe)
4. [Data Flow](#4-data-flow)
5. [Technology Summary](#5-technology-summary)

---

## 1. Overview

| Layer | Technology | Port |
|-------|------------|------|
| **Frontend** | Next.js 14 + TypeScript | 3000 |
| **Backend** | FastAPI + Python 3.11 | 8000 |
| **Database** | MongoDB | 27017 |
| **Cache** | Redis | 6379 |

---

## 2. Backend (BE)

### 2.1 Directory Structure

```
backend/
├── app/
│   ├── main.py                 # FastAPI app entry point
│   ├── api/                    # API route handlers
│   │   ├── auth.py
│   │   ├── story.py
│   │   └── scene.py
│   ├── core/                   # Core configuration & utilities
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── dependencies.py
│   │   └── security.py
│   ├── models/                 # MongoDB/Beanie documents
│   │   ├── user.py
│   │   └── story.py
│   ├── schemas/                # Pydantic request/response models
│   │   ├── user.py
│   │   └── story.py
│   ├── services/               # Business logic
│   │   ├── story_service.py
│   │   └── scene_service.py
│   └── ai/                     # AI integrations
│       ├── llm_service.py
│       ├── image_service.py
│       ├── prompts.py
│       └── fallback_generator.py
├── requirements.txt
└── Dockerfile
```

---

### 2.2 Module Breakdown

#### 2.2.1 `main.py` — Application Entry

| Responsibility | Description |
|----------------|-------------|
| Lifespan | MongoDB connect on startup, disconnect on shutdown |
| Middleware | CORS for `localhost:3000` and `localhost:3001` |
| Routes | Mounts auth, story, scene routers |
| Static | Serves `/uploads` for generated images |
| Endpoints | `/` (info), `/health` (health check) |
| Error handling | Global 500 handler |

---

#### 2.2.2 `api/` — Route Handlers

| File | Prefix | Endpoints | Purpose |
|------|--------|-----------|---------|
| **auth.py** | `/auth` | `POST /register` | Create user account |
| | | `POST /login` | Authenticate, return JWT |
| | | `GET /me` | Current user profile |
| **story.py** | `/api/story` | `POST /generate` | Generate story + scenes |
| | | `GET /` | List user's stories |
| | | `GET /{id}` | Get story with scenes |
| | | `PUT /{id}` | Update story |
| | | `DELETE /{id}` | Delete story |
| **scene.py** | `/api/scene` | `POST /generate` | Generate/regenerate scene image |
| | | `POST /{id}/accept` | Accept scene |
| | | `POST /{id}/reject` | Reject scene |

---

#### 2.2.3 `core/` — Core Layer

| File | Purpose |
|------|---------|
| **config.py** | Pydantic Settings: loads `.env`, defines APP_NAME, MONGODB_URL, JWT, OpenAI, Stable Diffusion |
| **database.py** | Motor client + Beanie init; registers User, Story, Scene, CharacterProfile, ImageMetadata |
| **security.py** | Bcrypt (password hash/verify), JWT (create/decode) |
| **dependencies.py** | `get_current_user` — extracts Bearer token, validates, returns User |

---

#### 2.2.4 `models/` — Data Layer (Beanie ODM)

| Model | Collection | Key Fields |
|-------|------------|------------|
| **User** | `users` | email, username, hashed_password, is_active |
| **Story** | `stories` | user_id, title, idea, setting, style, language, characters[], scenes[], status |
| **Scene** | `scenes` | story_id, scene_number, title, text, image_url, prompt, accepted |
| **CharacterProfile** | `character_profiles` | name, description, appearance, personality, story_id |
| **ImageMetadata** | `image_metadata` | scene_id, image_url, prompt, generation_params, status |

---

#### 2.2.5 `schemas/` — Request/Response Models

| Schema | Used For |
|--------|----------|
| UserCreate, UserLogin | Registration, login |
| UserResponse, Token | Auth responses |
| StoryCreate, StoryUpdate | Story creation/update |
| StoryResponse, StoryListResponse | Story APIs |
| SceneResponse, SceneGenerateRequest | Scene APIs |
| CharacterProfileCreate, CharacterProfileResponse | Character data |
| ErrorResponse | 503 / quota errors |

---

#### 2.2.6 `services/` — Business Logic

| Service | Main Methods | Responsibility |
|---------|--------------|----------------|
| **StoryService** | `create_story`, `get_user_stories`, `get_story_with_scenes`, `update_story`, `delete_story` | Orchestrates story creation: LLM → scenes → images |
| **SceneService** | `generate_scene_image`, `accept_scene`, `reject_scene` | Scene image generation, ownership checks |

---

#### 2.2.7 `ai/` — AI Integration

| File | Purpose |
|------|---------|
| **llm_service.py** | OpenAI calls for story generation; primary + fallback models; QuotaExceededError handling |
| **image_service.py** | Stable Diffusion API (Stability AI + generic); sanitize prompts; save images to `/uploads` |
| **prompts.py** | Story prompt, image prompt templates; `sanitize_prompt()` for injection prevention |
| **fallback_generator.py** | Local story generator when OpenAI unavailable; EN/AR templates |

---

### 2.3 Backend Dependencies

| Package | Purpose |
|---------|---------|
| fastapi | Web framework |
| uvicorn | ASGI server |
| motor | Async MongoDB driver |
| beanie | ODM for MongoDB |
| python-jose | JWT |
| passlib[bcrypt] | Password hashing |
| openai | OpenAI API client |
| httpx | Async HTTP for Stable Diffusion |
| pydantic, pydantic-settings | Validation, config |
| pillow | Image handling |

---

## 3. Frontend (FE)

### 3.1 Directory Structure

```
frontend/
├── app/
│   ├── layout.tsx              # Root layout (fonts, providers)
│   ├── page.tsx                # Landing page
│   ├── globals.css             # Global styles
│   ├── providers.tsx           # next-intl, auth/locale hydration
│   ├── auth/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── dashboard/
│   │   └── page.tsx
│   ├── story/
│   │   ├── create/page.tsx
│   │   └── [id]/
│   │       ├── page.tsx        # View story
│   │       └── edit/page.tsx
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── HtmlAttributes.tsx
│   │   └── Toaster.tsx
│   └── lib/
│       ├── api.ts
│       ├── store.ts
│       ├── translations.ts
│       └── messages.ts
├── messages/
│   ├── en.json
│   └── ar.json
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

---

### 3.2 Module Breakdown

#### 3.2.1 Pages & Routes

| Route | File | Purpose |
|-------|------|---------|
| `/` | `page.tsx` | Landing: hero, features; redirect to dashboard if authenticated |
| `/auth/login` | `auth/login/page.tsx` | Login form; redirect if authenticated |
| `/auth/register` | `auth/register/page.tsx` | Registration; auto-login after success |
| `/dashboard` | `dashboard/page.tsx` | List stories; thumbnail, edit/view/delete |
| `/story/create` | `story/create/page.tsx` | Create story form; generate flow |
| `/story/[id]` | `story/[id]/page.tsx` | View story; scenes, images, generate/accept/reject, PDF export |
| `/story/[id]/edit` | `story/[id]/edit/page.tsx` | Edit story metadata and characters |

---

#### 3.2.2 Components

| Component | Purpose |
|-----------|---------|
| **Navbar** | Logo, Dashboard, Create, language switcher (en/ar), auth (login/register or logout) |
| **HtmlAttributes** | Sets `document.lang` and `document.dir` from locale |
| **Toaster** | react-hot-toast; position by locale (RTL vs LTR) |

---

#### 3.2.3 `lib/` — Utilities & State

| File | Purpose |
|------|---------|
| **api.ts** | Axios instance; base URL from `NEXT_PUBLIC_API_URL`; Bearer token interceptor; 401 → logout + redirect |
| **store.ts** | Zustand: `useAuthStore` (user, token, setAuth, clearAuth, isAuthenticated); `useLanguageStore` (locale, setLocale, loadFromStorage) |
| **translations.ts** | Wraps next-intl; warns on missing keys in dev |
| **messages.ts** | `{ en, ar }` message bundles for next-intl |

---

#### 3.2.4 i18n (Internationalization)

| Resource | Purpose |
|----------|---------|
| `messages/en.json` | English strings |
| `messages/ar.json` | Arabic strings |
| `providers.tsx` | NextIntlClientProvider; locale from store; hydrates on mount |
| `layout.tsx` | Inter (Latin), Cairo (Arabic) fonts |

---

### 3.3 Frontend Dependencies

| Package | Purpose |
|---------|---------|
| next | Framework |
| react, react-dom | UI |
| typescript | Type safety |
| axios | HTTP client |
| zustand | State management |
| next-intl | i18n |
| react-hot-toast | Notifications |
| tailwindcss | Styling |
| jspdf, html2canvas | PDF export |

---

## 4. Data Flow

### 4.1 Story Creation Flow

```
User (Create form)
    → POST /api/story/generate
    → StoryService.create_story()
    → LLMService.generate_story() → OpenAI API
    → Parse JSON → Create Scene documents
    → PromptTemplates.get_image_prompt()
    → ImageService.generate_image() → Stable Diffusion API
    → Save images → Update scenes
    → Return StoryResponse
```

### 4.2 Scene Image Regeneration Flow

```
User (Generate Image button)
    → POST /api/scene/generate { scene_id, regenerate }
    → SceneService.generate_scene_image()
    → Verify ownership via Story
    → ImageService.generate_image()
    → Save to /uploads
    → Update Scene.image_url
```

### 4.3 Authentication Flow

```
Login: POST /auth/login
    → Verify password (bcrypt)
    → create_access_token() → JWT
    → Return { access_token, token_type }

Protected Request:
    → Authorization: Bearer <token>
    → get_current_user() → decode JWT → fetch User
```

---

## 5. Technology Summary

### Backend

| Category | Technology |
|----------|------------|
| Framework | FastAPI |
| Database | MongoDB (Motor + Beanie) |
| Auth | JWT (python-jose), bcrypt |
| AI - Text | OpenAI (gpt-4o-mini, gpt-3.5-turbo fallback) |
| AI - Image | Stable Diffusion (Stability AI) |
| Validation | Pydantic |
| Config | pydantic-settings, .env |

### Frontend

| Category | Technology |
|----------|------------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| UI | React 18 |
| Styling | Tailwind CSS |
| State | Zustand |
| i18n | next-intl |
| HTTP | Axios |
| PDF | jspdf, html2canvas |

---

## Quick Reference

| Action | BE Endpoint | FE Page |
|--------|-------------|---------|
| Register | POST /auth/register | /auth/register |
| Login | POST /auth/login | /auth/login |
| List stories | GET /api/story | /dashboard |
| Create story | POST /api/story/generate | /story/create |
| View story | GET /api/story/{id} | /story/[id] |
| Edit story | PUT /api/story/{id} | /story/[id]/edit |
| Delete story | DELETE /api/story/{id} | /dashboard |
| Generate scene image | POST /api/scene/generate | /story/[id] |
| Accept scene | POST /api/scene/{id}/accept | /story/[id] |
| Reject scene | POST /api/scene/{id}/reject | /story/[id] |
