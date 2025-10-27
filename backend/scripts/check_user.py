"""
Script to check what user data is actually in the database.
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config.database import users_collection
from bson import ObjectId

def check_user():
	"""Check user data in database"""
	
	user_id = "68ffbcad5d69f1625eccf5bd"
	
	try:
		user = users_collection.find_one({"_id": ObjectId(user_id)})
		
		if user:
			print("✅ User found in database!")
			print("\nUser data:")
			for key, value in user.items():
				if key != 'Password':  # Don't show password
					print(f"  {key}: {value}")
		else:
			print("❌ User not found!")
			
		# Also check all users
		print("\n" + "="*50)
		print("All users in database:")
		print("="*50)
		all_users = users_collection.find()
		for user in all_users:
			print(f"\nID: {user['_id']}")
			print(f"Name: {user.get('Name', 'N/A')}")
			print(f"Username: {user.get('Username', 'N/A')}")
			print(f"Email: {user.get('Mail', 'N/A')}")
			print(f"Level: {user.get('Level', 'N/A')}")
			
	except Exception as e:
		print(f"Error: {e}")

if __name__ == "__main__":
	check_user()
