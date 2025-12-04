from fastapi import APIRouter, HTTPException, Depends
from fastapi import APIRouter,Depends
from models.user import User, UserSignup, UserLogin, Token, UserOut
import models.dbModels as DBModels
from core.db import get_db
from sqlalchemy.orm import Session 
from fastapi import HTTPException
from core.utils import hasshed_password,verify_password
from core.oauth2 import CREATE_ACCESS_TOKEN,get_current_user
# from fastapi.security import OAuth2PasswordRequestF    
from fastapi import APIRouter, HTTPException, Depends, Body
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from models.dbModels import User
from core.db import get_db

# JWT + password hashing setup
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


router = APIRouter(prefix="/users", tags=["Users"])

@router.post("/signup")
def signup(user: UserSignup, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pw = hasshed_password(user.password)
    new_user = User(
        username=user.email.split("@")[0],
        name=user.name,
        email=user.email,
        password=hashed_pw
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"msg": "User created successfully"}


@router.post("/login", response_model=Token)
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if not db_user or not verify_password(user.password, db_user.password): 
        #pwd_context.verify
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = CREATE_ACCESS_TOKEN({"user_id": db_user.id})
    print(db_user.id)
    return {"user_id": db_user.id, "access_token": token, "token_type": "bearer"}




@router.get("/", response_model=list[UserOut])
def get_users(db: Session = Depends(get_db)):
    users = db.query(DBModels.User).all()
    if not users:
        raise HTTPException(status_code=404, detail="No users found")
    return users


@router.get("/{user_id}", response_model=UserOut)
def get_user(user_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    user = db.query(DBModels.User).filter(DBModels.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.put("/{user_id}", response_model=UserOut)
def update_user(user_id: int, updated_user: UserSignup, db: Session = Depends(get_db), ):
    user = db.query(DBModels.User).filter(DBModels.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.name = updated_user.name #type: ignore
    user.email = updated_user.email #type: ignore
    db.commit()
    db.refresh(user)
    return user

@router.delete("/{user_id}" , response_model=dict)
def delete_user(user_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    user = db.query(DBModels.User).filter(DBModels.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(user)
    db.commit()
    return {"msg": "User deleted successfully"}