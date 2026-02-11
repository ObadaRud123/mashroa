"""
Story Generator API - Main Application Entry Point

FastAPI application that serves the AI-powered story generation backend.
Handles authentication, story/scene management, and AI integrations (OpenAI + Stable Diffusion).
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import os
from app.core.config import settings
from app.core.database import connect_to_mongo, close_mongo_connection
from app.api import auth, story, scene


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager.
    Runs on startup: connects to MongoDB, creates uploads directory.
    Runs on shutdown: closes database connection.
    """
    # Startup: establish MongoDB connection and prepare storage
    await connect_to_mongo()
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    yield
    # Shutdown: clean up database connection
    await close_mongo_connection()


# Initialize FastAPI app with lifespan for proper startup/shutdown handling
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan
)

# CORS: allow frontend dev servers to call API from browser
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API route modules
app.include_router(auth.router)
app.include_router(story.router)
app.include_router(scene.router)

# Serve generated images as static files (e.g. /uploads/scene_123_abc.png)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Story Generator API",
        "version": settings.APP_VERSION,
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Catch unhandled exceptions and return 500 to avoid leaking internal details."""
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "message": str(exc)}
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )

