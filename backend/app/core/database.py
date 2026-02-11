"""
MongoDB database connection and Beanie ODM initialization.

Uses Motor for async MongoDB access. Beanie provides ODM layer for documents.
"""
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.models.user import User
from app.models.story import Story, Scene, CharacterProfile, ImageMetadata
from app.core.config import settings


class Database:
    client: AsyncIOMotorClient = None


db = Database()


async def connect_to_mongo():
    """Create MongoDB connection and register Beanie document models."""
    db.client = AsyncIOMotorClient(settings.MONGODB_URL)
    await init_beanie(
        database=db.client[settings.DATABASE_NAME],
        document_models=[User, Story, Scene, CharacterProfile, ImageMetadata]
    )


async def close_mongo_connection():
    """Close MongoDB client connection on application shutdown."""
    if db.client:
        db.client.close()

