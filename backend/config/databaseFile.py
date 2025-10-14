"""
Database connection module. Attempts MongoDB connection, falls back to local JSON file storage if unavailable.
"""
import os
import json
import threading
from bson import ObjectId

try:
	from pymongo.mongo_client import MongoClient
	from pymongo.server_api import ServerApi
except Exception:
	MongoClient = None
	ServerApi = None

MONGO_URI = os.environ.get('MONGO_URI', "mongodb://localhost:27017/")
MONGO_URI_ATLAS = "mongodb+srv://admin:admin@cluster0.ipd5976.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"

DATA_DIR = os.path.join(os.path.dirname(__file__), '..', 'data')
os.makedirs(DATA_DIR, exist_ok=True)
DATA_FILE = os.path.join(DATA_DIR, 'tasks.json')
_file_lock = threading.Lock()


def _read_file_docs():
	"""
	Reads all documents from the local JSON file with thread safety.
	"""
	with _file_lock:
		if not os.path.exists(DATA_FILE):
			with open(DATA_FILE, 'w', encoding='utf-8') as f:
				json.dump([], f)
			return []
		with open(DATA_FILE, 'r', encoding='utf-8') as f:
			try:
				return json.load(f)
			except Exception:
				return []


def _write_file_docs(docs):
	"""
	Writes all documents to the local JSON file with thread safety.
	"""
	with _file_lock:
		with open(DATA_FILE, 'w', encoding='utf-8') as f:
			json.dump(docs, f, ensure_ascii=False, indent=2)


class InsertOneResult:
	"""
	Mimics pymongo InsertOneResult to maintain API compatibility.
	"""
	def __init__(self, inserted_id):
		self.inserted_id = inserted_id


class FileCollection:
	"""
	File-backed collection implementing minimal PyMongo API for local storage fallback.
	"""
	
	def find(self):
		"""
		Returns all documents from the collection.
		"""
		return _read_file_docs()

	def find_one(self, filter):
		"""
		Finds a single document matching the filter criteria.
		"""
		docs = _read_file_docs()
		if not filter:
			return None
		_id = filter.get('_id')
		id_str = str(_id)
		for d in docs:
			if str(d.get('_id')) == id_str:
				return d
		return None

	def insert_one(self, document):
		"""
		Inserts a new document and returns the generated ID.
		"""
		docs = _read_file_docs()
		new = dict(document)
		new_id = str(ObjectId())
		new['_id'] = new_id
		docs.append(new)
		_write_file_docs(docs)
		return InsertOneResult(new_id)

	def find_one_and_update(self, filter, update, return_document=True):
		"""
		Finds and updates a document, returning the updated document.
		"""
		docs = _read_file_docs()
		_id = filter.get('_id')
		id_str = str(_id)
		for i, d in enumerate(docs):
			if str(d.get('_id')) == id_str:
				set_doc = update.get('$set') or {}
				set_doc['_id'] = d.get('_id')
				docs[i] = set_doc
				_write_file_docs(docs)
				return docs[i]
		return None

	def find_one_and_delete(self, filter):
		"""
		Finds and deletes a document, returning the deleted document.
		"""
		docs = _read_file_docs()
		_id = filter.get('_id')
		id_str = str(_id)
		for i, d in enumerate(docs):
			if str(d.get('_id')) == id_str:
				removed = docs.pop(i)
				_write_file_docs(docs)
				return removed
		return None


collection_name = None
db = None
client = None
_connected_to_mongo = False

if MongoClient is not None:
	# Try local MongoDB first
	try:
		client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000, connectTimeoutMS=2000)
		client.admin.command('ping')
		db = client.tasks_db
		collection_name = db["tasks_collection"]
		_connected_to_mongo = True
		print(f'Connected to local MongoDB at {MONGO_URI}')
	except Exception as e:
		print(f'Local MongoDB connection failed: {e}')
		
		# Try Atlas MongoDB
		try:
			client = MongoClient(MONGO_URI_ATLAS, server_api=ServerApi('1'), serverSelectionTimeoutMS=2000, connectTimeoutMS=2000)
			client.admin.command('ping')
			db = client.tasks_db
			collection_name = db["tasks_collection"]
			_connected_to_mongo = True
			print('Connected to MongoDB Atlas')
		except Exception as e2:
			print(f'MongoDB Atlas connection failed: {e2}')
			client = None
			db = None
			collection_name = FileCollection()
			_connected_to_mongo = False
			print(f'Using file-based storage at {DATA_FILE}')
else:
	collection_name = FileCollection()
	print(f'pymongo not available - using file-based storage at {DATA_FILE}')
