from fastapi import APIRouter, Depends,HTTPException
from core.oauth2 import CREATE_ACCESS_TOKEN
from core.utils import hasshed_password,verify_password
from core.utils import hasshed_password
from models.dbModels import Psychologist
from sqlalchemy.orm import Session
from models.psychologist import PsychologistCreate,PsychologistOut,PsychologistLogin
from core.db import get_db

router = APIRouter(prefix="/psychologist",tags=["Psychologist"])

@router.get("/",response_model=PsychologistOut)
def get_psychologist(db :Session = Depends(get_db)):
    psychologists = db.query(Psychologist).all()
    if not psychologists:
        raise HTTPException(status_code=404,detail="no psychologists found")
    return psychologists


@router.post("/signup")
def signup(psycho_User:PsychologistCreate, db: Session = Depends(get_db)):
    #TODO - checck the eamil in student tabel also 
    psychoUser = db.query(Psychologist).filter(Psychologist.email == psycho_User.email).first() #type:ignore
    if psychoUser:
        raise HTTPException(status_code=404,detail="Email already registered")
    
    hasshed_pwd = hasshed_password(psycho_User.password)
    NewPsychologist = Psychologist(  #type:ignore
        name = psycho_User.name,
        email=psycho_User.email,
        password=hasshed_pwd
        )
    
    db.add(NewPsychologist)
    db.commit()
    db.refresh(NewPsychologist)

    
@router.post("/login",response_model=PsychologistOut)
def login(psycho:PsychologistLogin,db: Session = Depends(get_db)):
    dbpsycho = db.query(Psychologist).filter(Psychologist.email == psycho.email).first() #type:ignore
    if not dbpsycho:
        raise HTTPException(status_code=401,detail="Email not found - create new account")
    if not verify_password(psycho.password,dbpsycho.password):
        raise HTTPException(status_code=401,detail="Password not match")
    
    token = CREATE_ACCESS_TOKEN({"user_id":dbpsycho.id})
    return{"psychologist_id":dbpsycho.id,"access_token":token,"token_type": "bearer"}
    
    
    

@router.put("/{psychologistId}",response_model=PsychologistOut)
def update_psychologist(psychologistId:int,db:Session = Depends(get_db)):
    print()
        

@router.delete("/{psychologistId}",response_model=PsychologistOut)
def delete_psychologist(psychologistId):
    print("get all psychologist",psychologistId)
