def individual_serial(task) -> dict:
    return {
        "id": str(task["_id"]),
        "title": str(task.get("title", "")),
        "category": str(task.get("category", "daily")),
        "items": task.get("items", [])
    }

def list_serial(tasks) -> list:
    return [individual_serial(task) for task in tasks]