"""
Task reset scheduler using APScheduler for automatic task resets.
Resets tasks based on their category: daily, weekly, monthly.
"""
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from config.database import collection_name, _connected_to_mongo
from datetime import datetime
import pytz

# Get local timezone
LOCAL_TZ = pytz.timezone('UTC')  # Change to your timezone, e.g., 'America/New_York', 'Europe/London'

"""
LOCAL_TZ = pytz.timezone('America/New_York')      # Eastern Time
LOCAL_TZ = pytz.timezone('America/Los_Angeles')   # Pacific Time
LOCAL_TZ = pytz.timezone('Europe/London')         # GMT/BST
LOCAL_TZ = pytz.timezone('Asia/Tokyo')            # Japan Time
LOCAL_TZ = pytz.timezone('Australia/Sydney')      # Sydney Time
LOCAL_TZ = pytz.timezone('Asia/Kolkata')          # India Time
"""


def reset_daily_tasks():
	"""Reset all daily tasks at midnight local time"""
	try:
		if not _connected_to_mongo:
			print("MongoDB not connected, skipping daily reset")
			return
		
		# Find all tasks with daily category
		daily_collections = collection_name.find({"Category": "daily"})
		
		reset_count = 0
		for collection in daily_collections:
			# Reset all items in this collection
			updated_items = []
			for item in collection.get('Items', []):
				item['Completed'] = False
				updated_items.append(item)
			
			# Update the collection
			collection_name.update_one(
				{"_id": collection['_id']},
				{"$set": {"Items": updated_items}}
			)
			reset_count += len(updated_items)
		
		print(f"✅ Daily reset completed at {datetime.now(LOCAL_TZ)} - Reset {reset_count} tasks")
	except Exception as e:
		print(f"❌ Error in daily reset: {e}")


def reset_weekly_tasks():
	"""Reset all weekly tasks every Monday at midnight local time"""
	try:
		if not _connected_to_mongo:
			print("MongoDB not connected, skipping weekly reset")
			return
		
		# Find all tasks with weekly category
		weekly_collections = collection_name.find({"Category": "weekly"})
		
		reset_count = 0
		for collection in weekly_collections:
			# Reset all items in this collection
			updated_items = []
			for item in collection.get('Items', []):
				item['Completed'] = False
				updated_items.append(item)
			
			# Update the collection
			collection_name.update_one(
				{"_id": collection['_id']},
				{"$set": {"Items": updated_items}}
			)
			reset_count += len(updated_items)
		
		print(f"✅ Weekly reset completed at {datetime.now(LOCAL_TZ)} - Reset {reset_count} tasks")
	except Exception as e:
		print(f"❌ Error in weekly reset: {e}")


def reset_monthly_tasks():
	"""Reset all monthly tasks on the 1st of each month at midnight local time"""
	try:
		if not _connected_to_mongo:
			print("MongoDB not connected, skipping monthly reset")
			return
		
		# Find all tasks with monthly category
		monthly_collections = collection_name.find({"Category": "monthly"})
		
		reset_count = 0
		for collection in monthly_collections:
			# Reset all items in this collection
			updated_items = []
			for item in collection.get('Items', []):
				item['Completed'] = False
				updated_items.append(item)
			
			# Update the collection
			collection_name.update_one(
				{"_id": collection['_id']},
				{"$set": {"Items": updated_items}}
			)
			reset_count += len(updated_items)
		
		print(f"✅ Monthly reset completed at {datetime.now(LOCAL_TZ)} - Reset {reset_count} tasks")
	except Exception as e:
		print(f"❌ Error in monthly reset: {e}")


def start_scheduler():
	"""Initialize and start the background scheduler"""
	scheduler = BackgroundScheduler(timezone=LOCAL_TZ)
	
	# Daily reset at midnight (00:00)
	scheduler.add_job(
		reset_daily_tasks,
		CronTrigger(hour=0, minute=0, timezone=LOCAL_TZ),
		id='daily_reset',
		name='Reset daily tasks at midnight',
		replace_existing=True
	)
	
	# Weekly reset every Monday at midnight (00:00)
	scheduler.add_job(
		reset_weekly_tasks,
		CronTrigger(day_of_week='mon', hour=0, minute=0, timezone=LOCAL_TZ),
		id='weekly_reset',
		name='Reset weekly tasks on Monday midnight',
		replace_existing=True
	)
	
	# Monthly reset on the 1st of each month at midnight (00:00)
	scheduler.add_job(
		reset_monthly_tasks,
		CronTrigger(day=1, hour=0, minute=0, timezone=LOCAL_TZ),
		id='monthly_reset',
		name='Reset monthly tasks on 1st of month',
		replace_existing=True
	)
	
	scheduler.start()
	print(f"🕐 Scheduler started with local timezone: {LOCAL_TZ}")
	print("📅 Scheduled jobs:")
	print("  - Daily tasks: Reset at 00:00 every day")
	print("  - Weekly tasks: Reset at 00:00 every Monday")
	print("  - Monthly tasks: Reset at 00:00 on the 1st of each month")
	
	return scheduler


def stop_scheduler(scheduler):
	"""Stop the scheduler gracefully"""
	if scheduler:
		scheduler.shutdown()
		print("🛑 Scheduler stopped")
