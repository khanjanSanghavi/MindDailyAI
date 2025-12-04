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
@router.post("/chat", response_model=ChatResponse, tags=["Chat"])
def chat_endpoint(req: ChatRequest, 
                  db: Session = Depends(get_db), 
                  current_user: DBModels.User = Depends(get_current_user)):

    print(f"DEBUG API - Received state: {req.state}")
    if req.state:
        print(f"DEBUG API - psychologist_session length: {len(req.state.psychologist_session)}")
        print(f"DEBUG API - psychologist_session: {req.state.psychologist_session}")

    # 1️ Ensure session exists (or create new one)
    if not req.session_id:
        new_session = DBModels.UserSession(user_id=current_user.id)  # <-- use .id, not ["id"]
        db.add(new_session)
        db.commit()
        db.refresh(new_session)
        session_id = new_session.id
    else:
        session = db.query(DBModels.UserSession).filter(
            DBModels.UserSession.id == req.session_id,
            DBModels.UserSession.user_id == current_user.id  # <-- use .id
        ).first()
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        session_id = session.id

    # 2️ Manage chat state
    state = req.state or ChatState(
        currinput=req.input,
        input=req.input,
        information_gathered=False,
        general_information=None,
        response="",
        profile=Profile(known=False, age=0, gender="", sleep=0, stress=""),
        profile_prompt="",
        safety="",
        safe=True,
        psychologist_session=[],
        memory=None,
        exit=False,
        stage="start",
        severity="low"
    )
    state.currinput = req.input
    state.input = req.input

    # 3️ Run pipeline to get assistant response
    new_state = run_pipeline(state,db = db, user_id=current_user.id)
    resp = new_state.response or new_state.safety or "Thanks for your message."

    # 4️ Save conversation (user + assistant)
    user_msg = DBModels.Conversation(
        user_id=current_user.id,
        session_id=session_id,
        role="user",
        message=req.input,
    )
    bot_msg = DBModels.Conversation(
        user_id=current_user.id,
        session_id=session_id,
        role="assistant",
        message=resp,
    )
    db.add_all([user_msg, bot_msg])
    db.commit()

    # 5️ Return session_id + response
    return ChatResponse(
        response=resp,
        session_id=session_id, #type:ignore
        state=new_state,
           # frontend can just keep reusing this
    )
