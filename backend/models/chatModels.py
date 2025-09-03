from pydantic import BaseModel
from typing import Dict, Any,Optional
from models.chatState import ChatState

class ChatRequest(BaseModel):
    # id:str
    input: str
    session_id: int | None = None
    state: Optional[ChatState] = None 
    
    # state: Optional[Dict[str, Any]] = None
    # history: list[str]
    
class ChatResponse(BaseModel):
    # id: str
    response: str
    state:ChatState
    # state: Dict[str, Any]
  