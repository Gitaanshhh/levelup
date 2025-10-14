from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class Task(BaseModel):
    text: str
    completed: bool = False
    deadline: Optional[str] = None

class Tasks(BaseModel):
    title: str
    category: str
    items: List[Task] = []