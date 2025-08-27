from typing import List
from models.chatState import ChatState, Profile, PsychologistExchange, Memory
from core.geminiCall import llm

# --------- helpers ---------
def _append_exchange(state: ChatState, user: str, bot: str) -> List[PsychologistExchange]:
    history = state.psychologist_session or []
    history.append(PsychologistExchange(user=user, bot=bot))
    state.psychologist_session = history
    return history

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
        state.safe = False
        state.exit = True
    else:
        state.safe = True
    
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
    elif not profile.gender:
        missing_field = "gender"

    if missing_field:
        state.profile_prompt = f"Please provide your {missing_field}."
        profile.known = False
        state.stage = "gather"
    else:
        profile.known = True
        state.stage = "psychologist"
        state.profile_prompt = None

    state.profile = profile
    return state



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

def memory_node(state: ChatState) -> ChatState:
    mem = Memory(
        last_input=state.currinput,
        last_response=state.response,
        history=state.psychologist_session,
        history_len=len(state.psychologist_session or []),
        exited=state.exit,
        profile=state.profile or Profile(known=False)
    )
    state.memory = mem
    return state

# --------- Pipeline ---------
def run_pipeline(state: ChatState) -> ChatState:
    state = input_node(state)
    state = safety_node(state)
    if not state.safe:
        state = memory_node(state)
        return state

    stage = state.stage or "start"

    if stage == "start":
        state = sentiment_node(state)
        state = empathy_node(state)
        state = gather_required_information(state)
    elif stage == "gather":
        state = gather_required_information(state)
    elif stage == "psychologist":
        state = psychologist_node(state)

    state = memory_node(state)
    return state
