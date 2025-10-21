"""
Manual reset endpoints for testing the scheduler functionality.
"""
from fastapi import APIRouter
from scheduler import reset_daily_tasks, reset_weekly_tasks, reset_monthly_tasks

router = APIRouter()

@router.post('/reset/daily')
async def manual_reset_daily():
	"""Manually trigger daily task reset (for testing)"""
	reset_daily_tasks()
	return {"message": "Daily tasks reset completed"}

@router.post('/reset/weekly')
async def manual_reset_weekly():
	"""Manually trigger weekly task reset (for testing)"""
	reset_weekly_tasks()
	return {"message": "Weekly tasks reset completed"}

@router.post('/reset/monthly')
async def manual_reset_monthly():
	"""Manually trigger monthly task reset (for testing)"""
	reset_monthly_tasks()
	return {"message": "Monthly tasks reset completed"}

@router.post('/reset/all')
async def manual_reset_all():
	"""Manually trigger all task resets (for testing)"""
	reset_daily_tasks()
	reset_weekly_tasks()
	reset_monthly_tasks()
	return {"message": "All tasks reset completed"}
