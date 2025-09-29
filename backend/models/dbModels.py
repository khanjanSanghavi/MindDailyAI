from requests import session
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.orm import Session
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
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any

Base = declarative_base()

# ---------------------------
# Existing models (kept)
# ---------------------------
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    role = Column(String, nullable=False)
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
    
    user = relationship("User", back_populates="conversations")  # <-- Add this line


# ---------------------------
# New Journaling models
# ---------------------------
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


#TODO- priyank - this should go in a separate file
# -------------------------------#
# Convenience utils (kept)
# -------------------------------#
def compute_journaling_streak(db: Session, user_id: int) -> int:
    """
    Computes a simple streak: consecutive days including today that have an entry.
    This is a DB-driven implementation but minimal — for larger datasets consider optimizing.
    """
    today = datetime.now(timezone.utc).date()
    # fetch dates for user's journals ordered desc
    rows = db.query(Journal.date).filter(Journal.user_id == user_id).order_by(Journal.date.desc()).all()
    dates = [r[0] for r in rows]
    streak = 0
    current = today
    for d in dates:
        if d == current:
            streak += 1
            current = current - timedelta(days=1)
        elif d < current:
            break  # Gap in the streak
    return int(streak)
