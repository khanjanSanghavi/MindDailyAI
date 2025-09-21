from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from models.dbModels import User
from core.db import get_db   # <-- use your central db.py
from core.oauth2 import CREATE_ACCESS_TOKEN
# from models.dbModels import engine
# -------------------------------#
# JWT + password hashing setup
# -------------------------------#
SECRET_KEY = "supersecretkey"  # ⚠️ load from .env in production
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# -------------------------------#
# Pydantic models
# -------------------------------#
class UserSignup(BaseModel):
    name: str
    email: EmailStr
    role: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

# -------------------------------#
# Router
# -------------------------------#
router = APIRouter(prefix="/auth", tags=["Auth"])
# -------------------------------#
# Signup
# -------------------------------#
@router.post("/signup")
def signup(user: UserSignup, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pw = pwd_context.hash(user.password)
    new_user = User(
        username=user.email.split("@")[0],
        name=user.name,
        email=user.email,
        role=user.role,
        password=hashed_pw
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"msg": "User created successfully"}

# -------------------------------#
# Login
# -------------------------------#
@router.post("/login", response_model=Token)
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if not db_user or not pwd_context.verify(user.password, db_user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = CREATE_ACCESS_TOKEN({"user_id": db_user.id})  # <--- use your oauth function
    return {"access_token": token, "token_type": "bearer"}
