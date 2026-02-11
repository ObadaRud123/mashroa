"""
Scene API: generate scene images, accept/reject scenes.

Uses Stable Diffusion for image generation. Validates scene ownership via story.
"""
from fastapi import APIRouter, HTTPException, status, Depends
import logging
from app.schemas.story import SceneGenerateRequest
from app.models.user import User
from app.core.dependencies import get_current_user
from app.services.scene_service import SceneService

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/scene", tags=["Scenes"])


@router.post("/generate")
async def generate_scene_image(
    request: SceneGenerateRequest,
    current_user: User = Depends(get_current_user)
):
    """Generate or regenerate Stable Diffusion image for a scene."""
    try:
        scene_service = SceneService()
        image_metadata = await scene_service.generate_scene_image(
            scene_id=request.scene_id,
            user=current_user,
            regenerate=request.regenerate,
            custom_prompt=request.custom_prompt
        )
        
        return {
            "id": str(image_metadata.id),
            "scene_id": image_metadata.scene_id,
            "image_url": image_metadata.image_url,
            "status": image_metadata.status,
            "prompt": image_metadata.prompt
        }
    except ValueError as e:
        error_msg = str(e)
        logger.warning(f"Image generation configuration error: {error_msg}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_msg
        )
    except Exception as e:
        error_msg = str(e)
        logger.error(f"Image generation error: {error_msg}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate image: {error_msg}"
        )


@router.post("/{scene_id}/accept")
async def accept_scene(
    scene_id: str,
    current_user: User = Depends(get_current_user)
):
    """Mark scene as accepted (user approves generated image)."""
    try:
        scene_service = SceneService()
        scene = await scene_service.accept_scene(scene_id, current_user)
        return {"message": "Scene accepted", "scene_id": str(scene.id)}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.post("/{scene_id}/reject")
async def reject_scene(
    scene_id: str,
    current_user: User = Depends(get_current_user)
):
    """Mark scene as rejected (user wants to regenerate image)."""
    try:
        scene_service = SceneService()
        scene = await scene_service.reject_scene(scene_id, current_user)
        return {"message": "Scene rejected", "scene_id": str(scene.id)}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )

