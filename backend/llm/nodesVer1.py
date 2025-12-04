from typing import List
from models.dbModels import User
from numpy import info
from models.chatState import ChatState, Profile, PsychologistExchange, Memory
from core.geminiCall import llm
from core.BARTMentalHealthCall import generate_response
from core.knowledge import get_random_snippet
from prompts import apply_guardrails
import re

# Load therapist bank once

# --------- Helpers ---------
def _append_exchange(state: ChatState, user: str, bot: str) -> None:
    """Append exchange to psychologist_session safely."""
    if getattr(state, "psychologist_session", None) is None:
        state.psychologist_session = []
    user_text = str(user) if user is not None else ""
    bot_text = str(bot) if bot is not None else ""
    state.psychologist_session.append(PsychologistExchange(user=user_text, bot=bot_text))
    print(f"DEBUG - Added exchange. total={len(state.psychologist_session)}")

def _format_history(history: List[PsychologistExchange], max_exchanges: int = 5) -> str:
    if not history:
        return "No previous conversation."
    recent = history[-max_exchanges:]
    out = []
    for ex in recent:
        out.append(f"Client: {ex.user}")
        out.append(f"Therapist: {ex.bot}")
    return "\n".join(out)

# --------- Nodes ---------
def input_node(state: ChatState) -> ChatState:
    state.input = state.currinput or ""
    # ensure session list exists
    if getattr(state, "psychologist_session", None) is None:
        state.psychologist_session = []
    print(f"DEBUG input_node: currinput='{state.currinput}' history_len={len(state.psychologist_session)}")
    return state

def safety_node(state: ChatState) -> ChatState:
    text = state.currinput or ""
    guardrail_msg = apply_guardrails(text)
    if guardrail_msg:
        state.response = guardrail_msg
        state.safety = guardrail_msg
        state.safe = False
        state.exit = True
        return state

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

def parse_profile_info(state: ChatState) -> ChatState:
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

def gather_required_information(state: ChatState, db_session=None, user_id=None) -> ChatState:
    if state.information_gathered:
        state.stage = "psychologist"
        return state

    prompt = f"""You are a requirements gathering assistant.
You need: Age, Sleep (hrs), Stress level (low/moderate/high), Gender.
Current profile: {state.profile}
User input: "{state.currinput}"
If any info is missing ask a specific question. If all info present respond: "All information gathered. {state.profile}"
"""
    response = llm.invoke(prompt)
    response_str = str(getattr(response, "content", response)).strip()
    if response_str:
        print(f"DEBUG gather: response='{response_str[:120]}'")
    if "all information gathered" in response_str.lower():
        state.information_gathered = True
        state.stage = "psychologist"
        state.response = "Thank you for sharing. Let's continue our conversation."
        state.general_information = response_str
        if db_session and user_id:
            user = db_session.query(User).filter(User.id == user_id).first()
            if user:
                user.gathered_data = response_str
                db_session.commit()
    else:
        state.response = response_str
        state.stage = "gather"
    return state



def psychologist_node(state: ChatState) -> ChatState:
#----------------------------------BART Mental Health model call--------------------------
    # promptForBART = f""" {state.currinput} """
    # response_str = generate_response(promptForBART)
   
    # if not response_str:
    #     response_str = "I hear you. Can you tell me more about what feels hardest right now?"
    
#----------------------------------Gemini Mental Health model call--------------------------
    prompt = f"""You are 'MindTwin', an empathetic mental health chatbot.
History (last 5): {_format_history(state.psychologist_session, max_exchanges=5)}
Latest user message: "{state.currinput}"
Respond empathetically, briefly, and invite elaboration if needed.
"""
    response = llm.invoke(prompt)
    response_str = str(getattr(response, "content", response)).strip()
    if not response_str:
        response_str = "I hear you. Can you tell me more about what feels hardest right now?"
    state.response = response_str
    _append_exchange(state, state.currinput, response_str)
    return state


def isRequiredPsychologistAssistance(state: ChatState) -> ChatState:
    # run every 3 messages
    state.severity_counter = getattr(state, "severity_counter", 0) + 1
    if state.severity_counter < 3:
        return state
    state.severity_counter = 0

    prompt = f"""Classify severity as Low, Moderate, or High.
Latest message: "{state.currinput}"
Rules: High -> self-harm/suicidal or severe panic. Moderate -> ongoing anxiety/persistent sadness. Low -> minor stress.
Respond ONLY: Low, Moderate, High.
"""
    response = llm.invoke(prompt)
    response_str = str(getattr(response, "content", response)).strip().lower()
    if response_str not in ["low", "moderate", "high"]:
        new_severity = "low"
    else:
        new_severity = response_str
    if new_severity and state.severity != new_severity:
        state.severity = new_severity
        db_session = getattr(state, "db_session", None)
        user_id = getattr(state, "user_id", None)
        if db_session and user_id:
            user = db_session.query(User).filter(User.id == user_id).first()
            if user and user.severity != new_severity:
                user.severity = new_severity
                db_session.commit()
                if state.user_data is not None:
                    state.user_data["severity"] = new_severity
    return state

def memory_node(state: ChatState) -> ChatState:
    history = state.psychologist_session or []
    mem = Memory(
        last_input = state.currinput or "",
        last_response = state.response,
        history = history,
        history_len = len(history),
        exited = state.exit,
        profile = state.profile #type: ignore
    )
    # Summarize only at end of session
    if state.exit and len(history) > 10:
        summary_prompt = f"Summarize in 2-3 bullet points:\n{_format_history(history, max_exchanges=10)}"
        summary_resp = llm.invoke(summary_prompt)
        mem.session_summary = str(getattr(summary_resp, "content", summary_resp))
    state.memory = mem
    return state


# --------- Pipeline ---------
def run_pipeline(state: ChatState, db=None, user_id=None) -> ChatState:
  
    # Input & safety
    state = input_node(state)
    state = safety_node(state)
    if not state.safe:
        return memory_node(state)

    state = parse_profile_info(state)

    # cache user_data
    if db is not None and user_id is not None and state.user_data is None:
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            state.user_data = {"gathered_data": user.gathered_data, "severity": user.severity}
        else:
            state.user_data = {"gathered_data": None, "severity": None}

    # determine info gathered
    info_gathered = False
    if state.user_data is not None and state.user_data.get("gathered_data"):
        info_gathered = True

    if not info_gathered:
        state = gather_required_information(state, db_session=db, user_id=user_id)
        # treat stage == "psychologist" as ready as well
        if state.information_gathered or getattr(state, "stage", None) == "psychologist":
            info_gathered = True
            if state.user_data is not None and db and user_id:
                user = db.query(User).filter(User.id == user_id).first()
                if user:
                    state.user_data["gathered_data"] = user.gathered_data

    if info_gathered:
        state = psychologist_node(state)

    # severity check (runs only every 3 messages)
    state = isRequiredPsychologistAssistance(state)

    # persist severity to DB if changed
    if db and user_id and hasattr(state, "severity"):
        cached = state.user_data.get("severity") if state.user_data else None
        if state.severity and state.severity != cached:
            user = db.query(User).filter(User.id == user_id).first()
            if user:
                user.severity = state.severity
                db.commit()
                if state.user_data is not None:
                    state.user_data["severity"] = state.severity

    # update memory and return
    return memory_node(state)
    state = input_node(state)
    state = safety_node(state)
    if not state.safe:
        return memory_node(state)

    state = parse_profile_info(state)

    # --- Cache user info at the start of the pipeline ---
    if db is not None and user_id is not None and state.user_data is None:
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            state.user_data = {
                "gathered_data": user.gathered_data,
                "severity": user.severity
            }
        else:
            state.user_data = {"gathered_data": None, "severity": None}

    # Use cached user_data for info_gathered
    info_gathered = False
    if state.user_data is not None and state.user_data.get("gathered_data") and state.user_data.get("gathered_data") != {}:
        info_gathered = True

    if not info_gathered:
        state = gather_required_information(state, db_session=db, user_id=user_id)

        # If gather_required_information explicitly marked the session as ready
        # either via information_gathered flag OR stage == "psychologist", treat as gathered.
        if state.information_gathered or getattr(state, "stage", None) == "psychologist":
            info_gathered = True
            if state.user_data is not None:
                # Fetch latest from DB to update cache if available
                user = db.query(User).filter(User.id == user_id).first() if db and user_id else None
                if user:
                    state.user_data["gathered_data"] = user.gathered_data


    if info_gathered:
        state = psychologist_node(state)

    # Always run severity assessment after psychologist node
    state = isRequiredPsychologistAssistance(state)

    # Persist severity to DB only if changed
    if db and user_id and hasattr(state, "severity"):
        cached_severity = state.user_data.get("severity") if state.user_data is not None else None
        if state.severity and state.severity != cached_severity:
            user = db.query(User).filter(User.id == user_id).first()
            if user:
                user.severity = state.severity
                db.commit()
                if state.user_data is not None:
                    state.user_data["severity"] = state.severity

    # Always update memory at the end
    return memory_node(state)