from jose import JWTError,jwt #type:ignore
from datetime import datetime,timedelta
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from fastapi import HTTPException, Depends, status
from fastapi import Depends
from sqlalchemy.orm import Session
from core.db import get_db
from models.dbModels import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

# to get a string like this run:
# openssl rand -hex 32
SECRET_KEY = "e17c8a1addb856b2028581f3c1a614694ab8b8407ae307eb9c9bb00ac42f853d"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def CREATE_ACCESS_TOKEN(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "sub": str(data["user_id"])})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def VERIFY_ACCESS_TOKEN(token: str, credentials_exception):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if not user_id:
            raise credentials_exception
        return user_id
    except JWTError:
        raise credentials_exception

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    user_id = VERIFY_ACCESS_TOKEN(token, credentials_exception)
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise credentials_exception
    return user
    