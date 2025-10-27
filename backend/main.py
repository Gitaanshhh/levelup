"""
FastAPI application entry point. Configures CORS middleware and includes task routes.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.route import router as tasks_router
from routes.goals_route import router as goals_router
from routes.habits_route import router as habits_router
from routes.reset_route import router as reset_router
from routes.auth_route import router as auth_router
from scheduler import start_scheduler, stop_scheduler
from contextlib import asynccontextmanager

# Global scheduler instance
scheduler = None

@asynccontextmanager
async def lifespan(app: FastAPI):
	"""Manage application lifecycle - start/stop scheduler.

	We record scheduler instance on `app.state` so repeated imports/reloads in the
	same process won't start multiple schedulers. Note: this does not prevent
	multiple scheduler processes when running multiple uvicorn worker processes
	(that's expected) — for that run a single scheduler process or use an
	external job service.
	"""
	global scheduler
	# If a scheduler is already attached to app.state in this process, reuse it
	if getattr(app.state, "scheduler_started", False):
		yield
		return

	# Startup: Start the scheduler and mark it on app.state
	scheduler = start_scheduler()
	app.state.scheduler = scheduler
	app.state.scheduler_started = True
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
app.include_router(auth_router, prefix="/auth", tags=["auth"])


@app.get("/")
async def root():
	"""Simple root endpoint to verify the server is up and document available prefixes."""
	return {
		"ok": True,
		"message": "API running. Available prefixes: /tasks, /goals, /habits, /api, /auth"
	}