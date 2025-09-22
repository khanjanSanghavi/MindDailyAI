from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from models.dbModels import User
from core.db import get_db
from core.oauth2 import CREATE_ACCESS_TOKEN, get_current_user  # ✅ import your oauth2 helpers

# -------------------------------#
# JWT + password hashing setup
# -------------------------------#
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

class UserOut(BaseModel):   # ✅ response schema
    id: int
    name: str
    email: EmailStr
    role: str

    class Config:
        orm_mode = True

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
    
    token = CREATE_ACCESS_TOKEN({"user_id": db_user.id})
    return {"access_token": token, "token_type": "bearer"}

# -------------------------------#
# Get Current User (Profile)
# -------------------------------#
@router.get("/profile")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role,
        "bio": getattr(current_user, "bio", None),
        "date_joined": getattr(current_user, "date_joined", None),
        "avatar": getattr(current_user, "avatar", None),
    }

