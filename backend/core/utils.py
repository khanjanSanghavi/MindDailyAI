from passlib.context import CryptContext

def hasshed_password(pas:str):
    return CryptContext(schemes=["bcrypt"], deprecated="auto").hash(pas)

def verify_password(password:str , hashedPassword)-> bool:
    return CryptContext(schemes=["bcrypt"]).verify(password,hashedPassword)