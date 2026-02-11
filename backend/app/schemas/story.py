"""
Story and scene schemas: request/response models for story/scene API.

Pydantic models for validation and serialization.
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime


class CharacterProfileCreate(BaseModel):
    name: str
    description: str
    appearance: Dict[str, Any]
    personality: str


class CharacterProfileResponse(BaseModel):
    name: str
    description: str
    appearance: Dict[str, Any]
    personality: str
    
    class Config:
        from_attributes = True


class StoryCreate(BaseModel):
    title: str
    idea: str
    setting: str
    style: str
    language: str = "en"
    scenes_count: int = Field(default=5, ge=3, le=10)
    characters: List[CharacterProfileCreate] = []


class StoryUpdate(BaseModel):
    title: Optional[str] = None
    idea: Optional[str] = None
    setting: Optional[str] = None
    style: Optional[str] = None
    characters: Optional[List[CharacterProfileCreate]] = None


class SceneResponse(BaseModel):
    id: str
    story_id: str
    scene_number: int
    title: str
    text: str
    image_url: Optional[str] = None
    prompt: str
    accepted: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class StoryResponse(BaseModel):
    id: str
    user_id: str
    title: str
    idea: str
    setting: str
    style: str
    language: str
    characters: List[CharacterProfileResponse] = []
    scenes: List[SceneResponse] = []
    status: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class StoryListResponse(BaseModel):
    id: str
    title: str
    language: str
    status: str
    idea: str
    first_image_url: Optional[str] = None
    scenes_count: int = 0
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class SceneGenerateRequest(BaseModel):
    scene_id: str
    regenerate: bool = False
    custom_prompt: Optional[str] = None


class ErrorResponse(BaseModel):
    """Standard error response format"""
    success: bool = False
    error_type: str
    message: str
    data: Optional[Any] = None
