from fastapi import APIRouter,Depends,HTTPException
from core.db import get_db
import models.dbModels as DBModels
from sqlalchemy.orm import Session
from models.sessionModels import session
from datetime import datetime,timezone
from core.oauth2 import get_current_user

router = APIRouter(tags=["Sessions"])

@router.get("/sessions")
def getAllSessions(db:Session = Depends(get_db),current_user: dict = Depends(get_current_user)):
    sessions = db.query(DBModels.Session).all()
    if not sessions:
        raise HTTPException(status_code=401,detail="No sessions found")
    
    return sessions

@router.get("/sessions/me")
def get_my_sessions(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    sessions = db.query(DBModels.Session).filter(DBModels.Session.user_id == current_user["id"]).all()
    if not sessions:
        raise HTTPException(status_code=404, detail="No sessions found")
    return sessions

@router.post("/sessions")
def addSession(session:session,db:Session = Depends(get_db),current_user:dict = Depends(get_current_user)):
    new_session = DBModels.Session(
        user_id = session.userId
    )
    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    print(new_session.id)
    return {"sessionId": new_session.id}

@router.put("/sessions/end/{session_id}")
def end_session(sessionId:int,db:Session = Depends(get_db),current_user:dict = Depends(get_current_user)):
    db_session = db.query(DBModels.Session).filter(DBModels.Session.id == sessionId).first()
    if not db_session:
        raise HTTPException(status_code=401,detail="something has goneeee realyyy realyyyy wrong, you can kill me i am the developer(khanjan Sanghavi)")
    
    session.end_time =  datetime.now(timezone.utc) #type:ignore
    db.commit()
    db.refresh(db_session)
    return {"message": "Session ended", "sessionId": db_session.id}