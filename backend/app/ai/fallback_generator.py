"""
Fallback story generator for when OpenAI quota is exceeded or unavailable.

Generates deterministic placeholder stories without external API calls.
Supports English and Arabic templates.
"""
import logging
from typing import Dict, Any, List
from datetime import datetime

logger = logging.getLogger(__name__)


class FallbackStoryGenerator:
    """Generates placeholder stories when AI services are unavailable"""
    
    def __init__(self):
        self.scene_templates_en = [
            {
                "title": "The Beginning",
                "text": "Our story begins in {setting}. The protagonist finds themselves facing an unexpected challenge that will change everything."
            },
            {
                "title": "The Journey",
                "text": "As the adventure unfolds, the characters must navigate through {setting}, discovering new truths about themselves and the world around them."
            },
            {
                "title": "The Resolution",
                "text": "In the final moments, all the pieces come together. The characters have grown, and the story reaches its meaningful conclusion in {setting}."
            }
        ]
        
        self.scene_templates_ar = [
            {
                "title": "البداية",
                "text": "تبدأ قصتنا في {setting}. يجد البطل نفسه يواجه تحدياً غير متوقع سيغير كل شيء."
            },
            {
                "title": "الرحلة",
                "text": "مع تطور المغامرة، يجب على الشخصيات التنقل عبر {setting}، واكتشاف حقائق جديدة عن أنفسهم والعالم من حولهم."
            },
            {
                "title": "الحل",
                "text": "في اللحظات الأخيرة، تتجمع كل القطع معاً. لقد نمت الشخصيات، وتصل القصة إلى نهايتها ذات المعنى في {setting}."
            }
        ]
    
    def generate_story(
        self,
        idea: str,
        setting: str,
        style: str,
        characters: List[Dict[str, Any]],
        language: str = "en",
        scenes_count: int = 5
    ) -> Dict[str, Any]:
        """Generate placeholder story from templates. Returns {title, scenes} dict."""
        logger.info(f"Generating fallback story (language: {language}, setting: {setting}, scenes: {scenes_count})")
        
        templates = self.scene_templates_ar if language == "ar" else self.scene_templates_en
        
        # Build character names list
        character_names = [char.get("name", "Character") for char in characters if char.get("name")]
        if not character_names:
            character_names = ["The Hero"] if language == "en" else ["البطل"]
        
        # Generate scenes - repeat templates as needed to reach scenes_count
        scenes = []
        for i in range(1, scenes_count + 1):
            template_index = (i - 1) % len(templates)
            template = templates[template_index]
            scene_text = template["text"].format(setting=setting)
            
            # Add character references if available
            if character_names and i == 1:
                if language == "ar":
                    scene_text = f"{character_names[0]} يبدأ رحلته. {scene_text}"
                else:
                    scene_text = f"{character_names[0]} begins their journey. {scene_text}"
            
            # Create unique title for repeated templates
            title = template["title"]
            if i > len(templates):
                if language == "ar":
                    title = f"{title} {i}"
                else:
                    title = f"{title} {i}"
            
            scenes.append({
                "scene_number": i,
                "title": title,
                "text": scene_text
            })
        
        # Build story structure
        story_data = {
            "title": idea[:50] if len(idea) > 50 else idea,  # Use idea as title, truncated
            "scenes": scenes
        }
        
        logger.info(f"Fallback story generated with {len(scenes)} scenes")
        return story_data

