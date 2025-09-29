# pydantic model for user
from pydantic import BaseModel,EmailStr
from typing import Optional,Dict

class User(BaseModel):
    id:Optional[int]
    name : str
    email: str
    gathered_data: Optional[Dict[str, str]]
    password: str
    
    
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
    user_id:int
    access_token: str
    token_type: str = "bearer"

class UserOut(BaseModel):   # ✅ response schema
    id: int
    name: str
    email: EmailStr
    role: str

    class Config:
        from_attributes = True
