"""
Serialization functions to convert database documents to API response format.
"""

def individual_serial(task) -> dict:
	"""
	Converts a single task/goal/habit/user document to API response format.
	Handles different document types dynamically.
	"""
	result = {
		"id": str(task["_id"])
	}
	
	# Common fields for tasks/goals/habits
	if "Title" in task:
		result["Title"] = str(task.get("Title", ""))
	if "Tag" in task:
		result["Tag"] = str(task.get("Tag", ""))
	if "Category" in task:
		result["Category"] = str(task.get("Category", ""))
	if "Items" in task:
		result["Items"] = task.get("Items", [])
	if "Completed" in task:
		result["Completed"] = task.get("Completed", False)
	if "CurrentStreak" in task:
		result["CurrentStreak"] = task.get("CurrentStreak", 0)
	if "BestStreak" in task:
		result["BestStreak"] = task.get("BestStreak", 0)
	if "Color" in task:
		result["Color"] = task.get("Color", "#9B8DC7")
	
	# User-specific fields
	if "Name" in task:
		result["Name"] = str(task.get("Name", ""))
	if "Username" in task:
		result["Username"] = str(task.get("Username", ""))
	if "Mail" in task:
		result["Mail"] = str(task.get("Mail", ""))
	if "Level" in task:
		result["Level"] = task.get("Level", 1)
	if "Points" in task:
		result["Points"] = task.get("Points", 0)
	if "XP" in task:
		result["XP"] = task.get("XP", 0)
	
	return result


def list_serial(tasks) -> list:
	"""
	Converts multiple task documents to API response format.
	"""
	return [individual_serial(task) for task in tasks]
