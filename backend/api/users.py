from fastapi import APIRouter,Depends
from models.user import User
import models.dbModels as DBModels
from core.db import session,engine,get_db
from sqlalchemy.orm import Session 

router = APIRouter()
#this line creates all the tables in the database which are defined in DBModels
DBModels.base.metadata.create_all(bind=engine)



@router.get("/users")
def getUsers(db:Session = Depends(get_db)):
    users = db.query(DBModels.User).all()
    if users:
        return users
    return "no user"


@router.get("/users/{User_id}")
def getUser(User_id:int,db:Session = Depends(get_db)):
    user = db.query(DBModels.User).filter(DBModels.User.id == User_id).first()
    if user:
        return user
    return "no user"

@router.post("/users",)
def addUser(user:User,db:Session = Depends(get_db)):
    db.add(DBModels.User(**user.model_dump()))
    db.commit()
    return "data added Successfully"

@router.put("/users/{user_id}")
def updateUser(user_id,user:User,db:Session = Depends(get_db)):
    DBuser = db.query(DBModels.User).filter(DBModels.User.id == user_id).first() # whyyy when i remove first error comes
    if user:
        DBuser.name = user.name #type:ignore
        DBuser.email = user.email #type:ignore
        DBuser.password = user.password #type:ignore
        db.commit()
        return "data updated"
    else:
        return "no data found"

@router.delete("/users/{user_id}")
def deleteUser(user_id:int,db:Session = Depends(get_db)):
    user = db.query(DBModels.User).filter(DBModels.User.id == user_id).first()
    if user:
        db.delete(user)
        db.commit()
        return "user ", user_id ," deleted"
    else:
        return "user not found"