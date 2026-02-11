# Stable Diffusion API Configuration Guide

This guide will help you set up image generation for your story generator.

## Option 1: Using Stability AI (Recommended for Production)

Stability AI provides a cloud-based Stable Diffusion API service.

### Step 1: Get Your API Key

1. Visit https://platform.stability.ai/
2. Sign up for an account (or log in if you already have one)
3. Navigate to **API Keys** section in your dashboard
4. Click **Create API Key**
5. Copy your API key (you'll only see it once, so save it!)

### Step 2: Configure Your Backend

1. Open or create a `.env` file in your project root directory (same level as `backend/` and `frontend/`)

2. Add these lines to your `.env` file:

```env
# Stable Diffusion Configuration
STABLE_DIFFUSION_API_URL=https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image
STABLE_DIFFUSION_API_KEY=your-api-key-here
STABLE_DIFFUSION_MODEL=stable-diffusion-xl-base-1.0
```

3. Replace `your-api-key-here` with the actual API key you copied

### Step 3: Restart Your Backend

After saving the `.env` file, restart your backend server:

```bash
# If running directly
cd backend
uvicorn app.main:app --reload

# If using Docker
docker-compose restart backend
```

## Option 2: Using Local Stable Diffusion (For Development)

If you want to run Stable Diffusion locally on your machine:

### Step 1: Install Stable Diffusion Locally

Choose one of these options:

**Option A: Automatic1111 WebUI**
1. Install from: https://github.com/AUTOMATIC1111/stable-diffusion-webui
2. Run the web UI (usually starts on `http://localhost:7860`)
3. Enable the API in settings

**Option B: ComfyUI**
1. Install from: https://github.com/comfyanonymous/ComfyUI
2. Start the server with API enabled

### Step 2: Configure Your Backend

Add to your `.env` file:

```env
# Local Stable Diffusion
STABLE_DIFFUSION_API_URL=http://localhost:7860
STABLE_DIFFUSION_API_KEY=  # Leave empty for local
STABLE_DIFFUSION_MODEL=stable-diffusion-xl-base-1.0
```

**Note:** You may need to modify `backend/app/ai/image_service.py` to match your local API's request format.

## Option 3: Using Other Stable Diffusion Services

You can use other services like:
- **Replicate API**: https://replicate.com/
- **Hugging Face Inference API**: https://huggingface.co/inference-api
- **Any other Stable Diffusion API service**

Just update the `STABLE_DIFFUSION_API_URL` and `STABLE_DIFFUSION_API_KEY` accordingly.

## Verification

After configuration:

1. **Check your `.env` file** is in the project root
2. **Restart your backend server**
3. **Try generating an image** - you should see real images instead of placeholders
4. **Check backend logs** for any error messages

## Troubleshooting

### "Image generation is not configured" error

- Make sure your `.env` file is in the project root (not in `backend/`)
- Verify `STABLE_DIFFUSION_API_URL` is set correctly
- Restart your backend after changing `.env`

### "API error: 401" or "Unauthorized"

- Check that your `STABLE_DIFFUSION_API_KEY` is correct
- Verify the API key hasn't expired
- Make sure there are no extra spaces in your `.env` file

### "API error: 429" (Rate Limit)

- You've exceeded your API quota
- Wait a bit and try again
- Consider upgrading your plan

### Images not generating

- Check backend logs for detailed error messages
- Verify the API URL format matches your provider
- Test the API directly using curl or Postman

## Example `.env` File

Here's a complete example `.env` file:

```env
# JWT Secret Key
SECRET_KEY=your-secret-key-change-in-production

# MongoDB
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=story_generator

# OpenAI
OPENAI_API_KEY=sk-your-openai-key-here
OPENAI_MODEL=gpt-4o-mini
OPENAI_FALLBACK_MODEL=gpt-3.5-turbo
AI_PROVIDER=openai
ENABLE_AI_FALLBACK=true

# Stable Diffusion (Stability AI)
STABLE_DIFFUSION_API_URL=https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image
STABLE_DIFFUSION_API_KEY=sk-your-stability-key-here
STABLE_DIFFUSION_MODEL=stable-diffusion-xl-base-1.0

# Redis
REDIS_URL=redis://localhost:6379/0
```

## Cost Considerations

- **Stability AI**: Offers free credits for new users, then pay-as-you-go
- **Local**: Free but requires a GPU and setup time
- **Other services**: Vary by provider

For demos and testing, Stability AI's free tier is usually sufficient.

