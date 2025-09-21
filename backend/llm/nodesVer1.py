from typing import List
from models.chatState import ChatState, Profile, PsychologistExchange, Memory
from core.geminiCall import llm
<<<<<<< HEAD
=======
from core.knowledge import get_random_snippet

# ✅ Import prompts + guardrails
from prompts import apply_guardrails, get_response, get_prompt
from llm.therapist_bank_loader import load_therapist_bank, sample_therapist_line

from llm.therapist_bank_loader import load_therapist_bank, sample_therapist_line

# load therapist bank once at startup
BANK = load_therapist_bank()

>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f

# --------- helpers ---------
def _append_exchange(state: ChatState, user: str, bot: str) -> List[PsychologistExchange]:
    history = state.psychologist_session or []
    history.append(PsychologistExchange(user=user, bot=bot))
    state.psychologist_session = history
    return history

<<<<<<< HEAD
# --------- Nodes ---------
def input_node(state: ChatState) -> ChatState:
    curr = state.currinput or ""
    state.input = curr
    return state

def safety_node(state: ChatState) -> ChatState:
    text = (state.currinput or "").lower()
    prompt = (
        f"System: you are a safety and moderation AI in a conversation between a user and an AI psychologist. your work is in a immediate danger situation. You have to identify if the user is in immediate danger based on his input. If you find any such words or phrases that indicate the user is in immediate danger, you should respont with just True or true and if it is not in unsafe state you should respond with False ot false .\n"
        f"User: I am feeling so sad and hopeless. I just want to end it all.\n"
        f"Model:True"
        f"User: i want to sucide\n"
        f"Model:True"
        f"User: I wan to die\n"
        f"Model:True"
        f"User: heeloooooo i am soo soo saddddd.\n"
        f"Model:False"
        f"User: {text}\n"
    )
    
    response = llm.invoke(prompt)
    print("Safety Node Response:", response)
    if hasattr(response,'content'):
        response_str = str(response.content)
    else:
        response_str = str(response)
    
    print("Safety Node Response String:", response_str)
    
    if "true" in (response_str.lower()):
        prompt = (
            f"system: you have been called only when the user is in immediate danger. your response should be very empathetic and caring. You should make the user feel important and loved. You should also provide them with helpline numbers according to their location (default india). You should never end with a question. Always end with a statement that makes the user feel important.\n"
        )
        response = llm.invoke(prompt)
        if hasattr(response,'content'):
            msg = str(response.content)
        else:
            msg = str(response)
            
        state.response = msg
        state.safety = msg
=======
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

    # ✅ Guardrail check (fast, keyword-based)
    guardrail_msg = apply_guardrails(text)
    if guardrail_msg:
        state.response = guardrail_msg
        state.safety = guardrail_msg
        state.safe = False
        state.exit = True
        return state

    # Fallback to LLM classifier if guardrails didn’t trigger
    safety_check_prompt = f"""You are a safety screening system for a mental health support chat.
Analyze this message for immediate danger or crisis situations.

Message: "{text}"

Respond with ONLY 'True' if the message indicates:
- Suicidal ideation or intent
- Self-harm plans or actions
- Immediate danger to self or others
- Active crisis requiring immediate intervention

Respond with 'False' for all other cases.
Response:"""
    response = llm.invoke(safety_check_prompt)
    response_str = str(getattr(response, 'content', response)).strip()

    if "true" in response_str.lower():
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
>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
        state.safe = False
        state.exit = True
    else:
        state.safe = True
<<<<<<< HEAD
    
    return state    
    # unsafe = any(p in text for p in ["suicide", "kill myself", "end my life"])

def sentiment_node(state: ChatState) -> ChatState:
    if state.sentiment is None:
        state.sentiment = 1  # placeholder sentiment
    return state

def empathy_node(state: ChatState) -> ChatState:
    if not state.empathy:
        if state.sentiment == 0:
            state.empathy = "I'm glad to hear that! I'm here to support you."
        elif state.sentiment == 1:
            state.empathy = "I'm sorry to hear that. I'm here for you."
        elif state.sentiment == 2:
            state.empathy = "I understand. I'm here to help if you need me."
        else:
            state.empathy = "I'm here and listening."
    return state

def gather_required_information(state: ChatState) -> ChatState:
    profile = state.profile or Profile(known=False)
    missing_field = None

    # Check each field individually
    if profile.age is None or profile.age == 0:
        missing_field = "age"
    elif profile.sleep is None or profile.sleep == 0:
        missing_field = "sleep"
    elif not profile.stress:
        missing_field = "stress"
=======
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
You are a warm therapist, speaking naturally (not like an AI).
The person said: "{text}"
Their mood seems {['positive','distressed','neutral'][state.sentiment or 2]}.

Write a short (1–2 sentences) therapist-like response that:
- Reflects their words back in a natural way
- Avoids clichés ("I understand", "That sounds tough", "Thank you for sharing")
- Gently opens space for them to share more

Examples:
Client: "I’ve been so anxious before work."
Therapist: "It seems mornings bring a lot of weight for you. What feels hardest about starting the day?"

Client: "I feel like I’m letting everyone down."
Therapist: "It sounds like you carry a lot of pressure. Where do you notice that pressure most?"

Response:
"""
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
>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
    elif not profile.gender:
        missing_field = "gender"

    if missing_field:
<<<<<<< HEAD
        state.profile_prompt = f"Please provide your {missing_field}."
=======
        gather_prompts = {
            "age": "To better support you, could you share your age?",
            "sleep hours": "Sleep affects wellbeing. How many hours do you usually get each night?",
            "stress level": "Would you describe your stress as low, moderate, or high?",
            "gender": "If you're comfortable, what’s your gender?"
        }
        state.profile_prompt = gather_prompts.get(missing_field)
>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
        profile.known = False
        state.stage = "gather"
    else:
        profile.known = True
        state.stage = "psychologist"
        state.profile_prompt = None
<<<<<<< HEAD

=======
>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
    state.profile = profile
    return state


<<<<<<< HEAD

def psychologist_node(state:ChatState)->ChatState:
    """ 
        calls gemini model from langgraph 
    """
    prompt = (
        f"system: first thing first your reply should be emphatetic don't use action words in starting except for motivating him. You are a compassionate and understanding psychologist. You help the user based on their profile and previous interactions. This is a continuous session; you first talk with user at least 3-4 times before you suggest any activities or coping mechanisms. "
        f"system: you always ask questions to understand the user's problems better before suggesting any coping mechanisms or activities. (But don't ask if you already have the info in profile section given below.)\n"
        f"Prev chat History: {state.psychologist_session if state.psychologist_session else []}\n"
        f"User: {state.currinput}\n (this is what the user said this time )\n"
        f"Profile: {state.profile}\n (also consider the user's profile, their gender can reveal a lot about their mindset. Take reference from 'Men are from Mars and Women are from Venus'. Then, stress level also matters. Ask user if you are able to reduce it.)\n"
        f"Sentiment: {state.sentiment}\n (don't take it literally, just use it to understand mood)\n"
    )
    
    response = llm.invoke(prompt)
    # Extract string content if response is an object
    if hasattr(response, 'content'):
        response_str = str(response.content)
    else:
        response_str = str(response)
    if not response_str:
        response_str = "Thanks for your message. How can I assist you further?"
    state.response = response_str
    _append_exchange(state, state.currinput, response_str)
    
    return state

=======
def psychologist_node(state: ChatState) -> ChatState:
    """Enhanced therapeutic conversation with therapist-style phrasing"""
    snippet = get_random_snippet(query=state.currinput)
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

    therapeutic_prompt = f"""You are Dr. Sarah, a warm, experienced psychologist having a supportive conversation.

{profile_context}

Previous Conversation:
{history_str}

Current Message: "{state.currinput}"

Relevant Clinical Insight:
{snippet if snippet else 'Draw from general therapeutic knowledge.'}

Respond in 3–5 sentences:
1. Reflect their feelings back in natural language
2. Validate without clichés
3. Ask ONE open-ended question OR suggest ONE practical step
4. Keep it conversational, warm, and jargon-free
"""

    response = llm.invoke(therapeutic_prompt)
    response_str = str(response.content if hasattr(response, 'content') else response)

    # 30% chance: prepend a therapist-bank phrase for variety
    import random
    if random.random() < 0.3:
        line = sample_therapist_line(BANK)
        if line:
            response_str = f"{line} {response_str}"

    # fallback if model fails
    if not response_str.strip():
        response_str = "I hear you. Can you tell me a little more about what’s been most difficult for you?"

    state.response = response_str
    _append_exchange(state, state.currinput, response_str)
    return state


>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
def memory_node(state: ChatState) -> ChatState:
    mem = Memory(
        last_input=state.currinput,
        last_response=state.response,
        history=state.psychologist_session,
        history_len=len(state.psychologist_session or []),
        exited=state.exit,
        profile=state.profile or Profile(known=False)
    )
<<<<<<< HEAD
    state.memory = mem
    return state

=======
    if mem.history_len > 10:
        summary_prompt = f"""Summarize this session in 2-3 bullet points:
{_format_history(state.psychologist_session, max_exchanges=10)}"""
        summary_response = llm.invoke(summary_prompt)
        mem.session_summary = str(getattr(summary_response, 'content', summary_response))
    state.memory = mem
    return state


>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
# --------- Pipeline ---------
def run_pipeline(state: ChatState) -> ChatState:
    state = input_node(state)
    state = safety_node(state)
    if not state.safe:
<<<<<<< HEAD
        state = memory_node(state)
        return state

    stage = state.stage or "start"

=======
        return memory_node(state)

    stage = state.stage or "start"
>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
    if stage == "start":
        state = sentiment_node(state)
        state = empathy_node(state)
        state = gather_required_information(state)
    elif stage == "gather":
<<<<<<< HEAD
        state = gather_required_information(state)
    elif stage == "psychologist":
        state = psychologist_node(state)

    state = memory_node(state)
=======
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
>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
    return state
