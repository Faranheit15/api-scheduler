import httpx
import time
from datetime import datetime
from sqlalchemy import select
from app.models.models import Run, Attempt, Target, Schedule, ScheduleStatus, ErrorType

async def execute_run(run_id: int, session_factory):
    async with session_factory() as session:
        # Explicit join path: Run -> Schedule -> Target
        stmt = (
            select(Run, Target)
            .select_from(Run)
            .join(Schedule, Run.schedule_id == Schedule.id)
            .join(Target, Schedule.target_id == Target.id)
            .where(Run.id == run_id)
        )
        
        res = await session.execute(stmt)
        row = res.fetchone()
        if not row: return
        run, target = row

        attempt = Attempt(run_id=run.id, started_at=datetime.utcnow())
        session.add(attempt)
        run.status = ScheduleStatus.RUNNING
        await session.commit()

        start_time = time.perf_counter()
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                attempt.request_payload = str(target.body) if target.body else None
                resp = await client.request(
                    method=target.method,
                    url=target.url,
                    headers=target.headers,
                    content=target.body
                )
                attempt.response_payload = resp.text[:5000]
                attempt.response_headers = dict(resp.headers)
                attempt.status_code = resp.status_code
                attempt.response_size_bytes = len(resp.content)
                attempt.error_type = ErrorType.NONE if resp.status_code < 400 else (
                    ErrorType.HTTP_4XX if resp.status_code < 500 else ErrorType.HTTP_5XX
                )
                run.status = ScheduleStatus.COMPLETED if resp.status_code < 400 else ScheduleStatus.FAILED
        except httpx.TimeoutException:
            attempt.error_type = ErrorType.TIMEOUT
            run.status = ScheduleStatus.FAILED
        except Exception as e:
            attempt.error_type = ErrorType.UNKNOWN
            attempt.error_message = str(e)
            run.status = ScheduleStatus.FAILED
        
        attempt.finished_at = datetime.utcnow()
        attempt.latency_ms = (time.perf_counter() - start_time) * 1000
        await session.commit()
        print(f"🎯 Task Finished: {target.url} | Status: {run.status.value}")