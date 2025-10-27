"""
Database connection module. Connects to MongoDB only.
"""
from pymongo.mongo_client import MongoClient
from pymongo.server_api import ServerApi
import os

MONGO_URI = os.environ.get('MONGO_URI', "mongodb://localhost:27017/")

client = None
db = None
collection_name = None
goals_collection = None
habits_collection = None
users_collection = None
_connected_to_mongo = False

try:
	if 'localhost' in MONGO_URI or '127.0.0.1' in MONGO_URI:
		client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000, connectTimeoutMS=2000)
	else:
		client = MongoClient(MONGO_URI, server_api=ServerApi('1'), serverSelectionTimeoutMS=2000, connectTimeoutMS=2000)
	
	client.admin.command('ping')
	db = client.tasks_db
	collection_name = db["tasks_collection"]
	goals_collection = db["goals_collection"]
	habits_collection = db["habits_collection"]
	users_collection = db["users_collection"]
	_connected_to_mongo = True
	print(f'Connected to MongoDB at {MONGO_URI}')
except Exception as e:
	print(f'MongoDB connection failed: {e}')
	raise Exception("MongoDB connection required. Make sure MongoDB is running.")

"""
To Switch Back to Atlas (Cloud MongoDB)
Just set the environment variable:

$env:MONGO_URI = "mongodb+srv://admin:admin@cluster0.ipd5976.mongodb.net/..."
"""