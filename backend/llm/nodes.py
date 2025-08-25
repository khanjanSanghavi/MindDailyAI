from typing import Dict, Any, List

# --------- helpers ---------
def _append_exchange(state: Dict[str, Any], user: str, bot: str) -> List[Dict[str, str]]:
    history = state.get("psychologist_session", [])
    if not isinstance(history, list):
        history = []
    history.append({"user": user, "psychologist": bot})
    return history



def input_node(state:Dict[str,Any])->Dict[str,Any]:
    """
    Take user input and store it in state['input'].
    """
    # user_input = input("You: ")
    # state["currinput"] = user_input
    curr = state.get("currinput", "")
    state["input"] = curr  # keep both for compatibility
    return {"input": curr, "currinput": curr}

def safety_node(state:Dict[str,Any])->Dict[str,Any]:
    """ here we check for the extreme words like 'kill','suicide' etc.
        if found we will do several things 
        1) will prompt user with the most empathetic mssg make him feel important for thier closed once
        2) will give him helpline numbers according to his location 
        3) will inform his closed once through mssg 
        4) END 
    """
    #TODO - replace it witch Gemini’s built-in moderation API
    #TODO - check the "safe" value before entering any node it false terminate the process
    text = (state.get("currinput") or "").lower()
    unsafe = any(p in text for p in ["suicide", "kill myself", "end my life"])
    if unsafe:
        msg = (
            "⚠️ I care about your safety. You matter. "
            "If you’re in immediate danger, please call your local emergency number. "
            "In India, try AASRA: 91-22-27546669. In the US, call/text 988."
        )
        # Mark unsafe + end the run right now
        return {
            "response": msg,
            "safety": msg,
            "safe": False,
            "exit": True,
        }
    return {"safe": True}


def sentiment_node(state:Dict[str,Any])->Dict[str,Any]:
    
    """Run sentiment analysis (placeholder, always returns 1=negative for now)."""
    return {"sentiment": 1}

def empathy_node(state:Dict[str,Any])->Dict[str,Any]:
    """
    Empathy node: generates first empathetic response
    based on sentiment (0=positive, 1=negative, 2=neutral).
    
    """
    sentiment = state.get("sentiment", None)

    if sentiment == 0:
        print("I'm glad to hear that! I'm here to support you.")
        return {"response": "I'm glad to hear that! I'm here to support you."}
    elif sentiment == 1:
        print("I'm sorry to hear that. I'm here for you.")
        return {"response": "I'm sorry to hear that. I'm here for you."}
    elif sentiment == 2:
        print("I understand. I'm here to help if you need me.")
        return {"response": "I understand. I'm here to help if you need me."}
    else:
        return{}


def gather_required_information(state:Dict[str,Any])->Dict[str,Any]:
    """
    this node will be an LLM node which will keep asking the user for required information 
    until user don't give atleast 50% of information
    """
    if not state.get("profile"):
        followup = (
            "Before we go deeper, can I ask a couple basics (age, sleep, stress level)? "
            "You can share only what you’re comfortable with."
        )
        return {"profile": {"known": False}, "profile_prompt": followup}
    return {"profile": state["profile"]}

def psychologist_node(state:Dict[str,Any])->Dict[str,Any]:
    """
    
        this is the main node 
        Tasks in phase 1:
        1. it will talk with the user back and forth and make him feel good
        2. it will suggest things to do like meditation, yoga, etc. based on the user profile
        3. it will suggest some TASK (like calling parents/gf daily ect) to do based on the user profile
        4. if user still don't feels good it will suggest him to go to a psychologist and provide him with a list of psychologists near him
        
        Tasks in phase 2:
        1. it will keep the record of sessions and will store the data of session in the database at the end
        2. will retrive the data of previous sessions and will use it in new session when user will login again
        3. will use the data of previous sessions to suggest better things to do in the current session
        4. if in 2-3 sessions user don't feels good it will suggest him to go to a psychologist and provide him with a list of psychologists near him
    """
    
    user_text = state.get("currinput", "") or ""
    if user_text.strip().lower() == "done":
        bot = "Thank you for sharing today. I’m here whenever you want to continue."
        history = _append_exchange(state, user_text, bot)
        return {"response": bot, "psychologist_session": history, "exit": True}

    # Simple scripted response using empathy + profile prompt if present
    base = state.get("empathy") or "I’m here and listening."
    extra = state.get("profile_prompt")  # might be None
    bot = base if not extra else f"{base}\n\n{extra}"

    history = _append_exchange(state, user_text, bot)
    return {"response": bot, "psychologist_session": history, "exit": False}
        

def memory_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """Store conversation context (placeholder)."""
    mem = {
        "last_input": state.get("currinput", ""),
        "sentiment": state.get("sentiment"),
        "last_response": state.get("response"),
        "profile": state.get("profile"),
        "history_len": len(state.get("psychologist_session", []) or []),
        "exited": bool(state.get("exit", False)),
    }
    return {"memory": mem}