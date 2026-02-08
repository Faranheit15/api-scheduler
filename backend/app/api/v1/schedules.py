from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timedelta
from app.core.database import get_db
from app.models.models import Schedule, Target
from app.schemas.schedule import ScheduleCreate, ScheduleRead

router = APIRouter()

@router.post("/", response_model=ScheduleRead)
async def create_schedule(obj_in: ScheduleCreate, db: AsyncSession = Depends(get_db)):
    # 1. Validate Target exists (Prevents the 500 error you got)
    target_res = await db.execute(select(Target).where(Target.id == obj_in.target_id))
    if not target_res.scalar_one_or_none():
        raise HTTPException(status_code=404, detail=f"Target {obj_in.target_id} not found")

    # 2. Calculate timing
    start_time = obj_in.starts_at or datetime.utcnow()
    expires_at = (start_time + timedelta(seconds=obj_in.duration_seconds)) if obj_in.duration_seconds else None

    db_obj = Schedule(
        target_id=obj_in.target_id,
        interval_seconds=obj_in.interval_seconds,
        duration_seconds=obj_in.duration_seconds,
        starts_at=start_time,
        expires_at=expires_at,
        next_run_at=start_time,
        is_active=True
    )
    
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

@router.get("/", response_model=list[ScheduleRead])
async def list_schedules(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Schedule))
    return result.scalars().all()