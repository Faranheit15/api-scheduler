from pydantic import BaseModel, HttpUrl, Field
from typing import Dict, Optional, Any

class TargetBase(BaseModel):
    name: str
    url: str # Using str to allow template strings if needed, or HttpUrl for strictness
    method: str = Field(default="GET", pattern="^(GET|POST|PUT|DELETE|PATCH)$")
    headers: Dict[str, str] = Field(default_factory=dict)
    body: Optional[str] = None

class TargetCreate(TargetBase):
    pass

class TargetUpdate(TargetBase):
    name: Optional[str] = None
    url: Optional[str] = None

class TargetRead(TargetBase):
    id: int
    class ConfigDict:
        from_attributes = True