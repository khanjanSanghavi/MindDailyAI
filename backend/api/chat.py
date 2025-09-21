from fastapi import APIRouter,Depends,HTTPException
from llm.graph import build_graph
from llm.nodesVer1 import run_pipeline 
from models.chatModels import ChatRequest, ChatResponse
from models.chatState import ChatState,Profile
import models.dbModels as DBModels
from core.db import get_db
from sqlalchemy.orm import Session
from core.oauth2 import get_current_user
router = APIRouter()
graph = build_graph()


# ----- endpoint -----
@router.post("/chat", response_model=ChatResponse)
def chat_endpoint(req: ChatRequest, 
                  db: Session = Depends(get_db), 
                  current_user: dict = Depends(get_current_user)):

    # 1️⃣ Ensure session exists (or create new one)
    if not req.session_id:
        new_session = DBModels.Session(user_id=current_user["id"])
        db.add(new_session)
        db.commit()
        db.refresh(new_session)
        session_id = new_session.id
    else:
        session = db.query(DBModels.Session).filter(
            DBModels.Session.id == req.session_id,
            DBModels.Session.user_id == current_user["id"]
        ).first()
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        session_id = session.id

    # 2️⃣ Manage chat state
    state = req.state or ChatState(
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
    state.currinput = req.input
    state.input = req.input

    # 3️⃣ Run pipeline to get assistant response
    new_state = run_pipeline(state)
    resp = new_state.response or new_state.safety or "Thanks for your message."

<<<<<<< HEAD
    # 4️⃣ Save conversation (user + assistant)
    user_msg = DBModels.Conversation(
        user_id=current_user["id"],
        session_id=session_id,
        role="user",
        message=req.input,
    )
    bot_msg = DBModels.Conversation(
        user_id=current_user["id"],
        session_id=session_id,
        role="assistant",
        message=resp,
    )
    db.add_all([user_msg, bot_msg])
    db.commit()

    # 5️⃣ Return session_id + response
    return ChatResponse(
        response=resp,
        session_id=session_id, #type:ignore
        state=new_state,
           # frontend can just keep reusing this
    )
=======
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
>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
