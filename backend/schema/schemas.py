"""
Serialization functions to convert database documents to API response format.
"""

def individual_serial(task) -> dict:
	"""
	Converts a single task document to API response format.
	"""
	return {
		"id": str(task["_id"]),
		"Title": str(task.get("Title", "")),
		"Category": str(task.get("Category", "daily")),
		"Items": task.get("Items", [])
	}


def list_serial(tasks) -> list:
	"""
	Converts multiple task documents to API response format.
	"""
	return [individual_serial(task) for task in tasks]