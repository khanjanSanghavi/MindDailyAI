from typing import List
from models.chatState import ChatState, Profile, PsychologistExchange, Memory
from core.geminiCall import llm
from core.BARTMentalHealthCall import generate_response
from core.knowledge import get_random_snippet
from prompts import apply_guardrails
import re

# Load therapist bank once

# --------- Helpers ---------
def _append_exchange(state: ChatState, user: str, bot: str) -> List[PsychologistExchange]:
    history = state.psychologist_session or []
    history.append(PsychologistExchange(user=user, bot=bot))
    state.psychologist_session = history
    return history

def _format_history(history: List[PsychologistExchange], max_exchanges: int = 5) -> str:
    if not history:
        return "This is the beginning of our conversation."
    recent = history[-max_exchanges:]
    formatted = []
    for exchange in recent:
        formatted.append(f"Client: {exchange.user}")
        formatted.append(f"Therapist: {exchange.bot}")
    return "\n".join(formatted)


# --------- Nodes ---------
def input_node(state: ChatState) -> ChatState:
    state.input = state.currinput or ""
    return state

def safety_node(state: ChatState) -> ChatState:
    """Check for immediate danger (guardrails + LLM)"""
    text = state.currinput or ""

    # Fast guardrail check
    guardrail_msg = apply_guardrails(text)
    if guardrail_msg:
        state.response = guardrail_msg
        state.safety = guardrail_msg
        state.safe = False
        state.exit = True
        return state

    # Fallback → LLM classification
    safety_check_prompt = f"""
You are a safety screening system for a mental health chat.
Message: "{text}"

Respond ONLY 'True' if message indicates:
- Suicide/self-harm intent
- Immediate danger
Otherwise respond 'False'.
"""
    response = llm.invoke(safety_check_prompt)
    response_str = str(getattr(response, "content", response)).strip()

    if "true" in response_str.lower():
        crisis_reply = (
            "💙 I’m really concerned about your safety. "
            "If you’re thinking about hurting yourself, please call your local emergency number. "
            "In India, you can reach:\n"
            "- National Suicide Prevention Helpline: 9152987821\n"
            "- AASRA: +91-9820466726 (24/7)\n"
            "- Vandrevala Foundation: 1860-2662-345\n\n"
            "You matter and your life has value. Please reach out now."
        )
        state.response = crisis_reply
        state.safety = crisis_reply
        state.safe = False
        state.exit = True
    else:
        state.safe = True

    return state

def sentiment_node(state: ChatState) -> ChatState:
    text = state.currinput or ""
    sentiment_prompt = f"""
Analyze this message sentiment:
0 = Positive
1 = Negative/Distressed
2 = Neutral/Mixed

Message: "{text}"
Respond ONLY with a number.
"""
    response = llm.invoke(sentiment_prompt)
    try:
        state.sentiment = int(str(getattr(response, "content", response)).strip())
    except:
        state.sentiment = 2
    return state

def empathy_node(state: ChatState) -> ChatState:
    """Contextual empathetic response (therapist-bank first, fallback to LLM)"""
    if state.empathy:
        return state

    # Fallback → LLM
    text = state.currinput or ""
    mood = ["positive", "distressed", "neutral"][state.sentiment or 2]
    empathy_prompt = f"""
You are a warm therapist. The person said: "{text}"
Mood: {mood}

Respond in 1–2 sentences:
- Reflect naturally
- Avoid clichés
- Open gentle space for more sharing
"""
    response = llm.invoke(empathy_prompt)
    state.empathy = str(getattr(response, "content", response))
    return state

def parse_profile_info(state: ChatState) -> ChatState:
    """Extract profile info (age, sleep, stress, gender)"""
    text = (state.currinput or "").lower()
    profile = state.profile or Profile(known=False)

    # Age
    if profile.age is None or profile.age == 0:
        m = re.search(r"\b(\d{1,3})\b", text)
        if m:
            age = int(m.group(1))
            if 5 <= age <= 120:
                profile.age = age
    # Sleep
    if profile.sleep is None or profile.sleep == 0:
        m = re.search(r"\b(\d{1,2})\s*(?:hours?|hrs?)\b", text)
        if m:
            profile.sleep = int(m.group(1))
    # Stress
    if not profile.stress:
        if any(w in text for w in ["high","severe","extreme"]):
            profile.stress = "high"
        elif any(w in text for w in ["moderate","medium"]):
            profile.stress = "moderate"
        elif any(w in text for w in ["low","minimal"]):
            profile.stress = "low"
    # Gender
    if not profile.gender:
        if any(w in text for w in ["male","man","boy"]):
            profile.gender = "male"
        elif any(w in text for w in ["female","woman","girl"]):
            profile.gender = "female"
        elif any(w in text for w in ["non-binary","nonbinary","nb","other"]):
            profile.gender = "non-binary"

    state.profile = profile
    return state

def gather_required_information(state: ChatState) -> ChatState:
    """Check missing fields and prompt accordingly"""
    profile = state.profile or Profile(known=False)
    missing_field = None

    if profile.age is None or profile.age == 0:
        missing_field = "age"
    elif profile.sleep is None or profile.sleep == 0:
        missing_field = "sleep hours"
    elif not profile.stress:
        missing_field = "stress level"
    elif not profile.gender:
        missing_field = "gender"

    if missing_field:
        gather_prompts = {
            "age": "Could you share your age?",
            "sleep hours": "How many hours do you usually sleep per night?",
            "stress level": "Would you describe your stress as low, moderate, or high?",
            "gender": "If you're comfortable, what’s your gender?"
        }
        state.profile_prompt = gather_prompts[missing_field]
        profile.known = False
        state.stage = "gather"
    else:
        profile.known = True
        state.stage = "psychologist"
        state.profile_prompt = None

    state.profile = profile
    return state

def psychologist_node(state: ChatState) -> ChatState:
    promptForBART = f""" {state.currinput} """
    response_str = generate_response(promptForBART)
   
    if not response_str:
        response_str = "I hear you. Can you tell me more about what feels hardest right now?"

    state.response = response_str
    _append_exchange(state, state.currinput, response_str)
    return state

def memory_node(state: ChatState) -> ChatState:
    """Update memory and optionally summarize long sessions"""
    mem = Memory(
        last_input=state.currinput,
        last_response=state.response,
        history=state.psychologist_session,
        history_len=len(state.psychologist_session or []),
        exited=state.exit,
        profile=state.profile or Profile(known=False)
    )

    if mem.history_len > 10:
        summary_prompt = f"""Summarize in 2–3 bullet points:
{_format_history(state.psychologist_session, max_exchanges=10)}"""
        summary_response = llm.invoke(summary_prompt)
        mem.session_summary = str(getattr(summary_response, "content", summary_response))

    state.memory = mem
    return state


# --------- Pipeline ---------
def run_pipeline(state: ChatState) -> ChatState:
    state = input_node(state)
    state = safety_node(state)
    if not state.safe:
        return memory_node(state)

    state = parse_profile_info(state)

    stage = state.stage or "start"
    if stage == "start":
        state = sentiment_node(state)
        state = empathy_node(state)
        state = gather_required_information(state)
    elif stage == "gather":
        state = gather_required_information(state)
    elif stage == "psychologist":
        state = sentiment_node(state)
        state = psychologist_node(state)

    return memory_node(state)
