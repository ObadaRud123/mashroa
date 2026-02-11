"""
Story service: orchestrates story creation with AI text generation and scene images.

Uses LLMService for story text, ImageService for scene images. Handles fallbacks.
"""
from typing import List, Dict, Any
from app.models.story import Story, Scene, CharacterProfile, ImageMetadata
from app.models.user import User
from app.ai.llm_service import LLMService, QuotaExceededError
from app.ai.image_service import ImageService
from app.ai.prompts import PromptTemplates
from datetime import datetime
import uuid
import logging
import asyncio

logger = logging.getLogger(__name__)


class StoryService:
    def __init__(self):
        self.llm_service = LLMService()
        self.image_service = ImageService()
    
    async def _generate_scene_image(self, scene: Scene, story: Story, char_profiles_dict: List[Dict[str, Any]]) -> bool:
        """
        Generate Stable Diffusion image for a scene.
        Returns True on success, False on failure (does not raise - allows story to complete).
        """
        try:
            # Generate image
            image_data = await self.image_service.generate_image(
                prompt=scene.prompt,
                width=1024,
                height=1024
            )
            
            # Save image
            filename = f"{scene.id}_{uuid.uuid4().hex[:8]}.png"
            image_url = await self.image_service.save_image(image_data, filename)
            
            # Create image metadata
            image_metadata = ImageMetadata(
                scene_id=str(scene.id),
                image_url=image_url,
                prompt=scene.prompt,
                generation_params={
                    "width": 1024,
                    "height": 1024,
                    "steps": 30,
                    "guidance_scale": 7.5
                },
                status="completed"
            )
            await image_metadata.insert()
            
            # Update scene
            scene.image_metadata_id = str(image_metadata.id)
            scene.image_url = image_url
            scene.updated_at = datetime.utcnow()
            await scene.save()
            
            logger.info(f"Image generated successfully for scene {scene.id}")
            return True
            
        except ValueError as e:
            # Configuration error - log but don't fail the story
            error_msg = str(e)
            logger.warning(f"Image generation configuration error for scene {scene.id}: {error_msg}")
            return False
        except Exception as e:
            # Other errors - log but don't fail the story
            error_msg = str(e)
            logger.error(f"Image generation failed for scene {scene.id}: {error_msg}", exc_info=True)
            return False
    
    async def create_story(
        self,
        user: User,
        title: str,
        idea: str,
        setting: str,
        style: str,
        language: str,
        scenes_count: int = 5,
        characters: List[Dict[str, Any]] = None
    ) -> Story:
        """
        Create story: persist document, generate text via LLM, create scenes, generate images in parallel.
        Raises QuotaExceededError if OpenAI quota exceeded and fallback disabled.
        """
        # Create story document
        story = Story(
            user_id=str(user.id),
            title=title,
            idea=idea,
            setting=setting,
            style=style,
            language=language,
            status="generating"
        )
        await story.insert()
        
        # Create character profiles
        character_ids = []
        for char_data in characters:
            char_profile = CharacterProfile(
                name=char_data["name"],
                description=char_data["description"],
                appearance=char_data.get("appearance", {}),
                personality=char_data.get("personality", ""),
                story_id=str(story.id)
            )
            await char_profile.insert()
            character_ids.append(str(char_profile.id))
        
        story.characters = character_ids
        await story.save()
        
        # Generate story content
        try:
            story_data = await self.llm_service.generate_story(
                idea=idea,
                setting=setting,
                style=style,
                characters=characters or [],
                language=language,
                scenes_count=scenes_count
            )
            logger.info(f"Story content generated successfully for story {story.id}")
            
            # Get character profiles for this story (once, before creating scenes)
                char_profiles = await CharacterProfile.find(
                    CharacterProfile.story_id == str(story.id)
                ).to_list()
                
                char_profiles_dict = [
                    {
                        "name": cp.name,
                        "description": cp.description,
                        "appearance": cp.appearance,
                        "personality": cp.personality
                    }
                    for cp in char_profiles
                ]
                
            # Create scenes
            scene_ids = []
            scenes_list = []
            for scene_data in story_data.get("scenes", []):
                # Generate image prompt
                image_prompt = PromptTemplates.get_image_prompt(
                    scene_text=scene_data["text"],
                    character_profiles=char_profiles_dict,
                    style=style,
                    scene_number=scene_data["scene_number"],
                    language=language
                )
                
                scene = Scene(
                    story_id=str(story.id),
                    scene_number=scene_data["scene_number"],
                    title=scene_data["title"],
                    text=scene_data["text"],
                    prompt=image_prompt,
                    accepted=False
                )
                await scene.insert()
                scene_ids.append(str(scene.id))
                scenes_list.append(scene)
            
            # Generate images for all scenes in parallel (continues even if some fail)
            logger.info(f"Generating images for {len(scenes_list)} scenes in story {story.id}")
            image_tasks = [
                self._generate_scene_image(scene, story, char_profiles_dict)
                for scene in scenes_list
            ]
            image_results = await asyncio.gather(*image_tasks, return_exceptions=True)
            
            # Log results
            successful_images = sum(1 for result in image_results if result is True)
            logger.info(f"Successfully generated {successful_images}/{len(scenes_list)} images for story {story.id}")
            
            story.scenes = scene_ids
            story.status = "completed"
            story.updated_at = datetime.utcnow()
            await story.save()
            
        except QuotaExceededError as e:
            # Quota exceeded - fallback should have been used, but if it wasn't, mark as failed
            logger.error(f"Quota exceeded error in story service: {str(e)}")
            story.status = "failed"
            story.updated_at = datetime.utcnow()
            await story.save()
            # Re-raise to be handled by API layer
            raise
        except Exception as e:
            logger.error(f"Error generating story content: {str(e)}", exc_info=True)
            story.status = "failed"
            story.updated_at = datetime.utcnow()
            await story.save()
            raise e
        
        return story
    
    async def get_user_stories(self, user: User) -> List[Story]:
        """Fetch all stories for user, sorted by creation date descending."""
        stories = await Story.find(
            Story.user_id == str(user.id)
        ).sort(-Story.created_at).to_list()
        return stories
    
    async def get_story_with_scenes(self, story_id: str, user: User) -> Story:
        """Get story by ID; raises ValueError if not found or not owned by user."""
        story = await Story.get(story_id)
        if not story or story.user_id != str(user.id):
            raise ValueError("Story not found")
        return story
    
    async def update_story(
        self,
        story_id: str,
        user: User,
        updates: Dict[str, Any]
    ) -> Story:
        """Update story fields; only updates provided keys."""
        story = await Story.get(story_id)
        if not story or story.user_id != str(user.id):
            raise ValueError("Story not found")
        
        for key, value in updates.items():
            if hasattr(story, key):
                setattr(story, key, value)
        
        story.updated_at = datetime.utcnow()
        await story.save()
        return story
    
    async def delete_story(self, story_id: str, user: User) -> bool:
        """Delete story and cascade to scenes and character profiles."""
        story = await Story.get(story_id)
        if not story or story.user_id != str(user.id):
            raise ValueError("Story not found")
        
        # Delete scenes
        scenes = await Scene.find(Scene.story_id == story_id).to_list()
        for scene in scenes:
            await scene.delete()
        
        # Delete character profiles
        chars = await CharacterProfile.find(
            CharacterProfile.story_id == story_id
        ).to_list()
        for char in chars:
            await char.delete()
        
        # Delete story
        await story.delete()
        return True

