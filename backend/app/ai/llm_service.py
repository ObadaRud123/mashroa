"""
LLM service: story generation via OpenAI with model fallback and quota handling.

Falls back to secondary model if primary unavailable, or to local FallbackStoryGenerator
when quota exceeded. Supports both English and Arabic.
"""
import json
import re
import logging
from typing import Dict, Any, List
from openai import AsyncOpenAI
from openai import APIError
from app.core.config import settings
from app.ai.prompts import PromptTemplates
from app.ai.fallback_generator import FallbackStoryGenerator

logger = logging.getLogger(__name__)


class LLMService:
    def __init__(self):
        self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY) if settings.OPENAI_API_KEY else None
        self.primary_model = settings.OPENAI_MODEL
        self.fallback_model = settings.OPENAI_FALLBACK_MODEL
        self.fallback_generator = FallbackStoryGenerator() if settings.ENABLE_AI_FALLBACK else None
        self.ai_provider = settings.AI_PROVIDER
    
    async def _call_openai(
        self,
        messages: List[Dict[str, str]],
        model: str,
        temperature: float = 0.8,
        max_tokens: int = 2000
    ) -> str:
        """Call OpenAI chat completions; raises QuotaExceededError or ModelNotFoundError on failure."""
        try:
            response = await self.client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens
            )
            return response.choices[0].message.content
        except APIError as e:
            error_message = str(e)
            error_code = None
            status_code = getattr(e, 'status_code', None)
            
            # Try to extract error information
            if status_code == 404:
                error_code = 'model_not_found'
            elif hasattr(e, 'body'):
                try:
                    if isinstance(e.body, dict):
                        error_info = e.body.get('error', {})
                        error_code = error_info.get('code')
                        error_message = error_info.get('message', error_message)
                except:
                    pass
            
            # Check for quota exceeded (429 or insufficient_quota)
            is_quota_exceeded = (
                status_code == 429 or
                error_code == 'insufficient_quota' or
                'insufficient_quota' in error_message.lower() or
                'quota' in error_message.lower() and 'exceeded' in error_message.lower() or
                'billing' in error_message.lower() and 'not active' in error_message.lower()
            )
            
            # Check for model_not_found
            is_model_not_found = (
                error_code == 'model_not_found' or
                'model_not_found' in error_message.lower() or
                'does not exist' in error_message.lower() or
                'do not have access' in error_message.lower() or
                status_code == 404
            )
            
            if is_quota_exceeded:
                logger.error(f"OpenAI quota exceeded for model '{model}': {error_message}")
                raise QuotaExceededError(f"OpenAI quota exceeded: {error_message}")
            elif is_model_not_found:
                logger.warning(f"Model '{model}' not found or unavailable: {error_message}")
                raise ModelNotFoundError(f"Model '{model}' is not available")
            # Re-raise other API errors
            raise
        except Exception as e:
            # Wrap other exceptions
            raise Exception(f"OpenAI API error: {str(e)}")

    async def generate_story(
        self,
        idea: str,
        setting: str,
        style: str,
        characters: List[Dict[str, Any]],
        language: str = "en",
        scenes_count: int = 5
    ) -> Dict[str, Any]:
        """
        Generate story JSON. Tries primary model, then fallback model, then local fallback.
        Returns dict with keys: title, scenes (list of {scene_number, title, text}).
        """
        # Check if fallback mode is forced
        if self.ai_provider == "fallback" or not self.client:
            if self.fallback_generator:
                logger.info("Using fallback story generator (provider set to fallback or no API key)")
                return self.fallback_generator.generate_story(idea, setting, style, characters, language, scenes_count)
            else:
                raise ValueError("Fallback generator is disabled and OpenAI is not available")
        
        prompt = PromptTemplates.get_story_generation_prompt(
            idea=idea,
            setting=setting,
            style=style,
            characters=characters,
            language=language,
            scenes_count=scenes_count
        )
        
        sanitized_prompt = PromptTemplates.sanitize_prompt(prompt)
        
        messages = [
            {"role": "system", "content": "You are a professional story writer. Always return valid JSON."},
            {"role": "user", "content": sanitized_prompt}
        ]
        
        # Try primary model first
        model_used = self.primary_model
        quota_exceeded = False
        
        try:
            logger.info(f"Attempting to generate story with model: {self.primary_model}")
            content = await self._call_openai(
                messages=messages,
                model=self.primary_model,
                temperature=0.8,
                max_tokens=2000
            )
        except QuotaExceededError:
            quota_exceeded = True
            logger.error("OpenAI quota exceeded on primary model")
            # Don't retry with fallback model if quota is exceeded - use local fallback
            if self.fallback_generator:
                logger.info("Switching to local fallback story generator due to quota exhaustion")
                return self.fallback_generator.generate_story(idea, setting, style, characters, language, scenes_count)
            else:
                raise QuotaExceededError("OpenAI quota exceeded and fallback generator is disabled")
        except ModelNotFoundError:
            # Fallback to secondary model
            logger.warning(f"Primary model '{self.primary_model}' unavailable, falling back to '{self.fallback_model}'")
            try:
                content = await self._call_openai(
                    messages=messages,
                    model=self.fallback_model,
                    temperature=0.8,
                    max_tokens=2000
                )
                model_used = self.fallback_model
            except QuotaExceededError:
                quota_exceeded = True
                logger.error("OpenAI quota exceeded on fallback model")
                if self.fallback_generator:
                    logger.info("Switching to local fallback story generator due to quota exhaustion")
                    return self.fallback_generator.generate_story(idea, setting, style, characters, language, scenes_count)
                else:
                    raise QuotaExceededError("OpenAI quota exceeded and fallback generator is disabled")
            except ModelNotFoundError:
                if self.fallback_generator:
                    logger.warning("Both OpenAI models unavailable, using local fallback")
                    return self.fallback_generator.generate_story(idea, setting, style, characters, language, scenes_count)
                else:
                    raise Exception(
                        f"Both models are unavailable. Primary: '{self.primary_model}', "
                        f"Fallback: '{self.fallback_model}'. Please check your OpenAI account access."
                    )
        except Exception as e:
            # For other errors, try fallback generator if enabled
            if self.fallback_generator:
                logger.warning(f"OpenAI error occurred: {str(e)}, using fallback generator")
                return self.fallback_generator.generate_story(idea, setting, style, characters, language, scenes_count)
            raise Exception(f"Failed to generate story with {model_used}: {str(e)}")
        
        # Extract JSON from response (only if we got content from OpenAI)
        if not quota_exceeded:
            try:
                json_match = re.search(r'\{.*\}', content, re.DOTALL)
                if json_match:
                    story_data = json.loads(json_match.group())
                    logger.info(f"Story generated successfully using model: {model_used}")
                    return story_data
                else:
                    raise ValueError("No valid JSON found in response")
            except json.JSONDecodeError as e:
                raise Exception(f"Failed to parse JSON response from {model_used}: {str(e)}")
    
    async def enhance_scene_description(
        self,
        scene_text: str,
        character_profiles: List[Dict[str, Any]],
        style: str,
        language: str = "en"
    ) -> str:
        """Enhance scene text for image generation; returns original text on failure."""
        if not self.client:
            return scene_text
        
        if language == "ar":
            prompt = f"""حسّن الوصف التالي للمشهد ليكون مناسباً أكثر لتوليد صورة:

المشهد: {scene_text}
الأسلوب: {style}

قم بإرجاع وصف محسّن ومفصّل للمشهد."""
        else:
            prompt = f"""Enhance the following scene description to be more suitable for image generation:

Scene: {scene_text}
Style: {style}

Return an enhanced and detailed scene description."""
        
        messages = [
            {"role": "system", "content": "You are an expert at creating detailed visual descriptions."},
            {"role": "user", "content": PromptTemplates.sanitize_prompt(prompt)}
        ]
        
        try:
            # Try primary model first
            try:
                content = await self._call_openai(
                    messages=messages,
                    model=self.primary_model,
                    temperature=0.7,
                    max_tokens=300
                )
                return content.strip()
            except ModelNotFoundError:
                # Fallback to secondary model
                logger.warning(f"Primary model '{self.primary_model}' unavailable for scene enhancement, using fallback")
                content = await self._call_openai(
                    messages=messages,
                    model=self.fallback_model,
                    temperature=0.7,
                    max_tokens=300
                )
                return content.strip()
        except Exception as e:
            logger.error(f"Failed to enhance scene description: {str(e)}")
            return scene_text


class ModelNotFoundError(Exception):
    """Raised when OpenAI model is not available or not found."""
    pass


class QuotaExceededError(Exception):
    """Raised when OpenAI API quota is exceeded (429 / insufficient_quota)."""
    pass

