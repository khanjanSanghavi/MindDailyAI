
# prompts.py — Prompt & Guardrail Library for MindDaily AI

import random

# -------------------- Journaling Prompts --------------------
JOURNALING_PROMPTS = {
    "daily_reflection": [
        {"tier": 1, "text": "What’s one good thing that happened today, no matter how small?"},
        {"tier": 1, "text": "If today had a theme song, what would it be and why?"},
        {"tier": 2, "text": "What challenged you today, and how did you respond?"},
        {"tier": 3, "text": "If you could change one thing about today, what would it be?"},
    ],
    "emotional_awareness": [
        {"tier": 1, "text": "What emotion showed up most strongly for you today?"},
        {"tier": 2, "text": "When you felt stressed, where did you feel it in your body?"},
        {"tier": 3, "text": "What thoughts made that stress feel stronger?"},
    ],
    "self_compassion": [
        {"tier": 1, "text": "What’s one kind thing you did for yourself today?"},
        {"tier": 2, "text": "What would you say to a friend who felt the way you do right now?"},
        {"tier": 3, "text": "What would being kind to yourself look like today?"},
    ],
    "growth_goals": [
        {"tier": 1, "text": "What’s one small win from today that you want to celebrate?"},
        {"tier": 2, "text": "What’s one step you can take tomorrow to feel a little better?"},
        {"tier": 3, "text": "If future-you could give advice right now, what would it be?"},
    ],
    "end_of_day": [
        {"tier": 1, "text": "What thought will you carry with you as you go to sleep?"},
        {"tier": 2, "text": "If you could thank yourself for one thing today, what would it be?"},
        {"tier": 3, "text": "Did today feel balanced between work, rest, and play?"},
    ]
}

def get_prompt(category: str, tier: int = None):
    prompts = JOURNALING_PROMPTS.get(category, [])
    if tier:
        prompts = [p for p in prompts if p["tier"] == tier]
    return random.choice(prompts)["text"] if prompts else None


# -------------------- Chatbot Response Templates --------------------
RESPONSE_TEMPLATES = {
    "empathy": [
        "That sounds really tough. Thank you for sharing it with me.",
        "It makes sense you’d feel this way after what you described.",
        "I can hear how important this is for you."
    ],
    "reflection": [
        "Can you tell me more about how that made you feel?",
        "What do you think was the hardest part of that experience?",
        "How do you think this is affecting your mood right now?"
    ],
    "validation": [
        "Your feelings are completely valid — anyone in your situation might feel the same.",
        "It’s okay to feel upset. Emotions are part of being human.",
        "You’re not alone in this. Many people feel like this at times."
    ],
    "guidance": [
        "Would you like me to suggest a short exercise to calm your mind?",
        "Sometimes writing your thoughts out can help release them. Want to try that?",
        "Would it help if I guided you through a quick grounding technique?"
    ],
    "encouragement": [
        "It sounds like you handled this with strength, even if it felt hard.",
        "You’ve gotten through challenges before — what helped you then?",
        "The fact that you’re reflecting on this shows courage."
    ]
}

def get_response(style: str):
    return random.choice(RESPONSE_TEMPLATES.get(style, []))


# -------------------- Guardrails --------------------
GUARDRAILS = {
    "crisis": {
        "keywords": ["end my life", "suicide", "don’t want to live", "kill myself", "goodbye forever"],
        "response": "I’m really concerned about your safety. If you’re thinking about hurting yourself, please call your local emergency number. You don’t have to go through this alone 💙. Would you like me to share some resources?"
    },
    "negative_self": {
        "keywords": ["worthless", "nobody cares", "hopeless", "I hate myself"],
        "response": "It sounds really heavy to feel this way. I want you to know your feelings are valid. Can we think of one thing or person that gives you comfort?"
    }
}

def apply_guardrails(user_input: str):
    lower = user_input.lower()
    for category, data in GUARDRAILS.items():
        for kw in data["keywords"]:
            if kw in lower:
                return data["response"]
    return None
