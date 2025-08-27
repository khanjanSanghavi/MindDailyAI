from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import Column,Integer,String,JSON

base = declarative_base()

class User(base):
    __tablename__ = "users"
    id = Column(Integer,primary_key = True,index = True)
    name = Column(String)
    email = Column(String)
    gathered_data= Column(JSON)
    password = Column(String)
    