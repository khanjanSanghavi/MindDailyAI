from fastapi import APIRouter
from llm.graph import build_graph
from llm.nodesVer1 import run_pipeline 
from models.chatModels import ChatRequest, ChatResponse
from models.chatState import ChatState,Profile
router = APIRouter()
graph = build_graph()


# ----- endpoint -----
@router.post("/chat", response_model=ChatResponse)
def chat_endpoint(req: ChatRequest):
    # Use existing ChatState or create a new one
    if isinstance(req.state, ChatState):
        state = req.state
    else:
        state = ChatState(
            currinput=req.input,
            input=req.input,
            sentiment=0,
            empathy="",
            response="",
            profile=Profile(known=False, age=0, gender="", sleep=0, stress=""),
            profile_prompt="",
            safety="",
            safe=True,
            psychologist_session=[],
            memory=None,
            exit=False,
            stage="start"
        )

    # Update current input
    state.currinput = req.input
    state.input = req.input

    # Run your typed pipeline
    new_state = run_pipeline(state)

    # Pick best response
    resp = new_state.response or new_state.safety or "Thanks for your message."

    return ChatResponse(response=resp, state=new_state)


# from fastapi import APIRouter
# from pydantic import BaseModel
# from llm.graph import build_graph
# from models.chat import ChatRequest, ChatResponse


# router = APIRouter()

# graph = build_graph()

# @router.post("/chat",response_model=ChatResponse)
# def chat_endpoint(request:ChatRequest):
#     state = {"currinput": request.input, "input": request.input}
#     new_state = graph.invoke(state) #type: ignore
#     return ChatResponse(
#         response=new_state.get("response", ""),
#         state=new_state
#     )
from fastapi import APIRouter
from typing import Optional, Dict, Any
from pydantic import BaseModel
from llm.graph import build_graph
from llm.nodesVer1 import run_pipeline 
from models.chat import ChatRequest, ChatResponse
from models.chatState import ChatState,Profile
router = APIRouter()
graph = build_graph()


# ----- endpoint -----
@router.post("/chat", response_model=ChatResponse)
def chat_endpoint(req: ChatRequest):
    # Use existing ChatState or create a new one
    if isinstance(req.state, ChatState):
        state = req.state
    else:
        state = ChatState(
            currinput=req.input,
            input=req.input,
            sentiment=0,
            empathy="",
            response="",
            profile=Profile(known=False, age=0, gender="", sleep=0, stress=""),
            profile_prompt="",
            safety="",
            safe=True,
            psychologist_session=[],
            memory=None,
            exit=False,
            stage="start"
        )

    # Update current input
    state.currinput = req.input
    state.input = req.input

    # Run your typed pipeline
    new_state = run_pipeline(state)

    # Pick best response
    resp = new_state.response or new_state.safety or "Thanks for your message."

    return ChatResponse(response=resp, state=new_state)


# from fastapi import APIRouter
# from pydantic import BaseModel
# from llm.graph import build_graph 
# from models.chat import ChatRequest, ChatResponse


# router = APIRouter()

# graph = build_graph()

# @router.post("/chat",response_model=ChatResponse)
# def chat_endpoint(request:ChatRequest):
#     state = {"currinput": request.input, "input": request.input}
#     new_state = graph.invoke(state) #type: ignore
#     return ChatResponse(
#         response=new_state.get("response", ""),
#         state=new_state
#     )