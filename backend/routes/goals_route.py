"""
API routes for goals management. Provides CRUD operations for goals collection.
"""
from fastapi import APIRouter, HTTPException
from config.database import goals_collection, _connected_to_mongo
from schema.schemas import list_serial, individual_serial
from bson import ObjectId

router = APIRouter()


@router.get('/')
async def get_all_goals():
	"""
	Retrieves all goals from the collection.
	"""
	goals = list_serial(goals_collection.find())
	return {"goals": goals}


@router.get('/{id}')
async def get_goal(id: str):
	"""
	Retrieves a single goal by ID.
	"""
	try:
		filter_id = ObjectId(id) if _connected_to_mongo else id
		goal = goals_collection.find_one({"_id": filter_id})
		if goal:
			return individual_serial(goal)
		raise HTTPException(status_code=404, detail="Goal not found")
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))


@router.post('/')
async def create_goals(goals: dict):
	"""
	Creates a new goal collection.
	"""
	result = goals_collection.insert_one(dict(goals))
	return {"id": str(result.inserted_id), "message": "Goals created"}


@router.put('/{id}')
async def update_goals(id: str, goals: dict):
	"""
	Updates an existing goal collection by ID.
	"""
	try:
		filter_id = ObjectId(id) if _connected_to_mongo else id
		result = goals_collection.find_one_and_update(
			{"_id": filter_id}, 
			{"$set": dict(goals)},
			return_document=True
		)
		if result:
			return {"id": id, "message": "Goals updated"}
		raise HTTPException(status_code=404, detail="Goal not found")
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))


@router.delete('/{id}')
async def delete_goals(id: str):
	"""
	Deletes a goal collection by ID.
	"""
	try:
		filter_id = ObjectId(id) if _connected_to_mongo else id
		result = goals_collection.find_one_and_delete({"_id": filter_id})
		if result:
			return {"message": "Goals deleted"}
		raise HTTPException(status_code=404, detail="Goal not found")
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))
