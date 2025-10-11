from typing import Optional
from pydantic import BaseModel 

class Psychologist(BaseModel):
    id: Optional[int]
    name: str
    email: str
    password: str
    
    

class PsychologistCreate(BaseModel):
    name: str
    email: str
    password: str
    
class PsychologistLogin(BaseModel):
    email: str
    password: str

class PsychologistOut(BaseModel):
    psychologist_id:int
    access_token: str
    token_type: str = "bearer"
    
    # class Config:
    #     from_attributes = True
    
