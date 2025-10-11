from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy import text
from sqlalchemy import (
    Column,
    Integer,
    String,
    JSON,
    ForeignKey,
    DateTime,
    Text,
    Date,
    Boolean,
    UniqueConstraint,
    func,
)

Base = declarative_base()


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    gathered_data = Column(JSON, default={})
    password = Column(String, nullable=False)
    severity = Column(String, nullable=True, default="low",server_default=text("'low'"))  # e.g., "low", "moderate", "high"
    # relationships
    sessions = relationship("UserSession", back_populates="user", cascade="all, delete-orphan")
    conversations = relationship("Conversation", back_populates="user", cascade="all, delete-orphan")
    journals = relationship("Journal", back_populates="user", cascade="all, delete-orphan")


class UserSession(Base):
    __tablename__ = "sessions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    user = relationship("User", back_populates="sessions")
    start_time = Column(DateTime, default=func.now())
    end_time = Column(DateTime)


class Conversation(Base):
    __tablename__ = "conversations"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    session_id = Column(Integer, ForeignKey("sessions.id", ondelete="CASCADE"))
    role = Column(String)  # "user" or "assistant"
    message = Column(JSON, default=[])
    
    user = relationship("User", back_populates="conversations") 


class Journal(Base):
    """
    Journal Entry model for storing user's daily reflections.
    Each entry is uniquely identified by date and user.
    """
    __tablename__ = "journals"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    date = Column(Date, nullable=False)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    mood = Column(String, nullable=True)
    tags = Column(JSON, nullable=True)
    is_locked = Column(Boolean, default=False)      
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


    # Ensure a user can only have one journal entry per day
    __table_args__ = (UniqueConstraint("user_id", "date"),)
    
    # relationship
    user = relationship("User", back_populates="journals")

class Psychologist(Base):
    __tablename__ = "psychologists"
    id = Column(Integer,primary_key=True,index=True)
    name = Column(String,nullable=False)
    email = Column(String,unique=True,index=True,nullable=False)
    password = Column(String,nullable=False)
    
    