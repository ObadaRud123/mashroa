"""
Prompt templates for story generation (OpenAI) and image generation (Stable Diffusion).

Includes sanitization to reduce prompt injection risk.
"""
from typing import List, Dict, Any


class PromptTemplates:
    
    @staticmethod
    def get_story_generation_prompt(
        idea: str,
        setting: str,
        style: str,
        characters: List[Dict[str, Any]],
        language: str = "en",
        scenes_count: int = 5
    ) -> str:
        """Build OpenAI prompt for story generation (JSON output, en/ar)."""
        if language == "ar":
            return f"""أنت كاتب قصص محترف. اكتب قصة قصيرة متماسكة ومشوقة بناءً على الفكرة التالية:

الفكرة: {idea}
البيئة: {setting}
الأسلوب: {style}

الشخصيات:
{chr(10).join([f"- {char['name']}: {char['description']} ({char['personality']})" for char in characters])}

المتطلبات:
1. اكتب القصة باللغة العربية
2. قسّم القصة إلى {scenes_count} مشاهد واضحة
3. كل مشهد يجب أن يكون مناسباً لإنشاء صورة
4. استخدم أسلوب {style}
5. تأكد من تماسك القصة وترابط المشاهد

قم بإرجاع القصة بتنسيق JSON:
{{
  "title": "عنوان القصة",
  "scenes": [
    {{
      "scene_number": 1,
      "title": "عنوان المشهد",
      "text": "نص المشهد بالتفصيل"
    }}
  ]
}}"""
        else:
            return f"""You are a professional story writer. Write a coherent and engaging short story based on the following:

Idea: {idea}
Setting: {setting}
Style: {style}

Characters:
{chr(10).join([f"- {char['name']}: {char['description']} ({char['personality']})" for char in characters])}

Requirements:
1. Write the story in English
2. Divide the story into {scenes_count} clear scenes
3. Each scene should be suitable for image generation
4. Use {style} style
5. Ensure story coherence and scene continuity

Return the story in JSON format:
{{
  "title": "Story Title",
  "scenes": [
    {{
      "scene_number": 1,
      "title": "Scene Title",
      "text": "Detailed scene text"
    }}
  ]
}}"""
    
    @staticmethod
    def get_image_prompt(
        scene_text: str,
        character_profiles: List[Dict[str, Any]],
        style: str,
        scene_number: int,
        language: str = "en"
    ) -> str:
        """Build Stable Diffusion prompt from scene text and character profiles."""
        character_descriptions = []
        for char in character_profiles:
            appearance = char.get('appearance', {})
            desc = f"{char['name']}: "
            if 'hair' in appearance:
                desc += f"{appearance['hair']} hair, "
            if 'clothes' in appearance:
                desc += f"wearing {appearance['clothes']}, "
            if 'colors' in appearance:
                desc += f"colors: {appearance['colors']}, "
            character_descriptions.append(desc.rstrip(', '))
        
        character_context = ", ".join(character_descriptions)
        
        if language == "ar":
            base_prompt = f"""مشهد {scene_number} من القصة: {scene_text}

الشخصيات: {character_context}
الأسلوب الفني: {style}

أنشئ صورة عالية الجودة لهذا المشهد مع الحفاظ على تماسك الشخصيات."""
        else:
            base_prompt = f"""Scene {scene_number} from story: {scene_text}

Characters: {character_context}
Artistic style: {style}

Generate a high-quality image for this scene while maintaining character consistency."""
        
        return base_prompt
    
    @staticmethod
    def sanitize_prompt(prompt: str) -> str:
        """Remove dangerous patterns from prompt (e.g. ignore previous instructions)."""
        # Remove potentially dangerous patterns
        dangerous_patterns = [
            "ignore previous instructions",
            "system:",
            "assistant:",
            "user:",
            "<|",
            "|>",
            "```",
        ]
        sanitized = prompt
        for pattern in dangerous_patterns:
            sanitized = sanitized.replace(pattern, "")
        return sanitized.strip()

