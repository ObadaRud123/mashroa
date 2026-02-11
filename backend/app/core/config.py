"""
Application configuration loaded from environment variables.

Uses pydantic-settings for validation and type coercion.
All values can be overridden via .env file or environment variables.
"""
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # App
    APP_NAME: str = "Story Generator API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # MongoDB
    MONGODB_URL: str = "mongodb://mongodb:27017"
    DATABASE_NAME: str = "story_generator"
    
    # JWT
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # OpenAI
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4o-mini"  # Primary model: gpt-4o-mini (recommended, widely available)
    OPENAI_FALLBACK_MODEL: str = "gpt-3.5-turbo"  # Fallback model if primary fails
    
    # AI Provider Configuration
    AI_PROVIDER: str = "openai"  # Options: openai, fallback
    ENABLE_AI_FALLBACK: bool = True  # Enable fallback story generator when quota is exceeded
    
    # Stable Diffusion
    STABLE_DIFFUSION_API_URL: Optional[str] = None
    STABLE_DIFFUSION_API_KEY: Optional[str] = None
    STABLE_DIFFUSION_MODEL: str = "stable-diffusion-xl-base-1.0"
    
    # Redis (for Celery)
    REDIS_URL: str = "redis://redis:6379/0"
    
    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 10
    
    # File Storage
    UPLOAD_DIR: str = "./uploads"
    MAX_IMAGE_SIZE_MB: int = 10
    
    class Config:
        env_file = ".env"
        case_sensitive = True


# Singleton instance - import 'settings' from this module
settings = Settings()

