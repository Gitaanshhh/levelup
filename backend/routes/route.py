from fastapi import APIRouter
from fastapi.middleware.cors import CORSMiddleware

from models.task import Task
from config.database import collection_name
from schema.schemas import list_serial, individual_serial
from bson import ObjectId

router = APIRouter()

# GET Request 
@router.get('/')
async def get_tasks():
    tasks = list_serial(collection_name.find()) # finds everything in this collection
    return {"tasks": tasks}

# POST Request 
@router.post('/')
async def post_task(task : Task):
    result = collection_name.insert_one(dict(task))
    return {"id": str(result.inserted_id), "message": "Task created"}

# PUT Request 
@router.put('/{id}')
async def put_task(id : str, task : Task):
    collection_name.find_one_and_update({"_id":ObjectId(id)}, {"$set":dict(task)})
    return {"message": "Task updated"}

# DELETE Request 
@router.delete('/{id}')
async def delete_task(id : str):
    collection_name.find_one_and_delete({"_id":ObjectId(id)})
    return {"message": "Task deleted"}
