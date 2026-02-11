# Story Generator - AI Illustrated Stories Platform

A complete production-ready web application for generating illustrated stories by combining text generation (OpenAI models with automatic fallback) and image generation (Stable Diffusion).

## 🎯 Features

- **AI Story Generation**: Create coherent stories using configurable OpenAI models (default: gpt-4o-mini with automatic fallback) based on user ideas, characters, and settings
- **Image Generation**: Generate illustrated scenes using Stable Diffusion with character consistency
- **Bilingual Support**: Full support for English (LTR) and Arabic (RTL) languages
- **User Management**: JWT-based authentication and user accounts
- **Story Management**: Create, edit, view, and delete stories
- **Scene Management**: Accept, reject, or regenerate scene images
- **Character Consistency**: Maintain visual consistency for characters across scenes
- **Responsive Design**: Modern, mobile-friendly UI with Tailwind CSS

## 🏗️ Architecture

The system follows a layered architecture:

- **Presentation Layer**: Next.js 14 frontend with TypeScript
- **Service Layer**: FastAPI backend with business logic
- **Integration Layer**: AI models (OpenAI with automatic model fallback, Stable Diffusion)
- **Data Layer**: MongoDB for data persistence

## 📁 Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── api/          # API endpoints
│   │   ├── models/       # MongoDB models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # Business logic
│   │   ├── ai/           # AI integration
│   │   ├── core/         # Core configuration
│   │   └── main.py       # FastAPI application
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── app/              # Next.js app router
│   │   ├── auth/         # Authentication pages
│   │   ├── dashboard/    # Dashboard page
│   │   ├── story/        # Story pages
│   │   ├── components/   # React components
│   │   └── lib/          # Utilities and API client
│   ├── messages/         # i18n translations
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- OpenAI API key (works with any OpenAI model, automatic fallback if primary model unavailable)
- Stable Diffusion API key or local instance

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd story-generator
```

2. **Configure environment variables**

Copy `.env.example` to `.env` and fill in your API keys:

```bash
cp .env.example .env
```

Edit `.env` and add:
- `OPENAI_API_KEY`: Your OpenAI API key
- `STABLE_DIFFUSION_API_URL`: Stable Diffusion API endpoint
- `STABLE_DIFFUSION_API_KEY`: Your Stable Diffusion API key (if required)
- `SECRET_KEY`: A secure random string for JWT tokens

3. **Start the application**

```bash
docker-compose up -d
```

This will start:
- MongoDB on port 27017
- Redis on port 6379
- Backend API on port 8000
- Frontend on port 3000

4. **Access the application**

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## 🔧 Development Setup

### Backend Development

1. **Navigate to backend directory**

```bash
cd backend
```

2. **Create virtual environment**

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**

```bash
pip install -r requirements.txt
```

4. **Run the server**

```bash
uvicorn app.main:app --reload
```

### Frontend Development

1. **Navigate to frontend directory**

```bash
cd frontend
```

2. **Install dependencies**

```bash
npm install
```

3. **Run the development server**

```bash
npm run dev
```

## 📡 API Endpoints

### Authentication

- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get access token
- `GET /auth/me` - Get current user information

### Stories

- `POST /api/story/generate` - Generate a new story
- `GET /api/story` - Get all stories for current user
- `GET /api/story/{id}` - Get a specific story
- `PUT /api/story/{id}` - Update a story
- `DELETE /api/story/{id}` - Delete a story

### Scenes

- `POST /api/scene/generate` - Generate or regenerate scene image
- `POST /api/scene/{id}/accept` - Accept a scene
- `POST /api/scene/{id}/reject` - Reject a scene

Full API documentation is available at `/docs` when the backend is running.

## 🗄️ Database Schema

### User
- `email`: Email address (unique)
- `username`: Username (unique)
- `hashed_password`: Bcrypt hashed password
- `full_name`: Optional full name
- `is_active`: Account status
- `created_at`, `updated_at`: Timestamps

### Story
- `user_id`: Reference to user
- `title`: Story title
- `idea`: Story idea/plot
- `setting`: Story setting
- `style`: Artistic style
- `language`: Language code (en/ar)
- `characters`: List of character IDs
- `scenes`: List of scene IDs
- `status`: Story status (draft, generating, completed, failed)
- `created_at`, `updated_at`: Timestamps

### Scene
- `story_id`: Reference to story
- `scene_number`: Scene order
- `title`: Scene title
- `text`: Scene text content
- `image_url`: Generated image URL
- `prompt`: Image generation prompt
- `accepted`: Acceptance status
- `created_at`, `updated_at`: Timestamps

### CharacterProfile
- `story_id`: Reference to story
- `name`: Character name
- `description`: Character description
- `appearance`: Appearance details (hair, clothes, colors, etc.)
- `personality`: Character personality
- `created_at`: Timestamp

### ImageMetadata
- `scene_id`: Reference to scene
- `image_url`: Image file URL
- `prompt`: Generation prompt used
- `negative_prompt`: Negative prompt
- `generation_params`: Generation parameters
- `status`: Generation status (pending, completed, failed)
- `created_at`: Timestamp

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input sanitization
- Prompt injection protection
- CORS configuration
- Rate limiting (configurable)

## 🌐 Internationalization

The application supports both English and Arabic:

- **English (LTR)**: Default language
- **Arabic (RTL)**: Full RTL support with proper text direction

Users can toggle between languages using the language toggle button in the navbar.

## 🎨 AI Integration

### Story Generation

Stories are generated using configurable OpenAI models (default: gpt-4o-mini) with carefully crafted prompts that include:
- User's story idea
- Setting and environment
- Character descriptions
- Artistic style preferences
- Language-specific instructions

### Image Generation

Images are generated using Stable Diffusion with:
- Scene descriptions
- Character appearance consistency
- Artistic style matching
- Negative prompts for quality control

## 🐳 Docker

The application is fully containerized:

- **MongoDB**: Data persistence
- **Redis**: Background job queue (for future async image generation)
- **Backend**: FastAPI application
- **Frontend**: Next.js application

All services are orchestrated using Docker Compose.

## 📝 Environment Variables

See `.env.example` for all required environment variables.

### Required

- `SECRET_KEY`: JWT secret key
- `OPENAI_API_KEY`: OpenAI API key

### Optional

- `OPENAI_MODEL`: Primary OpenAI model (default: `gpt-4o-mini`, recommended for wide availability)
- `OPENAI_FALLBACK_MODEL`: Fallback model if primary fails (default: `gpt-3.5-turbo`)
- `AI_PROVIDER`: AI provider to use (default: `openai`, options: `openai`, `fallback`)
- `ENABLE_AI_FALLBACK`: Enable local fallback generator when quota is exceeded (default: `true`)
- `STABLE_DIFFUSION_API_URL`: Stable Diffusion API endpoint
- `STABLE_DIFFUSION_API_KEY`: Stable Diffusion API key
- `MONGODB_URL`: MongoDB connection string (default: mongodb://mongodb:27017)
- `REDIS_URL`: Redis connection string (default: redis://redis:6379/0)

**Note**: The system automatically falls back to `OPENAI_FALLBACK_MODEL` if the primary model is unavailable, ensuring story generation works even with basic OpenAI account access.

**Quota Handling**: When OpenAI quota is exceeded (429 errors), the system automatically switches to a local fallback story generator, ensuring the application never crashes and always returns a valid response. This makes it safe for demos and presentations.

## 🧪 Testing

### Backend Testing

```bash
cd backend
pytest
```

### Frontend Testing

```bash
cd frontend
npm test
```

## 📚 Documentation

- **API Documentation**: Available at `/docs` when backend is running (Swagger UI)
- **Code Comments**: All code is well-documented with docstrings and comments

## 🛠️ Troubleshooting

### Backend won't start

- Check MongoDB is running and accessible
- Verify environment variables are set correctly
- Check logs: `docker-compose logs backend`

### Frontend won't connect to backend

- Verify `NEXT_PUBLIC_API_URL` is set correctly
- Check CORS settings in backend
- Ensure backend is running on the correct port

### Image generation fails

- Verify Stable Diffusion API credentials
- Check API endpoint URL is correct
- Review image service logs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- OpenAI API (with automatic model fallback)
- Stability AI for Stable Diffusion
- FastAPI and Next.js communities

## 📧 Support

For issues and questions, please open an issue on the repository.

---

**Built with ❤️ for creating beautiful illustrated stories**

