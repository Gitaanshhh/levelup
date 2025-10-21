"""
Pydantic models for task data validation and structure definition.
"""
from pydantic import BaseModel
from typing import Optional, List


class User(BaseModel):
	"""
	Represents the User
	"""
	Name: str
	Mail: str
	Password: str
	Username: str
	Level: int
	Points: int
	XP: int