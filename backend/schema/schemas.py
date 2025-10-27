"""
Serialization functions to convert database documents to API response format.
"""

def individual_serial(task) -> dict:
	"""
	Converts a single task/goal/habit document to API response format.
	"""
	return {
	"id": str(task["_id"]),
	"Title": str(task.get("Title", "")),
	"Tag": str(task.get("Tag", task.get("Category", ""))),
	"Category": str(task.get("Category", "")),
	"Items": task.get("Items", []),
	"Completed": task.get("Completed", False),
	"CurrentStreak": task.get("CurrentStreak", 0),
	"BestStreak": task.get("BestStreak", 0),
	"Color": task.get("Color", "#9B8DC7")
	}


def list_serial(tasks) -> list:
	"""
	Converts multiple task documents to API response format.
	"""
	return [individual_serial(task) for task in tasks]
