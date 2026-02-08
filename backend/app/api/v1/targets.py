from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from app.core.database import get_db
from app.models.models import Target
from app.schemas.target import TargetCreate, TargetRead

router = APIRouter()

@router.post("/", response_model=TargetRead)
async def create_target(obj_in: TargetCreate, db: AsyncSession = Depends(get_db)):
    db_obj = Target(**obj_in.model_dump())
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

@router.get("/", response_model=List[TargetRead])
async def list_targets(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Target))
    return result.scalars().all()