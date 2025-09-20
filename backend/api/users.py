<<<<<<< HEAD
from fastapi import APIRouter,Depends
from models.user import User,userLogin
import models.dbModels as DBModels
from core.db import get_db
from sqlalchemy.orm import Session 
from fastapi import HTTPException
from core.utils import hasshed_password,verify_password
from core.oauth2 import CREATE_ACCESS_TOKEN, VERIFY_ACCESS_TOKEN,get_current_user
from fastapi.security import OAuth2PasswordRequestForm
=======
from fastapi import APIRouter, HTTPException, Depends, Body
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
>>>>>>> 88c05e145529146cc2eb120f263c2adb4df66243

router = APIRouter()

# -------------------------------
# JWT + password hashing setup
# -------------------------------
SECRET_KEY = "supersecretkey"  # ⚠️ change in production
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

<<<<<<< HEAD
@router.get("/users")
def getUsers(db:Session = Depends(get_db),current_user: dict = Depends(get_current_user)):
    users = db.query(DBModels.User).all()
    if users:
        return users
    raise HTTPException(status_code=404,detail="DB is empty no user found")
=======
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# -------------------------------
# Pydantic models
# -------------------------------
class User(BaseModel):
    username: str
    name: str
    email: EmailStr
    password: str

class UserInDB(BaseModel):
    username: str
    name: str
    email: EmailStr
    hashed_password: str
>>>>>>> 88c05e145529146cc2eb120f263c2adb4df66243

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

# -------------------------------
# In-memory "database"
# -------------------------------
fake_users_db: dict[str, UserInDB] = {}

<<<<<<< HEAD
#------------------------------------public route
@router.post("/users",)
def addUser(user:User,db:Session = Depends(get_db),current_user: dict = Depends(get_current_user)):
    usertable = db.query(DBModels.User)
    if usertable.filter(DBModels.User.email == user.email):
        raise HTTPException(status_code=400,detail="email id already exixst")
    hashed_pas = hasshed_password(user.password)
    new_user = DBModels.User(
        name= user.name,
        email = user.email,
        password = hashed_pas,
=======
def create_user(user: UserInDB):
    fake_users_db[user.username] = user
    return user

def get_user(username: str):
    return fake_users_db.get(username)

# -------------------------------
# Routes
# -------------------------------
@router.post("/signup")
async def signup(user: User):
    if get_user(user.username):
        raise HTTPException(status_code=400, detail="Username already registered")

    hashed_pw = pwd_context.hash(user.password)
    new_user = UserInDB(
        username=user.username,
        name=user.name,
        email=user.email,
        hashed_password=hashed_pw,
>>>>>>> 88c05e145529146cc2eb120f263c2adb4df66243
    )
    create_user(new_user)
    return {"msg": "User created successfully"}

@router.post("/login", response_model=Token)
async def login(user: dict = Body(...)):
    username = user.get("username")
    password = user.get("password")

    db_user = get_user(username)
    if not db_user or not pwd_context.verify(password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    token_data = {"sub": username, "exp": expire}
    token = jwt.encode(token_data, SECRET_KEY, algorithm=ALGORITHM)

    return {"access_token": token, "token_type": "bearer"}
