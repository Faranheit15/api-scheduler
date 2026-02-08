from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class ScheduleBase(BaseModel):
    target_id: int
    interval_seconds: int = Field(gt=0)
    duration_seconds: Optional[int] = Field(None, gt=0) # For "Window" style

class ScheduleCreate(ScheduleBase):
    starts_at: Optional[datetime] = None

class ScheduleRead(ScheduleBase):
    id: int
    next_run_at: datetime
    is_active: bool
    expires_at: Optional[datetime]
    class ConfigDict:
        from_attributes = True