from pymongo.mongo_client import MongoClient
from pymongo.server_api import ServerApi

uri = "mongodb+srv://admin:admin@cluster0.ipd5976.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0&tls=true&tlsAllowInvalidCertificates=true"

client = MongoClient(uri, server_api=ServerApi('1'))

db = client.tasks_db

collection_name = db["tasks_collection"]