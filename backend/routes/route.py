"""
API routes for task management. Provides CRUD operations for tasks collection.
"""
from fastapi import APIRouter, HTTPException
from config.database import collection_name, _connected_to_mongo
from schema.schemas import list_serial, individual_serial
from bson import ObjectId

router = APIRouter()


@router.get('/')
async def get_all_tasks():
	"""
	Retrieves all tasks from the collection.
	"""
	tasks = list_serial(collection_name.find())
	return {"tasks": tasks}


@router.get('/{id}')
async def get_task(id: str):
	"""
	Retrieves a single task by ID.
	"""
	try:
		filter_id = ObjectId(id) if _connected_to_mongo else id
		task = collection_name.find_one({"_id": filter_id})
		if task:
			return individual_serial(task)
		raise HTTPException(status_code=404, detail="Task not found")
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))


@router.post('/')
async def create_tasks(tasks: dict):
	"""
	Creates a new task collection.
	"""
	result = collection_name.insert_one(dict(tasks))
	return {"id": str(result.inserted_id), "message": "Tasks created"}


@router.put('/{id}')
async def update_tasks(id: str, tasks: dict):
	"""
	Updates an existing task collection by ID.
	"""
	try:
		filter_id = ObjectId(id) if _connected_to_mongo else id
		result = collection_name.find_one_and_update(
			{"_id": filter_id}, 
			{"$set": dict(tasks)},
			return_document=True
		)
		if result:
			return {"id": id, "message": "Tasks updated"}
		raise HTTPException(status_code=404, detail="Task not found")
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))


@router.delete('/{id}')
async def delete_tasks(id: str):
	"""
	Deletes a task collection by ID.
	"""
	try:
		filter_id = ObjectId(id) if _connected_to_mongo else id
		result = collection_name.find_one_and_delete({"_id": filter_id})
		if result:
			return {"message": "Tasks deleted"}
		raise HTTPException(status_code=404, detail="Task not found")
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))
