# pydantic model for user
from pydantic import BaseModel
from typing import Optional,Dict

class User(BaseModel):
    id:Optional[int]
    name : str
    email: str
    gathered_data: Optional[Dict[str, str]]
    password:str
    
    
class userLogin(BaseModel):
    email:str
    password:str