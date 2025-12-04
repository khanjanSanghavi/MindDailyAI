from unittest.mock import Base
from numpy import require
from pydantic import BaseModel, Field
from typing import List, Optional

class Profile(BaseModel):
    known: bool
    age: Optional[int] = None
    gender: Optional[str] = None
    sleep: Optional[int] = None
    stress: Optional[str] = None

class PsychologistExchange(BaseModel):
    user: str
    bot: str

class Memory(BaseModel):
    last_input: str
    last_response: Optional[str]
    history: List[PsychologistExchange] = Field(default_factory=list)
    history_len: int = 0
    exited: bool = False
    profile: Profile
    session_summary: Optional[str] = None 


class ChatState(BaseModel):
    input: str
    currinput: str
    information_gathered: bool = False
    general_information: Optional[str] = None
    response: Optional[str] = None
    profile: Optional[Profile] = None
    profile_prompt: Optional[str] = None
    safety: Optional[str] = None
    safe: bool = True
    psychologist_session: List[PsychologistExchange] = Field(default_factory=list)
    memory: Optional[Memory] = None
    exit: bool = False
    stage: Optional[str] = "start"
    severity: Optional[str] = "low"  
    user_data: Optional[dict] = None  # For caching user info (gathered_data, severity, etc)
    severity_counter: int = 0
