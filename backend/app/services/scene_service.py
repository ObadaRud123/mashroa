"""
Scene service: generate scene images, accept/reject scenes.

Validates ownership via story. Uses ImageService for Stable Diffusion.
"""
import uuid
from typing import Optional
from app.models.story import Scene, ImageMetadata, CharacterProfile
from app.models.user import User
from app.ai.image_service import ImageService
from app.ai.llm_service import LLMService
from app.ai.prompts import PromptTemplates
from app.core.config import settings
from datetime import datetime


class SceneService:
    def __init__(self):
        self.image_service = ImageService()
        self.llm_service = LLMService()
    
    async def generate_scene_image(
        self,
        scene_id: str,
        user: User,
        regenerate: bool = False,
        custom_prompt: Optional[str] = None
    ) -> ImageMetadata:
        """
        Generate or regenerate scene image via Stable Diffusion.
        Uses custom_prompt if provided, else builds prompt from scene text + characters.
        """
        scene = await Scene.get(scene_id)
        if not scene:
            raise ValueError("Scene not found")
        
        # Verify story ownership
        from app.models.story import Story
        story = await Story.get(scene.story_id)
        if not story or story.user_id != str(user.id):
            raise ValueError("Unauthorized")
        
        # Get character profiles
        char_profiles = await CharacterProfile.find(
            CharacterProfile.story_id == scene.story_id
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
        
        # Determine prompt
        if custom_prompt:
            prompt = PromptTemplates.sanitize_prompt(custom_prompt)
        else:
            prompt = PromptTemplates.get_image_prompt(
                scene_text=scene.text,
                character_profiles=char_profiles_dict,
                style=story.style,
                scene_number=scene.scene_number,
                language=story.language
            )
        
        # Create image metadata
        image_metadata = ImageMetadata(
            scene_id=scene_id,
            image_url="",
            prompt=prompt,
            generation_params={
                "width": 1024,
                "height": 1024,
                "steps": 30,
                "guidance_scale": 7.5
            },
            status="pending"
        )
        await image_metadata.insert()
        
        # Generate image (in background ideally, but here we do it synchronously)
        import logging
        logger = logging.getLogger(__name__)
        
        try:
            image_data = await self.image_service.generate_image(
                prompt=prompt,
                width=1024,
                height=1024
            )
            
            # Save image
            filename = f"{scene_id}_{uuid.uuid4().hex[:8]}.png"
            image_url = await self.image_service.save_image(image_data, filename)
            
            image_metadata.image_url = image_url
            image_metadata.status = "completed"
            await image_metadata.save()
            
            # Update scene
            scene.image_metadata_id = str(image_metadata.id)
            scene.image_url = image_url
            if custom_prompt:
                scene.prompt = prompt
            from datetime import datetime
            scene.updated_at = datetime.utcnow()
            await scene.save()
            
            logger.info(f"Image generated successfully for scene {scene_id}")
            
        except ValueError as e:
            # Configuration error - provide helpful message
            error_msg = str(e)
            logger.error(f"Image generation configuration error: {error_msg}")
            image_metadata.status = "failed"
            await image_metadata.save()
            raise ValueError(f"Image generation is not configured. {error_msg}")
        except Exception as e:
            error_msg = str(e)
            logger.error(f"Image generation failed: {error_msg}")
            image_metadata.status = "failed"
            await image_metadata.save()
            raise Exception(f"Failed to generate image: {error_msg}")
        
        return image_metadata
    
    async def accept_scene(self, scene_id: str, user: User) -> Scene:
        """Mark scene as accepted; raises ValueError if not found or unauthorized."""
        scene = await Scene.get(scene_id)
        if not scene:
            raise ValueError("Scene not found")
        
        # Verify ownership
        from app.models.story import Story
        story = await Story.get(scene.story_id)
        if not story or story.user_id != str(user.id):
            raise ValueError("Unauthorized")
        
        scene.accepted = True
        scene.updated_at = datetime.utcnow()
        await scene.save()
        return scene
    
    async def reject_scene(self, scene_id: str, user: User) -> Scene:
        """Mark scene as rejected; raises ValueError if not found or unauthorized."""
        scene = await Scene.get(scene_id)
        if not scene:
            raise ValueError("Scene not found")
        
        # Verify ownership
        from app.models.story import Story
        story = await Story.get(scene.story_id)
        if not story or story.user_id != str(user.id):
            raise ValueError("Unauthorized")
        
        scene.accepted = False
        scene.updated_at = datetime.utcnow()
        await scene.save()
        return scene

