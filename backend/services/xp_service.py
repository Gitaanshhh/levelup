"""
XP and leveling service for rewarding user actions.
"""

def calculate_xp_for_level(level: int) -> int:
	"""Calculate total XP needed for a specific level."""
	return level * 100

def calculate_task_xp(priority: int = 5, completed: bool = True) -> int:
	"""Calculate XP reward for completing a task."""
	if not completed:
		return 0
	base_xp = 20
	priority_multiplier = priority / 5
	return int(base_xp * priority_multiplier)

def calculate_habit_xp(streak: int = 1) -> int:
	"""Calculate XP reward for completing a habit."""
	base_xp = 50
	streak_bonus = min(streak * 5, 50)
	return base_xp + streak_bonus

def calculate_goal_xp(progress: int = 100) -> int:
	"""Calculate XP reward for goal progress."""
	if progress >= 100:
		return 200
	return int(progress * 2)

def award_xp(current_xp: int, current_level: int, xp_to_add: int) -> dict:
	"""
	Award XP to user and handle level-ups.
	Returns dict with new XP, level, and level-up status.
	"""
	new_xp = current_xp + xp_to_add
	new_level = current_level
	leveled_up = False
	
	xp_for_next_level = calculate_xp_for_level(new_level + 1)
	
	while new_xp >= xp_for_next_level:
		new_xp -= xp_for_next_level
		new_level += 1
		leveled_up = True
		xp_for_next_level = calculate_xp_for_level(new_level + 1)
	
	return {
		"XP": new_xp,
		"Level": new_level,
		"leveled_up": leveled_up,
		"xp_gained": xp_to_add,
		"max_xp": xp_for_next_level
	}
