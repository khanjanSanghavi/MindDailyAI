from fastapi import APIRouter, HTTPException, Depends, Body
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta

router = APIRouter()

# -------------------------------
# JWT + password hashing setup
# -------------------------------
SECRET_KEY = "supersecretkey"  # ⚠️ change in production
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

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

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

# -------------------------------
# In-memory "database"
# -------------------------------
fake_users_db: dict[str, UserInDB] = {}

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
