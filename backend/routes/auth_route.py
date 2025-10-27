"""
API routes for user authentication. Provides login and registration endpoints.
"""
from fastapi import APIRouter, HTTPException
from config.database import users_collection, _connected_to_mongo
from models.user import User
from schema.schemas import individual_serial
from bson import ObjectId
import hashlib

router = APIRouter()


def hash_password(password: str) -> str:
	"""Simple password hashing using SHA256"""
	return hashlib.sha256(password.encode()).hexdigest()


@router.post('/register')
async def register_user(user: User):
	"""
	Register a new user.
	"""
	try:
		# Check if user already exists
		existing_user = users_collection.find_one({"Mail": user.Mail})
		if existing_user:
			raise HTTPException(status_code=400, detail="Email already registered")
		
		# Hash password
		user_dict = user.dict()
		user_dict['Password'] = hash_password(user_dict['Password'])
		
		# Insert user
		result = users_collection.insert_one(user_dict)
		
		# Return user without password
		created_user = users_collection.find_one({"_id": result.inserted_id})
		user_data = individual_serial(created_user)
		user_data.pop('Password', None)
		
		return {
			"message": "User registered successfully",
			"user": user_data
		}
	except HTTPException:
		raise
	except Exception as e:
		raise HTTPException(status_code=500, detail=str(e))


@router.post('/login')
async def login_user(credentials: dict):
	"""
	Login user with email and password.
	Expected payload: {"email": "user@example.com", "password": "password123"}
	"""
	try:
		email = credentials.get('email')
		password = credentials.get('password')
		
		if not email or not password:
			raise HTTPException(status_code=400, detail="Email and password required")
		
		# Find user
		user = users_collection.find_one({"Mail": email})
		if not user:
			raise HTTPException(status_code=401, detail="Invalid credentials")
		
		# Check password
		hashed_password = hash_password(password)
		if user.get('Password') != hashed_password:
			raise HTTPException(status_code=401, detail="Invalid credentials")
		
		# Return user data without password
		user_data = individual_serial(user)
		user_data.pop('Password', None)
		
		return {
			"message": "Login successful",
			"user": user_data
		}
	except HTTPException:
		raise
	except Exception as e:
		raise HTTPException(status_code=500, detail=str(e))


@router.get('/user/{user_id}')
async def get_user(user_id: str):
	"""
	Get user information by ID.
	"""
	try:
		filter_id = ObjectId(user_id) if _connected_to_mongo else user_id
		user = users_collection.find_one({"_id": filter_id})
		
		if not user:
			raise HTTPException(status_code=404, detail="User not found")
		
		user_data = individual_serial(user)
		user_data.pop('Password', None)
		
		return user_data
	except HTTPException:
		raise
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))


@router.put('/user/{user_id}')
async def update_user(user_id: str, update_data: dict):
	"""
	Update user information.
	"""
	try:
		filter_id = ObjectId(user_id) if _connected_to_mongo else user_id
		
		# Don't allow password updates through this endpoint
		if 'Password' in update_data:
			update_data['Password'] = hash_password(update_data['Password'])
		
		result = users_collection.find_one_and_update(
			{"_id": filter_id},
			{"$set": update_data},
			return_document=True
		)
		
		if not result:
			raise HTTPException(status_code=404, detail="User not found")
		
		user_data = individual_serial(result)
		user_data.pop('Password', None)
		
		return {
			"message": "User updated successfully",
			"user": user_data
		}
	except HTTPException:
		raise
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))
