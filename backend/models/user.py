from pydantic import BaseModel, EmailStr
from typing import Optional

class User(BaseModel):
    username: str
    name: str
    email: EmailStr
    password: str

class UserInDB(User):
    hashed_password: str
