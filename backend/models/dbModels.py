from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy import Column,Integer,String,JSON,ForeignKey,DateTime,Text
from datetime import datetime,timezone

base = declarative_base()

class User(base):
    __tablename__ = "users"
    id = Column(Integer,primary_key = True,index = True)
    name = Column(String)
    email = Column(String)
    gathered_data= Column(JSON)
    password = Column(String)
    
    # relationships
    sessions  = relationship("Session", back_populates="user", cascade="all, delete-orphan")
    conversations = relationship("Conversation", back_populates="user", cascade="all, delete-orphan")

    
# TODO : change default for the end_time it can't be default is should be updated after that 
class Session(base):
    __tablename__ = "sessions"
    id = Column(Integer,primary_key=True,index=True)
    user_id = Column(Integer, ForeignKey("users.id" ,ondelete="CASCADE"),nullable=False) 
    start_time= Column(DateTime, default=lambda: datetime.now(timezone.utc))
    end_time = Column(DateTime,default=lambda: datetime.now(timezone.utc))
    
    # relationships
    user = relationship("User", back_populates="sessions")
    conversations = relationship("Conversation", back_populates="session")
    

class Conversation(base):
    __tablename__ = "conversations"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"),nullable=False)
    session_id = Column(Integer, ForeignKey("sessions.id"),nullable=False)
    role = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    
    # relationships
    user = relationship("User",back_populates="conversations")
    session = relationship("Session", back_populates="conversations")