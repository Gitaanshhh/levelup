from pymongo.mongo_client import MongoClient

uri = "mongodb+srv://admin:admin@cluster0.ipd5976.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"

client = MongoClient(uri)

# selects (or creates, if it doesn’t exist) a database called tasks_db
db = client.tasks_db

# This selects (or creates) a collection named tasks_collection inside the tasks_db database.
collection_name = db["tasks_collection"]