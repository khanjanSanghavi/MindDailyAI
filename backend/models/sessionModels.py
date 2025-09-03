from pydantic import BaseModel
from typing import Dict
from datetime import datetime

class session(BaseModel):
    id:int
    userId : int
    