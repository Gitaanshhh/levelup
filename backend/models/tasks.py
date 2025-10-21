"""
Pydantic models for task data validation and structure definition.
"""
from pydantic import BaseModel
from typing import Optional, List

"""
TODO:
- implement sub tasks
"""

class Task(BaseModel):
	"""
	Represents a single task item within a task collection.
	"""
	Text: str
	Completed: bool = False
	Deadline: Optional[str] = None
	Priority: Optional[int] = None					# Probably out of 10
	Frequency: Optional[int] = 1					# Times per period (default 1)
	# tag: str

class Tasks(BaseModel):
	"""
	Represents a collection of related tasks with category and title.
	"""
	Title: str
	Category: str
	Items: List[Task] = []