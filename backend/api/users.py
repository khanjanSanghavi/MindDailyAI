from fastapi import APIRouter, HTTPException, Depends, Body, Response, status
from typing import Optional
from pydantic import BaseModel
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from models.user import User, UserSignup, UserLogin, Token, UserOut
import models.dbModels as DBModels
from core.db import get_db
from core.utils import hasshed_password, verify_password
from core.oauth2 import CREATE_ACCESS_TOKEN, get_current_user

# JWT + password hashing setup
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

router = APIRouter(prefix="/users", tags=["Users"])

@router.post("/signup")
def signup(user: UserSignup, db: Session = Depends(get_db)):
    db_user = db.query(DBModels.User).filter(DBModels.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pw = hasshed_password(user.password)
    new_user = DBModels.User(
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
    db_user = db.query(DBModels.User).filter(DBModels.User.email == user.email).first()
    if not db_user or not verify_password(user.password, db_user.password):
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



#Akshan work starts from here 
# Pydantic model for user updates
class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    username: Optional[str] = None
    password: Optional[str] = None
    bio: Optional[str] = None

# UPDATE endpoint
@router.put("/{user_id}", response_model=UserOut)
def update_user(
    user_id: int, 
    user_update: UserUpdate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_user = db.query(DBModels.User).filter(DBModels.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Authorization check
    if current_user.get("user_id") != user_id and current_user.get("role") != "Psychologist":
        raise HTTPException(status_code=403, detail="Not authorized to update this user")
    
    # Update fields if provided
    if user_update.name is not None:
        db_user.name = user_update.name
    if user_update.email is not None:
        existing_email = db.query(DBModels.User).filter(
            DBModels.User.email == user_update.email,
            DBModels.User.id != user_id
        ).first()
        if existing_email:
            raise HTTPException(status_code=400, detail="Email already registered")
        db_user.email = user_update.email
    if user_update.username is not None:
        db_user.username = user_update.username
    if user_update.password is not None:
        db_user.password = hasshed_password(user_update.password)
    if user_update.bio is not None:
        db_user.bio = user_update.bio
    
    db.commit()
    db.refresh(db_user)
    return db_user

# DELETE endpoint
@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_user = db.query(DBModels.User).filter(DBModels.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Authorization check
    if current_user.get("user_id") != user_id and current_user.get("role") != "Psychologist":
        raise HTTPException(status_code=403, detail="Not authorized to delete this user")
    
    db.delete(db_user)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
