"""
Pydantic models for habit data validation and structure definition.
"""
from pydantic import BaseModel
from typing import Optional
from datetime import date

class Habit(BaseModel):
	"""
	Represents a single habit with tracking information.
	Each habit is a standalone entity that can be checked daily.
	"""
	Title: str
	Tag: str = "health"
	Completed: bool = False
	CurrentStreak: int = 0
	BestStreak: int = 0
	Color: str = "#9B8DC7"
