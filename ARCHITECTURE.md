# System Architecture

## Overview

The Story Generator is a full-stack web application that combines AI text generation (GPT-4) and image generation (Stable Diffusion) to create illustrated stories. The system follows a layered architecture pattern for maintainability and scalability.

## Architecture Layers

### 1. Presentation Layer (Frontend)

**Technology**: Next.js 14 with App Router, TypeScript, Tailwind CSS

**Responsibilities**:
- User interface and user experience
- Client-side state management (Zustand)
- API communication (Axios)
- Internationalization (next-intl)
- Responsive design

**Key Components**:
- `app/page.tsx`: Landing page
- `app/auth/`: Authentication pages (login/register)
- `app/dashboard/`: User dashboard
- `app/story/`: Story creation and viewing
- `app/components/`: Reusable UI components
- `app/lib/`: API client and utilities

**State Management**:
- Zustand stores for:
  - Authentication state
  - Locale preferences
  - User data

### 2. Service Layer (Backend)

**Technology**: FastAPI, Python 3.11

**Responsibilities**:
- Business logic
- Request validation
- Authentication and authorization
- Data transformation
- Error handling

**Key Modules**:
- `app/api/`: API endpoints (auth, story, scene)
- `app/services/`: Business logic services
- `app/core/`: Core functionality (security, database, config)

**API Structure**:
```
/auth
  POST /register
  POST /login
  GET  /me

/api/story
  POST   /generate
  GET    /
  GET    /{id}
  PUT    /{id}
  DELETE /{id}

/api/scene
  POST /generate
  POST /{id}/accept
  POST /{id}/reject
```

### 3. Integration Layer (AI Services)

**Technology**: OpenAI API, Stable Diffusion API

**Responsibilities**:
- Story generation using GPT-4
- Image generation using Stable Diffusion
- Prompt engineering and sanitization
- Character consistency management

**Key Modules**:
- `app/ai/llm_service.py`: GPT-4 integration
- `app/ai/image_service.py`: Stable Diffusion integration
- `app/ai/prompts.py`: Prompt templates

**Flow**:
1. User submits story idea
2. LLM Service generates story structure
3. For each scene:
   - Generate image prompt
   - Call Image Service
   - Store image metadata
4. Return complete story with scenes

### 4. Data Layer (Database)

**Technology**: MongoDB with Beanie ODM

**Responsibilities**:
- Data persistence
- Data relationships
- Indexing for performance
- Data validation

**Collections**:
- `users`: User accounts
- `stories`: Story metadata
- `scenes`: Scene content and images
- `character_profiles`: Character descriptions
- `image_metadata`: Image generation records

**Relationships**:
```
User (1) ──→ (N) Story
Story (1) ──→ (N) Scene
Story (1) ──→ (N) CharacterProfile
Scene (1) ──→ (1) ImageMetadata
```

## Data Flow

### Story Generation Flow

```
1. User submits form (Frontend)
   ↓
2. POST /api/story/generate (Backend API)
   ↓
3. StoryService.create_story()
   ↓
4. LLMService.generate_story() → GPT-4 API
   ↓
5. Parse story JSON response
   ↓
6. Create Scene documents
   ↓
7. Generate image prompts for each scene
   ↓
8. Return story with scenes (no images yet)
   ↓
9. Frontend displays story
```

### Image Generation Flow

```
1. User clicks "Generate Image" (Frontend)
   ↓
2. POST /api/scene/generate (Backend API)
   ↓
3. SceneService.generate_scene_image()
   ↓
4. Build image prompt with character consistency
   ↓
5. ImageService.generate_image() → Stable Diffusion API
   ↓
6. Save image to disk
   ↓
7. Update Scene with image_url
   ↓
8. Return image metadata
   ↓
9. Frontend displays image
```

## Security Architecture

### Authentication
- JWT tokens for stateless authentication
- Bcrypt password hashing
- Token expiration and refresh

### Authorization
- User-scoped data access
- Story ownership validation
- API endpoint protection

### Input Validation
- Pydantic schemas for request validation
- Prompt sanitization to prevent injection
- File upload size limits

### Security Headers
- CORS configuration
- Rate limiting (configurable)
- Error message sanitization

## Internationalization

### Language Support
- English (LTR): Default
- Arabic (RTL): Full RTL support

### Implementation
- `next-intl` for frontend translations
- Language-specific prompts for AI
- RTL/LTR CSS handling
- Locale persistence in localStorage

## Deployment Architecture

### Docker Compose Services

```
┌─────────────┐
│  Frontend   │ (Next.js on port 3000)
│  (Next.js)  │
└──────┬──────┘
       │ HTTP
       ↓
┌─────────────┐
│   Backend   │ (FastAPI on port 8000)
│  (FastAPI)  │
└──────┬──────┘
       │
       ├──→ MongoDB (port 27017)
       ├──→ Redis (port 6379)
       ├──→ OpenAI API (external)
       └──→ Stable Diffusion API (external)
```

### Container Communication
- All services on `story_network` bridge network
- Service discovery via Docker DNS
- Volume mounts for persistent data

## Scalability Considerations

### Current Architecture
- Synchronous image generation (can be slow)
- Single MongoDB instance
- No load balancing

### Future Improvements
1. **Async Image Generation**
   - Celery + Redis for background jobs
   - WebSocket for real-time updates
   - Job queue management

2. **Caching**
   - Redis for frequently accessed data
   - CDN for image delivery
   - API response caching

3. **Database Scaling**
   - MongoDB replica sets
   - Read replicas
   - Sharding for large datasets

4. **Horizontal Scaling**
   - Multiple backend instances
   - Load balancer (nginx/traefik)
   - Stateless API design supports this

## Error Handling

### Frontend
- Try-catch blocks for API calls
- Toast notifications for user feedback
- Error boundaries for React components
- Graceful degradation

### Backend
- HTTP status codes
- Structured error responses
- Global exception handler
- Logging for debugging

## Performance Optimizations

### Frontend
- Next.js automatic code splitting
- Image optimization (Next.js Image component)
- Lazy loading for routes
- Client-side caching

### Backend
- Async/await for I/O operations
- Database indexing
- Connection pooling (Motor)
- Efficient query patterns

## Monitoring and Logging

### Current
- Console logging
- Docker logs
- Error tracking in responses

### Recommended Additions
- Structured logging (JSON)
- Log aggregation (ELK stack)
- Application monitoring (Prometheus)
- Error tracking (Sentry)

## Testing Strategy

### Unit Tests
- Service layer logic
- Utility functions
- Prompt generation

### Integration Tests
- API endpoints
- Database operations
- AI service integration

### E2E Tests
- User workflows
- Story generation flow
- Image generation flow

## Configuration Management

### Environment Variables
- `.env` for local development
- Docker Compose environment
- Production secrets management

### Configuration Files
- `backend/app/core/config.py`: Backend config
- `frontend/next.config.js`: Next.js config
- `docker-compose.yml`: Service orchestration

## Development Workflow

1. **Local Development**
   - Hot reload for both frontend and backend
   - Docker Compose for dependencies
   - Environment variable management

2. **Testing**
   - Unit tests before commits
   - Integration tests in CI/CD
   - Manual testing checklist

3. **Deployment**
   - Build Docker images
   - Run migrations (if any)
   - Health checks
   - Rollback strategy

## Future Enhancements

1. **Advanced Features**
   - Story templates
   - Collaborative editing
   - Story sharing and publishing
   - Export to PDF/eBook

2. **AI Improvements**
   - Fine-tuned models
   - Custom character consistency
   - Style transfer
   - Multiple image styles per scene

3. **User Experience**
   - Real-time collaboration
   - Version history
   - Undo/redo
   - Mobile app

4. **Performance**
   - Image compression
   - Progressive loading
   - Offline support
   - PWA capabilities

