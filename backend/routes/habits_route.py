"""
API routes for habits management. Provides CRUD operations for habits collection.
"""
from fastapi import APIRouter, HTTPException
from config.database import habits_collection, _connected_to_mongo
from schema.schemas import list_serial, individual_serial
from bson import ObjectId

router = APIRouter()


@router.get('/')
async def get_all_habits():
	"""
	Retrieves all habits from the collection.
	"""
	habits = list_serial(habits_collection.find())
	return {"habits": habits}


@router.get('/{id}')
async def get_habit(id: str):
	"""
	Retrieves a single habit by ID.
	"""
	try:
		filter_id = ObjectId(id) if _connected_to_mongo else id
		habit = habits_collection.find_one({"_id": filter_id})
		if habit:
			return individual_serial(habit)
		raise HTTPException(status_code=404, detail="Habit not found")
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))


@router.post('/')
async def create_habits(habits: dict):
	"""
	Creates a new habit collection.
	"""
	result = habits_collection.insert_one(dict(habits))
	return {"id": str(result.inserted_id), "message": "Habits created"}


@router.put('/{id}')
async def update_habits(id: str, habits: dict):
	"""
	Updates an existing habit collection by ID.
	"""
	try:
		filter_id = ObjectId(id) if _connected_to_mongo else id
		result = habits_collection.find_one_and_update(
			{"_id": filter_id}, 
			{"$set": dict(habits)},
			return_document=True
		)
		if result:
			return {"id": id, "message": "Habits updated"}
		raise HTTPException(status_code=404, detail="Habit not found")
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))


@router.delete('/{id}')
async def delete_habits(id: str):
	"""
	Deletes a habit collection by ID.
	"""
	try:
		filter_id = ObjectId(id) if _connected_to_mongo else id
		result = habits_collection.find_one_and_delete({"_id": filter_id})
		if result:
			return {"message": "Habits deleted"}
		raise HTTPException(status_code=404, detail="Habit not found")
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))
