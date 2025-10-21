"""
Pydantic models for task data validation and structure definition.
"""
from pydantic import BaseModel
from typing import Optional, List
from datetime import date

class Habit(BaseModel):
	"""
	Represents a single task item within a task collection.
	"""
	Text: str
	Completed: bool = False
	Date: date
	CurrentStreak: int
	BestStreak: int
	Category: str               #Daily, Weekly or monthly period
	Frequency: int

class Habits(BaseModel):
	"""
	Represents a collection of related tasks with category and title.
	"""
	Title: str                  #Not required
	Category: str               #Good/Bad -> Gain/Lose
	Items: List[Habit] = []