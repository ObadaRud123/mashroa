# Environment Variables Configuration

Copy this file to `.env` in the project root and fill in your values.

## Backend Configuration

```env
# JWT Secret Key (change this in production!)
SECRET_KEY=your-secret-key-change-in-production

# Debug mode
DEBUG=false

# MongoDB Configuration (if not using docker-compose)
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=story_generator

# OpenAI Configuration (REQUIRED)
OPENAI_API_KEY=your-openai-api-key-here
# Primary model (recommended: gpt-4o-mini - widely available and cost-effective)
# Other options: gpt-4o, gpt-4-turbo, gpt-3.5-turbo
OPENAI_MODEL=gpt-4o-mini
# Fallback model if primary model is unavailable (automatically used)
OPENAI_FALLBACK_MODEL=gpt-3.5-turbo

# AI Provider Configuration
# Options: "openai" (use OpenAI API), "fallback" (use local fallback generator only)
AI_PROVIDER=openai
# Enable automatic fallback to local story generator when quota is exceeded
ENABLE_AI_FALLBACK=true

# Stable Diffusion Configuration
# Option 1: Use a Stable Diffusion API service (e.g., Stability AI)
STABLE_DIFFUSION_API_URL=https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image
STABLE_DIFFUSION_API_KEY=your-stable-diffusion-api-key-here
STABLE_DIFFUSION_MODEL=stable-diffusion-xl-base-1.0

# Option 2: Use local Stable Diffusion (modify image_service.py accordingly)
# STABLE_DIFFUSION_API_URL=http://localhost:7860

# Redis Configuration (for background jobs)
REDIS_URL=redis://localhost:6379/0
```

## Frontend Configuration

Create a `.env.local` file in the `frontend/` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Docker Compose

When using docker-compose, environment variables can be set in the `docker-compose.yml` file or passed via `.env` file in the project root.

## Getting API Keys

### OpenAI API Key
1. Go to https://platform.openai.com/
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy and paste into `OPENAI_API_KEY`

### Stable Diffusion API Key
1. Go to https://platform.stability.ai/
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy and paste into `STABLE_DIFFUSION_API_KEY`

Alternatively, you can run Stable Diffusion locally using:
- Automatic1111 WebUI
- ComfyUI
- Or any other Stable Diffusion interface

Then set `STABLE_DIFFUSION_API_URL` to your local endpoint (usually `http://localhost:7860`).

