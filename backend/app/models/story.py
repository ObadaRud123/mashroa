"""
Story-related Beanie documents: CharacterProfile, ImageMetadata, Scene, Story.

MongoDB collections for illustrated story content and metadata.
"""
from beanie import Document
from pydantic import Field
from typing import List, Optional, Dict, Any
from datetime import datetime


class CharacterProfile(Document):
    """Character appearance/description for image prompt consistency."""
    name: str
    description: str
    appearance: Dict[str, Any]  # hair, clothes, colors, etc.
    personality: str
    story_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "character_profiles"
        indexes = ["story_id"]


class ImageMetadata(Document):
    """Tracks generated image, prompt, and generation params per scene."""
    scene_id: str
    image_url: str
    prompt: str
    negative_prompt: Optional[str] = None
    generation_params: Dict[str, Any]
    status: str = "pending"  # pending, completed, failed
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "image_metadata"
        indexes = ["scene_id"]


class Scene(Document):
    """Single scene: text content and optional generated image."""
    story_id: str
    scene_number: int
    title: str
    text: str
    image_metadata_id: Optional[str] = None
    image_url: Optional[str] = None
    prompt: str
    accepted: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "scenes"
        indexes = ["story_id", "scene_number"]


class Story(Document):
    """Story document: metadata, character IDs, scene IDs, status."""
    user_id: str
    title: str
    idea: str
    setting: str
    style: str
    language: str = "en"  # en or ar
    characters: List[str] = []
    scenes: List[str] = []  # Scene IDs
    status: str = "draft"  # draft, generating, completed
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "stories"
        indexes = ["user_id", "created_at"]

