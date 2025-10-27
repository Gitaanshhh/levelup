"""
Script to create a default test user in the database.
Email: user@example.com
Password: password123
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config.database import users_collection
import hashlib

def hash_password(password: str) -> str:
	"""Simple password hashing using SHA256"""
	return hashlib.sha256(password.encode()).hexdigest()

def create_default_user():
	"""Create default test user"""
	
	# Check if user already exists
	existing_user = users_collection.find_one({"Mail": "user@example.com"})
	if existing_user:
		print("Default user already exists!")
		return
	
	# Create user
	user_data = {
		"Name": "Test User",
		"Mail": "user@example.com",
		"Password": hash_password("password123"),
		"Username": "testuser",
		"Level": 1,
		"Points": 0,
		"XP": 0
	}
	
	result = users_collection.insert_one(user_data)
	print(f"✅ Default user created successfully!")
	print(f"   Email: user@example.com")
	print(f"   Password: password123")
	print(f"   User ID: {result.inserted_id}")

if __name__ == "__main__":
	create_default_user()
