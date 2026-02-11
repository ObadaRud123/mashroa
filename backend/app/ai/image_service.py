"""
Image service: Stable Diffusion integration for scene image generation.

Supports Stability AI and generic APIs. Sanitizes prompts, saves images to uploads dir.
"""
import httpx
import base64
import os
from typing import Optional, Dict, Any
from app.core.config import settings
from app.ai.prompts import PromptTemplates


class ImageService:
    def __init__(self):
        self.api_url = settings.STABLE_DIFFUSION_API_URL
        self.api_key = settings.STABLE_DIFFUSION_API_KEY
        self.model = settings.STABLE_DIFFUSION_MODEL
    
    async def generate_image(
        self,
        prompt: str,
        negative_prompt: Optional[str] = None,
        width: int = 1024,
        height: int = 1024,
        steps: int = 30,
        guidance_scale: float = 7.5
    ) -> bytes:
        """
        Generate image via Stable Diffusion API. Returns raw PNG bytes.
        Raises ValueError if API not configured; raises Exception on API error.
        """
        import logging
        logger = logging.getLogger(__name__)
        
        if not self.api_url:
            logger.warning("Stable Diffusion API URL not configured, using placeholder")
            raise ValueError("Stable Diffusion API is not configured. Please set STABLE_DIFFUSION_API_URL in your environment variables.")
        
        sanitized_prompt = PromptTemplates.sanitize_prompt(prompt)
        
        # Default negative prompt
        if not negative_prompt:
            negative_prompt = "blurry, low quality, distorted, ugly, bad anatomy, watermark"
        
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                headers = {}
                if self.api_key:
                    headers["Authorization"] = f"Bearer {self.api_key}"
                
                # Check if this is Stability AI API (has /text-to-image in URL)
                is_stability_ai = "stability.ai" in self.api_url or "/text-to-image" in self.api_url
                
                if is_stability_ai:
                    # Stability AI API format
                    payload = {
                        "text_prompts": [
                            {"text": sanitized_prompt, "weight": 1.0},
                            {"text": negative_prompt, "weight": -1.0}
                        ],
                        "cfg_scale": guidance_scale,
                        "width": width,
                        "height": height,
                        "steps": steps,
                        "samples": 1
                    }
                    
                    response = await client.post(
                        self.api_url,  # Full URL already includes endpoint
                        json=payload,
                        headers=headers
                    )
                    
                    if response.status_code == 200:
                        result = response.json()
                        # Stability AI returns base64 images in artifacts array
                        if "artifacts" in result and len(result["artifacts"]) > 0:
                            image_data = base64.b64decode(result["artifacts"][0]["base64"])
                            return image_data
                        else:
                            raise ValueError("No image in Stability AI response")
                    else:
                        error_text = response.text
                        try:
                            error_json = response.json()
                            error_text = error_json.get("message", error_text)
                        except:
                            pass
                        raise Exception(f"Stability AI API error: {response.status_code} - {error_text}")
                else:
                    # Generic API format (for local or other services)
                    payload = {
                        "prompt": sanitized_prompt,
                        "negative_prompt": negative_prompt,
                        "width": width,
                        "height": height,
                        "num_inference_steps": steps,
                        "guidance_scale": guidance_scale,
                        "model": self.model
                    }
                    
                    # Try /generate endpoint first, then root
                    endpoints_to_try = [f"{self.api_url}/generate", self.api_url]
                    
                    last_error = None
                    for endpoint in endpoints_to_try:
                        try:
                            response = await client.post(
                                endpoint,
                                json=payload,
                                headers=headers
                            )
                            
                            if response.status_code == 200:
                                result = response.json()
                                # Try different response formats
                                if "image" in result:
                                    image_data = base64.b64decode(result["image"])
                                    return image_data
                                elif "image_url" in result:
                                    img_response = await client.get(result["image_url"])
                                    return img_response.content
                                elif "output" in result:
                                    # Some APIs return output array
                                    if isinstance(result["output"], list) and len(result["output"]) > 0:
                                        output = result["output"][0]
                                        if isinstance(output, str):
                                            image_data = base64.b64decode(output)
                                            return image_data
                                else:
                                    continue  # Try next endpoint
                            else:
                                last_error = f"API error: {response.status_code} - {response.text}"
                                continue
                        except Exception as e:
                            last_error = str(e)
                            continue
                    
                    # If all endpoints failed
                    raise Exception(last_error or "Failed to generate image from any endpoint")
        
        except Exception as e:
            logger.error(f"Failed to generate image: {str(e)}")
            # Re-raise the exception instead of silently returning placeholder
            raise Exception(f"Image generation failed: {str(e)}")
    
    def _create_placeholder_image(self) -> bytes:
        """Create a placeholder image when API is unavailable (legacy, not currently used)."""
        from PIL import Image, ImageDraw, ImageFont
        
        img = Image.new('RGB', (1024, 1024), color='lightgray')
        draw = ImageDraw.Draw(img)
        
        # Draw placeholder text
        try:
            font = ImageFont.truetype("arial.ttf", 40)
        except:
            font = ImageFont.load_default()
        
        text = "Image Generation\nPlaceholder"
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        position = ((1024 - text_width) // 2, (1024 - text_height) // 2)
        
        draw.text(position, text, fill='black', font=font)
        
        import io
        img_bytes = io.BytesIO()
        img.save(img_bytes, format='PNG')
        return img_bytes.getvalue()
    
    async def save_image(self, image_data: bytes, filename: str) -> str:
        """Save image bytes to uploads dir; returns URL path like /uploads/filename.png."""
        os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
        filepath = os.path.join(settings.UPLOAD_DIR, filename)
        
        with open(filepath, 'wb') as f:
            f.write(image_data)
        
        return f"/uploads/{filename}"

