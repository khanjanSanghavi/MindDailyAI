from jose import JWTError,jwt #type:ignore
from datetime import datetime,timedelta
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login") 

# to get a string like this run:
# openssl rand -hex 32
SECRET_KEY = "e17c8a1addb856b2028581f3c1a614694ab8b8407ae307eb9c9bb00ac42f853d"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def CREATE_ACCESS_TOKEN(data:dict):
    to_encode = data.copy()
    
    expire = datetime.now() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"expiry":expire.timestamp()})
    
    encoded_jwt = jwt.encode(to_encode,SECRET_KEY,algorithm=ALGORITHM)
    return encoded_jwt
    
    
def VERIFY_ACCESS_TOKEN(usertoken:str, credentials_exception ):
    try:
        payload = jwt.decode(usertoken, SECRET_KEY,algorithms=ALGORITHM)
        id = payload.get("userId")
        if payload is None:
            raise credentials_exception
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED, #type:ignore
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    return VERIFY_ACCESS_TOKEN(token,credentials_exception)
    