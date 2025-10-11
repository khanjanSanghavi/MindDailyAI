from typing import List, Optional
from datetime import date, datetime
from pydantic import BaseModel


class JournalBase(BaseModel):
    title: str
    content: str
    date: date
    mood: Optional[str] = None
    tags: Optional[List[str]] = []
    is_locked: Optional[bool] = False

class JournalCreate(JournalBase):
    pass

class JournalUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    mood: Optional[str] = None
    tags: Optional[List[str]] = None
    is_locked: Optional[bool] = None

class JournalOut(JournalBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    class Config:
        form_attributes = True
        
class StreakResponse(BaseModel):
    streak: int