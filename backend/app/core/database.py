from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.core.config import settings

# Optimized for Neon + asyncpg
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    pool_pre_ping=True,
    pool_recycle=300,
    # We pass 'ssl' as a boolean here. 
    # asyncpg recognizes 'ssl=True', but crashes on 'sslmode=require'
    connect_args={
        "ssl": True,
    }
)

session_factory = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

async def get_db():
    async with session_factory() as session:
        try:
            yield session
        finally:
            await session.close()