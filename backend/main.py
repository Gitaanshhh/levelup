"""
FastAPI application entry point. Configures CORS middleware and includes task routes.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.route import router as tasks_router
from routes.goals_route import router as goals_router
from routes.habits_route import router as habits_router
from routes.reset_route import router as reset_router
from scheduler import start_scheduler, stop_scheduler
from contextlib import asynccontextmanager

# Global scheduler instance
scheduler = None

@asynccontextmanager
async def lifespan(app: FastAPI):
	"""Manage application lifecycle - start/stop scheduler"""
	global scheduler
	# Startup: Start the scheduler
	scheduler = start_scheduler()
	yield
	# Shutdown: Stop the scheduler
	stop_scheduler(scheduler)

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tasks_router, prefix="/tasks", tags=["tasks"])
app.include_router(goals_router, prefix="/goals", tags=["goals"])
app.include_router(habits_router, prefix="/habits", tags=["habits"])
app.include_router(reset_router, prefix="/api", tags=["reset"])