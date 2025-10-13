def individual_serial(task) -> dict:
    return {
        "id": str(task["_id"]),
        "name" : str(task["name"]),
        "description" : str(task["description"]),
        "complete" : bool(task["complete"])
    }

def list_serial(tasks) -> list:
    return [individual_serial(task) for task in tasks]