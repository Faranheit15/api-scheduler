from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "API Scheduler"
    DATABASE_URL: str = "postgresql+asyncpg://user:password@localhost:5432/scheduler_db"
    
    # Security & Performance
    API_V1_STR: str = "/api/v1"
    
    class Config:
        env_file = ".env"

settings = Settings()