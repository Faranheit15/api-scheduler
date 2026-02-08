import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, session_factory
from app.models.models import Base
from app.worker.scheduler import SchedulerEngine
from app.api.v1 import targets, schedules, metrics
from app.core.logger import setup_logging, logger

setup_logging()

scheduler = SchedulerEngine(session_factory)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Sync DB
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    # Start Scheduler
    task = asyncio.create_task(scheduler.start())
    yield
    # Graceful Shutdown
    await scheduler.stop()
    task.cancel()

app = FastAPI(lifespan=lifespan, title="API Scheduler")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An internal server error occurred. Please check logs."},
    )

app.include_router(targets.router, prefix="/api/v1/targets", tags=["Targets"])
app.include_router(schedules.router, prefix="/api/v1/schedules", tags=["Schedules"])
app.include_router(metrics.router, prefix="/api/v1/metrics", tags=["Metrics"])