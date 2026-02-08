from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.models import Attempt, ErrorType

router = APIRouter()

@router.get("/")
async def get_metrics(db: AsyncSession = Depends(get_db)):
    # Aggregate stats
    stats_query = select(
        func.count(Attempt.id).label("total_requests"),
        func.avg(Attempt.latency_ms).label("avg_latency"),
        func.sum(Attempt.response_size_bytes).label("total_bytes")
    )
    
    # Error classification breakdown
    error_query = select(
        Attempt.error_type,
        func.count(Attempt.id)
    ).group_by(Attempt.error_type)
    
    stats_res = await db.execute(stats_query)
    error_res = await db.execute(error_query)
    
    stats = stats_res.fetchone()
    errors = {err_type.value: count for err_type, count in error_res.all()}
    
    return {
        "summary": {
            "total_requests": stats.total_requests or 0,
            "avg_latency_ms": round(stats.avg_latency or 0, 2),
            "total_data_kb": round((stats.total_bytes or 0) / 1024, 2)
        },
        "error_breakdown": errors
    }