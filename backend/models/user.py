<<<<<<< HEAD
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
=======
from pydantic import BaseModel, EmailStr
from typing import Optional

class User(BaseModel):
    username: str
    name: str
    email: EmailStr
    password: str

class UserInDB(User):
    hashed_password: str
>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
