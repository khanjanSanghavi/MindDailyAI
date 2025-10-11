# pydantic model for user
import json
from pydantic import BaseModel,EmailStr, Json
from typing import Any, Optional,Dict
from pydantic import json

class User(BaseModel):
    id:Optional[int]
    name : str
    email: str
    gathered_data: Optional[Dict[str, str]]
    password: str
    
    
class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    user_id:int
    access_token: str
    token_type: str = "bearer"

class UserOut(BaseModel):  
    id: int
    name: str
    email: EmailStr
    gathered_data: Any
    severity: str

    class Config:
        from_attributes = True
