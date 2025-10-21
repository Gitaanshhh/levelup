"""
Pydantic models for task data validation and structure definition.
"""
from pydantic import BaseModel
from typing import Optional, List

class Goal(BaseModel):
	"""
	Represents a single task item within a task collection.
	"""
	Text: str
	Completed: bool = False
	Deadline: Optional[str] = None
	Progress: int

class Goals(BaseModel):
	"""
	Represents a collection of related tasks with category and title.
	"""
	Title: str
	Category: str
	Items: List[Goal] = []