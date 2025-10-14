"""
Pydantic models for task data validation and structure definition.
"""
from pydantic import BaseModel
from typing import Optional, List


class Task(BaseModel):
	"""
	Represents a single task item within a task collection.
	"""
	text: str
	completed: bool = False
	deadline: Optional[str] = None


class Tasks(BaseModel):
	"""
	Represents a collection of related tasks with category and title.
	"""
	title: str
	category: str
	items: List[Task] = []