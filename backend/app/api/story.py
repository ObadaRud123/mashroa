"""
Story API: generate, list, get, update, and delete stories.

All endpoints require authentication. Generates stories via AI (OpenAI or fallback).
"""
from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.responses import JSONResponse
from typing import List
import logging
from app.schemas.story import (
    StoryCreate, StoryResponse, StoryListResponse, StoryUpdate,
    SceneResponse, SceneGenerateRequest, ErrorResponse
)
from app.models.user import User
from app.models.story import Story, Scene
from app.core.dependencies import get_current_user
from app.services.story_service import StoryService
from app.services.scene_service import SceneService
from app.ai.llm_service import QuotaExceededError

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/story", tags=["Stories"])


@router.post("/generate", response_model=StoryResponse, status_code=status.HTTP_201_CREATED)
async def generate_story(
    story_data: StoryCreate,
    current_user: User = Depends(get_current_user)
):
    """Generate story with AI (OpenAI/fallback) and scene images (Stable Diffusion)."""
    try:
        logger.info(f"Generating story for user {current_user.id}: {story_data.title}")
        story_service = StoryService()
        
        # Convert character schemas to dicts
        characters = [
            {
                "name": char.name,
                "description": char.description,
                "appearance": char.appearance,
                "personality": char.personality
            }
            for char in story_data.characters
        ]
        
        story = await story_service.create_story(
            user=current_user,
            title=story_data.title,
            idea=story_data.idea,
            setting=story_data.setting,
            style=story_data.style,
            language=story_data.language,
            scenes_count=story_data.scenes_count,
            characters=characters
        )
        
        # Fetch scenes
        scenes = await Scene.find(Scene.story_id == str(story.id)).sort(+Scene.scene_number).to_list()
        
        # Fetch character profiles
        from app.models.story import CharacterProfile
        from app.schemas.story import CharacterProfileResponse
        character_profiles = []
        if story.characters:
            for char_id in story.characters:
                char = await CharacterProfile.get(char_id)
                if char:
                    character_profiles.append(
                        CharacterProfileResponse(
                            name=char.name,
                            description=char.description,
                            appearance=char.appearance,
                            personality=char.personality
                        )
                    )
        
        return StoryResponse(
            id=str(story.id),
            user_id=story.user_id,
            title=story.title,
            idea=story.idea,
            setting=story.setting,
            style=story.style,
            language=story.language,
            characters=character_profiles,
            scenes=[
                SceneResponse(
                    id=str(s.id),
                    story_id=s.story_id,
                    scene_number=s.scene_number,
                    title=s.title,
                    text=s.text,
                    image_url=s.image_url,
                    prompt=s.prompt,
                    accepted=s.accepted,
                    created_at=s.created_at
                )
                for s in scenes
            ],
            status=story.status,
            created_at=story.created_at,
            updated_at=story.updated_at
        )
    except QuotaExceededError as e:
        logger.error(f"Quota exceeded error: {str(e)}", exc_info=True)
        # Return 503 with structured error for graceful frontend handling
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content=ErrorResponse(
                success=False,
                error_type="QUOTA_EXCEEDED",
                message="AI generation is temporarily unavailable. Please try again later or contact the administrator."
            ).dict()
        )
    except Exception as e:
        error_str = str(e)
        logger.error(f"Error generating story: {error_str}", exc_info=True)
        
        # Check if it's a quota-related error in the message
        if "quota" in error_str.lower() or "insufficient_quota" in error_str.lower():
            return JSONResponse(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                content=ErrorResponse(
                    success=False,
                    error_type="QUOTA_EXCEEDED",
                    message="AI generation is temporarily unavailable. Please try again later or contact the administrator."
                ).dict()
            )
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate story: {error_str}"
        )


@router.get("", response_model=List[StoryListResponse])
async def get_stories(current_user: User = Depends(get_current_user)):
    """List all stories for the current user (includes thumbnail from first scene)."""
    from app.models.story import Scene
    
    story_service = StoryService()
    stories = await story_service.get_user_stories(current_user)
    
    result = []
    for s in stories:
        # Get first scene image if available
        first_image_url = None
        if s.scenes:
            first_scene_id = s.scenes[0]
            first_scene = await Scene.get(first_scene_id)
            if first_scene and first_scene.image_url:
                first_image_url = first_scene.image_url
        
        result.append(
            StoryListResponse(
                id=str(s.id),
                title=s.title,
                language=s.language,
                status=s.status,
                idea=s.idea,
                first_image_url=first_image_url,
                scenes_count=len(s.scenes) if s.scenes else 0,
                created_at=s.created_at,
                updated_at=s.updated_at
            )
        )
    
    return result


@router.get("/{story_id}", response_model=StoryResponse)
async def get_story(
    story_id: str,
    current_user: User = Depends(get_current_user)
):
    """Get a story by ID with scenes and characters (ownership validated)."""
    from app.models.story import CharacterProfile
    
    story_service = StoryService()
    story = await story_service.get_story_with_scenes(story_id, current_user)
    
    # Fetch scenes
    scenes = await Scene.find(Scene.story_id == story_id).sort(+Scene.scene_number).to_list()
    
    # Fetch character profiles
    from app.schemas.story import CharacterProfileResponse
    character_profiles = []
    if story.characters:
        for char_id in story.characters:
            char = await CharacterProfile.get(char_id)
            if char:
                character_profiles.append(
                    CharacterProfileResponse(
                        name=char.name,
                        description=char.description,
                        appearance=char.appearance,
                        personality=char.personality
                    )
                )
    
    return StoryResponse(
        id=str(story.id),
        user_id=story.user_id,
        title=story.title,
        idea=story.idea,
        setting=story.setting,
        style=story.style,
        language=story.language,
        characters=character_profiles,
        scenes=[
            SceneResponse(
                id=str(s.id),
                story_id=s.story_id,
                scene_number=s.scene_number,
                title=s.title,
                text=s.text,
                image_url=s.image_url,
                prompt=s.prompt,
                accepted=s.accepted,
                created_at=s.created_at
            )
            for s in scenes
        ],
        status=story.status,
        created_at=story.created_at,
        updated_at=story.updated_at
    )


@router.put("/{story_id}", response_model=StoryResponse)
async def update_story(
    story_id: str,
    story_update: StoryUpdate,
    current_user: User = Depends(get_current_user)
):
    """Update story metadata and/or characters. Replaces character list if provided."""
    from app.models.story import CharacterProfile
    
    try:
        story_service = StoryService()
        
        # Handle character updates separately before converting to dict
        characters_data = story_update.characters
        
        # Convert to dict excluding characters
        updates = story_update.dict(exclude_unset=True, exclude={'characters'})
        
        story = await story_service.update_story(story_id, current_user, updates)
        
        # Update characters if provided
        if characters_data is not None:
            # Delete existing character profiles
            existing_chars = await CharacterProfile.find(
                CharacterProfile.story_id == story_id
            ).to_list()
            for char in existing_chars:
                await char.delete()
            
            # Create new character profiles
            character_ids = []
            for char_data in characters_data:
                # char_data is a CharacterProfileCreate Pydantic model
                char_profile = CharacterProfile(
                    name=char_data.name,
                    description=char_data.description,
                    appearance=char_data.appearance,
                    personality=char_data.personality,
                    story_id=story_id
                )
                await char_profile.insert()
                character_ids.append(str(char_profile.id))
            
            story.characters = character_ids
            await story.save()
    except Exception as e:
        logger.error(f"Error updating story {story_id}: {str(e)}", exc_info=True)
        raise
    
    # Fetch scenes
    scenes = await Scene.find(Scene.story_id == story_id).sort(+Scene.scene_number).to_list()
    
    # Fetch character profiles for response
    from app.schemas.story import CharacterProfileResponse
    character_profiles = []
    if story.characters:
        for char_id in story.characters:
            char = await CharacterProfile.get(char_id)
            if char:
                character_profiles.append(
                    CharacterProfileResponse(
                        name=char.name,
                        description=char.description,
                        appearance=char.appearance,
                        personality=char.personality
                    )
                )
    
    return StoryResponse(
        id=str(story.id),
        user_id=story.user_id,
        title=story.title,
        idea=story.idea,
        setting=story.setting,
        style=story.style,
        language=story.language,
        characters=character_profiles,
        scenes=[
            SceneResponse(
                id=str(s.id),
                story_id=s.story_id,
                scene_number=s.scene_number,
                title=s.title,
                text=s.text,
                image_url=s.image_url,
                prompt=s.prompt,
                accepted=s.accepted,
                created_at=s.created_at
            )
            for s in scenes
        ],
        status=story.status,
        created_at=story.created_at,
        updated_at=story.updated_at
    )


@router.delete("/{story_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_story(
    story_id: str,
    current_user: User = Depends(get_current_user)
):
    """Delete story and all associated scenes/characters."""
    story_service = StoryService()
    await story_service.delete_story(story_id, current_user)
    return None

