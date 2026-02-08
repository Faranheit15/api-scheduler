import asyncio
import logging
from datetime import datetime, timedelta
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.models import Schedule, Run, ScheduleStatus
from app.worker.executor import execute_run

logger = logging.getLogger(__name__)

class SchedulerEngine:
    def __init__(self, session_factory):
        self.session_factory = session_factory
        self._running = False
        self._semaphore = asyncio.Semaphore(50) # Limit concurrent HTTP calls

    async def start(self):
        self._running = True
        while self._running:
            try:
                await self._tick()
            except Exception as e:
                logger.error(f"Scheduler tick error: {e}")
            await asyncio.sleep(1)

    async def stop(self):
        self._running = False

    async def _tick(self):
        async with self.session_factory() as session:
            async with session.begin():
                now = datetime.utcnow()
                
                # 1. Find due schedules and lock them
                # SKIP LOCKED prevents multiple workers from grabbing the same schedule
                stmt = (
                    select(Schedule)
                    .where(
                        Schedule.is_active == True,
                        Schedule.next_run_at <= now
                    )
                    .with_for_update(skip_locked=True)
                )
                result = await session.execute(stmt)
                due_schedules = result.scalars().all()

                for schedule in due_schedules:
                    # Check if window expired
                    if schedule.expires_at and now > schedule.expires_at:
                        schedule.is_active = False
                        continue

                    # 2. Create the Run record (The Intent)
                    run = Run(
                        schedule_id=schedule.id,
                        scheduled_for=schedule.next_run_at,
                        status=ScheduleStatus.PENDING
                    )
                    session.add(run)
                    await session.flush() # Get run.id

                    # 3. Drift Correction: Calculate next run
                    # We add interval to the scheduled time, not 'now', to maintain cadence
                    schedule.next_run_at = schedule.next_run_at + timedelta(seconds=schedule.interval_seconds)
                    
                    # 4. Trigger Executor (Fire and forget from the DB transaction perspective)
                    # We pass the run_id to the executor
                    asyncio.create_task(self._safe_execute(run.id))

    async def _safe_execute(self, run_id: int):
        async with self._semaphore:
            await execute_run(run_id, self.session_factory)