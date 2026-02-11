# Setup Guide

This guide will help you set up and run the Story Generator application.

## Prerequisites

- Docker and Docker Compose installed
- OpenAI API key (for GPT-4 story generation)
- Stable Diffusion API key or local instance (for image generation)

## Quick Start with Docker

1. **Clone and navigate to the project**

```bash
cd story-generator
```

2. **Create environment file**

Create a `.env` file in the project root (see `ENV_EXAMPLE.md` for reference):

```bash
# Copy the example
cp ENV_EXAMPLE.md .env
# Edit .env and add your API keys
```

Minimum required variables:
```env
SECRET_KEY=your-random-secret-key-here
OPENAI_API_KEY=sk-your-openai-key
STABLE_DIFFUSION_API_URL=https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image
STABLE_DIFFUSION_API_KEY=your-stability-ai-key
```

3. **Start all services**

```bash
docker-compose up -d
```

This will start:
- MongoDB (port 27017)
- Redis (port 6379)
- Backend API (port 8000)
- Frontend (port 3000)

4. **Access the application**

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

5. **Check logs**

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

## Manual Setup (Development)

### Backend Setup

1. **Navigate to backend**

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

4. **Set environment variables**

Create `.env` file in `backend/` directory:

```env
SECRET_KEY=your-secret-key
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=story_generator
OPENAI_API_KEY=your-key
STABLE_DIFFUSION_API_URL=your-url
STABLE_DIFFUSION_API_KEY=your-key
```

5. **Start MongoDB** (if not using Docker)

```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:7.0

# Or install MongoDB locally
```

6. **Run the backend**

```bash
uvicorn app.main:app --reload
```

### Frontend Setup

1. **Navigate to frontend**

```bash
cd frontend
```

2. **Install dependencies**

```bash
npm install
```

3. **Create environment file**

Create `.env.local` in `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

4. **Run the frontend**

```bash
npm run dev
```

## First Use

1. **Register an account**

- Go to http://localhost:3000
- Click "Register"
- Fill in your details
- Login

2. **Create your first story**

- Click "Create New Story"
- Fill in:
  - Title
  - Story idea
  - Setting
  - Artistic style (e.g., "fantasy", "realistic", "watercolor")
  - Language (English or Arabic)
  - Add characters (optional but recommended)
- Click "Generate Story"

3. **Generate images**

- After story generation, you'll see scenes
- Click "Generate Image" for each scene
- Wait for image generation
- Accept or regenerate as needed

## Troubleshooting

### Backend won't start

- **MongoDB connection error**: Ensure MongoDB is running
  ```bash
  docker-compose up mongodb -d
  ```
- **Port already in use**: Change port in `docker-compose.yml` or stop conflicting service
- **Missing environment variables**: Check `.env` file exists and has all required variables

### Frontend won't connect

- **API connection error**: Check `NEXT_PUBLIC_API_URL` in frontend `.env.local`
- **CORS error**: Verify backend CORS settings in `backend/app/main.py`
- **Build errors**: Clear `.next` folder and rebuild
  ```bash
  rm -rf .next
  npm run build
  ```

### Image generation fails

- **API key invalid**: Verify Stable Diffusion API key is correct
- **API endpoint wrong**: Check `STABLE_DIFFUSION_API_URL` matches your provider
- **Rate limits**: Check API usage limits
- **Network issues**: Verify internet connection and API accessibility

### Story generation fails

- **OpenAI API key**: Verify key is valid and has credits
- **Model access**: The system automatically falls back to `gpt-3.5-turbo` if the primary model is unavailable
- **Quota exceeded (429 errors)**: The system automatically uses a local fallback generator when quota is exhausted. No action needed - stories will still be generated using the fallback system.
- **Rate limits**: Check OpenAI usage limits
- **Model configuration**: Check `OPENAI_MODEL` and `OPENAI_FALLBACK_MODEL` in your `.env` file
- **Force fallback mode**: Set `AI_PROVIDER=fallback` to always use the local generator (useful for demos)

## Production Deployment

### Environment Variables

For production, ensure:

1. **Strong SECRET_KEY**: Generate a secure random string
   ```bash
   python -c "import secrets; print(secrets.token_urlsafe(32))"
   ```

2. **Secure MongoDB**: Use authentication and SSL
   ```env
   MONGODB_URL=mongodb://user:password@host:27017/db?authSource=admin&ssl=true
   ```

3. **HTTPS**: Configure reverse proxy (nginx/traefik) with SSL

4. **Rate Limiting**: Configure appropriate rate limits

### Docker Production Build

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Start production services
docker-compose -f docker-compose.prod.yml up -d
```

## API Keys Setup

### OpenAI

1. Visit https://platform.openai.com/
2. Sign up/login
3. Go to API Keys
4. Create new key
5. Copy to `OPENAI_API_KEY`
6. Configure models in `.env`:
   - `OPENAI_MODEL=gpt-4o-mini` (recommended, widely available)
   - `OPENAI_FALLBACK_MODEL=gpt-3.5-turbo` (automatic fallback)
   - `AI_PROVIDER=openai` (or `fallback` to use local generator only)
   - `ENABLE_AI_FALLBACK=true` (enables automatic fallback when quota is exceeded)

### Stability AI (Stable Diffusion)

1. Visit https://platform.stability.ai/
2. Sign up/login
3. Go to API Keys
4. Create new key
5. Copy to `STABLE_DIFFUSION_API_KEY`
6. Set `STABLE_DIFFUSION_API_URL` to:
   ```
   https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image
   ```

### Alternative: Local Stable Diffusion

1. Install Automatic1111 or ComfyUI
2. Start the web UI (usually on port 7860)
3. Set `STABLE_DIFFUSION_API_URL=http://localhost:7860`
4. Modify `backend/app/ai/image_service.py` to match your local API format

## Next Steps

- Read the [README.md](README.md) for detailed documentation
- Check [API documentation](http://localhost:8000/docs) when backend is running
- Review code structure in project folders
- Customize prompts in `backend/app/ai/prompts.py`

## Support

For issues:
1. Check logs: `docker-compose logs`
2. Verify environment variables
3. Check API key validity
4. Review error messages in browser console (F12)

