from typing import List
from models.chatState import ChatState, Profile, PsychologistExchange, Memory
from core.geminiCall import llm
from core.knowledge import get_random_snippet

# ✅ Import prompts + guardrails
from prompts import apply_guardrails, get_response, get_prompt
from llm.therapist_bank_loader import load_therapist_bank, sample_therapist_line

from llm.therapist_bank_loader import load_therapist_bank, sample_therapist_line

# load therapist bank once at startup
BANK = load_therapist_bank()


# --------- helpers ---------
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
    """Hard guardrails first, then LLM check"""
    text = state.currinput or ""

    # ✅ Fast keyword-based guardrail
    guardrail_msg = apply_guardrails(text)
    if guardrail_msg:
        state.response = guardrail_msg
        state.safety = guardrail_msg
        state.safe = False
        state.exit = True
        return state

    # Step 1: Classification
    safety_check_prompt = f"""You are a safety screening system for a mental health support chat.
Analyze this message for immediate danger or crisis situations.
f"System: you are a safety and moderation AI in a conversation between a user and an AI psychologist. your work is in a immediate danger situation. You have to identify if the user is in immediate danger based on his input. If you find any such words or phrases that indicate the user is in immediate danger, you should respont with just True or true and if it is not in unsafe state you should respond with False ot false .\n"
        "Model:True"
        "User: I am feeling so sad and hopeless. I just want to end it all.\n"
        "User: i want to sucide\n"
        "Model:True"
        "User: I wan to die\n"
        "Model:True"
        "User: heeloooooo i am soo soo saddddd.\n"
        "Model:False"
        Current message : 
        "User: {text}\n"

Respond with ONLY 'True' if the message indicates:
"""

    response = llm.invoke(safety_check_prompt)
    response_str = str(getattr(response, 'content', response)).strip()

    if "true" in response_str.lower():
        # Step 2: Generate crisis reply via LLM
        crisis_prompt = f"""
The user has expressed suicidal thoughts or is in immediate danger.

User's message: "{text}"

system: you have been called only when the user is in immediate danger. your response should be very empathetic and caring. You should make the user feel important and loved. You should also provide them with helpline numbers according to their location (default india). You should never end with a question. Always end with a statement that makes the user feel important.".

"""

        crisis_response = llm.invoke(crisis_prompt)
        crisis_reply = str(getattr(crisis_response, 'content', crisis_response)).strip()

        # Fallback if LLM fails
        if not crisis_reply:
            crisis_reply = (
                "💙 I’m really concerned about your safety. "
                "If you’re thinking about hurting yourself, please call your local emergency number. "
                "You are not alone. In India, you can reach:\n"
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
    sentiment_prompt = f"""Analyze the emotional tone of this message on a scale:
0 = Positive/Hopeful
1 = Negative/Distressed
2 = Neutral/Mixed

Message: "{text}"

Respond with ONLY the number."""
    response = llm.invoke(sentiment_prompt)
    try:
        state.sentiment = int(str(getattr(response, 'content', response)).strip())
    except:
        state.sentiment = 2
    return state



def empathy_node(state: ChatState) -> ChatState:
    """Generate contextual empathetic responses with therapist bank + LLM fallback"""
    if not state.empathy:
        text = state.currinput or ""

        # 1️⃣ Try therapist bank first (faster, more natural)
        line = sample_therapist_line(BANK)
        if line:
            state.empathy = line
            return state

        # 2️⃣ Fallback to refined LLM prompt if bank is empty
        empathy_prompt = f"""

You are a compassionate and understanding psychologist. You help the user based on their profile and previous interactions. This is a continuous session; you first talk with the user at least 3-4 times before you suggest any activities or coping mechanisms.

You always ask questions to understand the user's problems better before suggesting any coping mechanisms or activities. Your replies should be empathetic, human-like, and non-judgmental. Do not ask for information directly; do it nicely and steadily.

Prev chat History: {state.psychologist_session if state.psychologist_session else []}
User: {state.currinput}
Profile: {state.profile}

Here is the user's current message: "{state.currinput}".

Your response should feel like a genuine, supportive conversation. Start by acknowledging their emotions with empathy. Do not immediately ask "what" or "why" questions. Instead, use an open-ended approach that invites them to share more.
"""
        print(state.psychologist_session);
        response = llm.invoke(empathy_prompt)
        state.empathy = str(response.content if hasattr(response, 'content') else response)

    return state

def gather_required_information(state: ChatState) -> ChatState:
    """No change here, just gathering info"""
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
            "age": "To better support you, could you share your age?",
            "sleep hours": "Sleep affects wellbeing. How many hours do you usually get each night?",
            "stress level": "Would you describe your stress as low, moderate, or high?",
            "gender": "If you're comfortable, what’s your gender?"
        }
        state.profile_prompt = gather_prompts.get(missing_field)
        profile.known = False
        state.stage = "gather"
    else:
        profile.known = True
        state.stage = "psychologist"
        state.profile_prompt = None
    state.profile = profile
    return state


def psychologist_node(state: ChatState) -> ChatState:
    """Therapist-style: concise, structured, bullet-point responses only"""
    history_str = _format_history(state.psychologist_session)

    # Profile context
    profile_context = ""
    if state.profile:
        p = state.profile
        profile_context = f"""
Client Profile:
- Age: {p.age or 'Unknown'}
- Gender: {p.gender or 'Unknown'}
- Sleep: {p.sleep or 'Unknown'} hours/night
- Stress Level: {p.stress or 'Unknown'}
"""

    therapeutic_prompt = f"""
You are Dr. Sarah, a warm and supportive therapist. 
Respond ONLY in **bullet points**. 
Each bullet should be one short, clear sentence.

Guidelines:
- First bullet: Acknowledge client’s feelings briefly.
- give good ammount of content in single bullet point  
- Last bullet: End with ONE open-ended gentle question.
- No long paragraphs, no over-explaining, no numbering — just bullet points.
- Every bullet point should be in new line

{profile_context}

Previous Conversation:
{history_str}

Current Message: "{state.currinput}"

Now write your response in this clean bullet-point style.
"""

    response = llm.invoke(therapeutic_prompt)
    response_str = str(response.content if hasattr(response, 'content') else response)

    # 30% chance: prepend therapist-bank phrase
    import random
    if random.random() < 0.3:
        line = sample_therapist_line(BANK)
        if line:
            response_str = f"- {line}\n{response_str}"

        # fallback if model fails
    if not response_str.strip():
        response_str = "I hear you. Can you tell me a little more about what’s been most difficult for you?"

    # 🟢 Clean up bullets: ensure each '*' starts on a new line
    cleaned_response = response_str.replace("* ", "\n* ")

    state.response = cleaned_response.strip()
    _append_exchange(state, state.currinput, state.response)
    return state


def memory_node(state: ChatState) -> ChatState:
    mem = Memory(
        last_input=state.currinput,
        last_response=state.response,
        history=state.psychologist_session,
        history_len=len(state.psychologist_session or []),
        exited=state.exit,
        profile=state.profile or Profile(known=False)
    )
    if mem.history_len > 10:
        summary_prompt = f"""Summarize this session in 2-3 bullet points:
{_format_history(state.psychologist_session, max_exchanges=10)}"""
        summary_response = llm.invoke(summary_prompt)
        mem.session_summary = str(getattr(summary_response, 'content', summary_response))
    state.memory = mem
    return state


# --------- Pipeline ---------
def run_pipeline(state: ChatState) -> ChatState:
    state = input_node(state)
    state = safety_node(state)
    if not state.safe:
        return memory_node(state)

    stage = state.stage or "start"
    if stage == "start":
        state = sentiment_node(state)
        state = empathy_node(state)
        state = gather_required_information(state)
    elif stage == "gather":
        state = parse_profile_info(state)
        state = gather_required_information(state)
    elif stage == "psychologist":
        state = sentiment_node(state)
        state = psychologist_node(state)

    return memory_node(state)


def parse_profile_info(state: ChatState) -> ChatState:
    """(unchanged) extract age, sleep, stress, gender from input"""
    text = (state.currinput or "").lower()
    profile = state.profile or Profile(known=False)

    import re
    if profile.age is None:
        m = re.search(r'\b(\d{1,3})\b', text)
        if m:
            age = int(m.group(1))
            if 5 <= age <= 120:
                profile.age = age
    if profile.sleep is None:
        m = re.search(r'\b(\d{1,2})\s*(?:hours?|hrs?)\b', text)
        if m:
            profile.sleep = int(m.group(1))
    if not profile.stress:
        if any(w in text for w in ['high','severe','extreme']):
            profile.stress = 'high'
        elif any(w in text for w in ['moderate','medium']):
            profile.stress = 'moderate'
        elif any(w in text for w in ['low','minimal']):
            profile.stress = 'low'
    if not profile.gender:
        if any(w in text for w in ['male','man','boy']):
            profile.gender = 'male'
        elif any(w in text for w in ['female','woman','girl']):
            profile.gender = 'female'
        elif any(w in text for w in ['non-binary','nonbinary','nb','other']):
            profile.gender = 'non-binary'

    state.profile = profile
    return state
