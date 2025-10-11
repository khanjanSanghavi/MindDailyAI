from os import name
from fastapi import APIRouter, Depends,HTTPException
from core.oauth2 import CREATE_ACCESS_TOKEN
from core.utils import hasshed_password,verify_password
from core.utils import hasshed_password
from models.dbModels import Psychologist
from sqlalchemy.orm import Session
from models.psychologist import PsychologistCreate,PsychologistOut,PsychologistLogin,PsychologistProfile
from core.db import get_db


router = APIRouter(prefix="/psychologist",tags=["Psychologist"])

@router.get("/{id}",response_model=PsychologistProfile)
def get_psychologist(id: int, db :Session = Depends(get_db)):
    psychologist = db.query(Psychologist).filter(Psychologist.id == id).first()
    if not psychologist:
        raise HTTPException(status_code=404,detail="psychologist not found")
    return psychologist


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
    
    

@router.put("/{id}")
def update_psychologist(id: int, psychologist: PsychologistProfile, db: Session = Depends(get_db)):
    dbpsychologist = db.query(Psychologist).filter(Psychologist.id == id).first()
    if not dbpsychologist:
        raise HTTPException(status_code=404, detail="Psychologist not found")

    dbpsychologist.name = psychologist.name or dbpsychologist.name  # type: ignore
    dbpsychologist.email = psychologist.email or dbpsychologist.email  # type: ignore

    db.commit()
    db.refresh(dbpsychologist)
    return {"msg": f"Psychologist with ID {id} updated successfully"}

@router.delete("/{id}", response_model=dict)
def delete_psychologist(id: int, db: Session = Depends(get_db)):
    db_psycho = db.query(Psychologist).filter(Psychologist.id == id).first()
    if not db_psycho:
        raise HTTPException(status_code=404, detail="Psychologist not found")

    db.delete(db_psycho)
    db.commit()
    return {"msg": f"Psychologist with ID {id} deleted successfully"}