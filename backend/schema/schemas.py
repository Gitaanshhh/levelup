"""
Serialization functions to convert database documents to API response format.
"""

def individual_serial(task) -> dict:
	"""
	Converts a single task document to API response format.
	"""
	return {
		"id": str(task["_id"]),
		"title": str(task.get("title", "")),
		"category": str(task.get("category", "daily")),
		"items": task.get("items", [])
	}


def list_serial(tasks) -> list:
	"""
	Converts multiple task documents to API response format.
	"""
	return [individual_serial(task) for task in tasks]