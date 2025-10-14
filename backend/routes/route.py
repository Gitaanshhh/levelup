from fastapi import APIRouter, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models.tasks import Tasks
from config.database import collection_name
from schema.schemas import list_serial, individual_serial
from bson import ObjectId

router = APIRouter()

# GET all tasks
@router.get('/')
async def get_all_tasks():
    tasks = list_serial(collection_name.find())
    return {"tasks": tasks}

# GET single task by ID
@router.get('/{id}')
async def get_task(id: str):
    try:
        task = collection_name.find_one({"_id": ObjectId(id)})
        if task:
            return individual_serial(task)
        raise HTTPException(status_code=404, detail="Task not found")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# POST create new tasks
@router.post('/')
async def create_tasks(tasks: Tasks):
    result = collection_name.insert_one(dict(tasks))
    return {"id": str(result.inserted_id), "message": "Tasks created"}

# PUT update tasks by ID
@router.put('/{id}')
async def update_tasks(id: str, tasks: Tasks):
    try:
        result = collection_name.find_one_and_update(
            {"_id": ObjectId(id)}, 
            {"$set": dict(tasks)},
            return_document=True
        )
        if result:
            return {"id": id, "message": "Tasks updated"}
        raise HTTPException(status_code=404, detail="Task not found")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# DELETE tasks by ID
@router.delete('/{id}')
async def delete_tasks(id: str):
    try:
        result = collection_name.find_one_and_delete({"_id": ObjectId(id)})
        if result:
            return {"message": "Tasks deleted"}
        raise HTTPException(status_code=404, detail="Task not found")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
