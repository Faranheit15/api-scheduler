import enum
from datetime import datetime
from typing import Optional, Dict, Any
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, JSON, Enum, Text, Float
from sqlalchemy.orm import relationship, declarative_base

Base = declarative_base()

class ScheduleStatus(enum.Enum):
    PENDING = "PENDING"
    RUNNING = "RUNNING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"
    MISSED = "MISSED"

class ErrorType(enum.Enum):
    NONE = "NONE"
    TIMEOUT = "TIMEOUT"
    DNS = "DNS"
    CONNECTION = "CONNECTION"
    HTTP_4XX = "HTTP_4XX"
    HTTP_5XX = "HTTP_5XX"
    UNKNOWN = "UNKNOWN"

class Target(Base):
    __tablename__ = "targets"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    url = Column(String, nullable=False)
    method = Column(String, default="GET")
    headers = Column(JSON, default=dict)
    body = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    schedules = relationship("Schedule", back_populates="target", cascade="all, delete-orphan")

class Schedule(Base):
    __tablename__ = "schedules"
    id = Column(Integer, primary_key=True)
    target_id = Column(Integer, ForeignKey("targets.id"), nullable=False)
    
    interval_seconds = Column(Integer, nullable=False)
    duration_seconds = Column(Integer, nullable=True) # For "Window" style
    
    starts_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)
    next_run_at = Column(DateTime, index=True)
    
    is_active = Column(Boolean, default=True)
    
    target = relationship("Target", back_populates="schedules")
    runs = relationship("Run", back_populates="schedule")

class Run(Base):
    __tablename__ = "runs"
    id = Column(Integer, primary_key=True)
    schedule_id = Column(Integer, ForeignKey("schedules.id"), nullable=False)
    scheduled_for = Column(DateTime, nullable=False)
    status = Column(Enum(ScheduleStatus), default=ScheduleStatus.PENDING)
    
    schedule = relationship("Schedule", back_populates="runs")
    attempts = relationship("Attempt", back_populates="run")

class Attempt(Base):
    __tablename__ = "attempts"
    id = Column(Integer, primary_key=True)
    run_id = Column(Integer, ForeignKey("runs.id"), nullable=False)
    
    started_at = Column(DateTime, default=datetime.utcnow)
    finished_at = Column(DateTime, nullable=True)
    
    status_code = Column(Integer, nullable=True)
    latency_ms = Column(Float, nullable=True)
    response_size_bytes = Column(Integer, nullable=True)
    error_type = Column(Enum(ErrorType), default=ErrorType.NONE)
    error_message = Column(Text, nullable=True)
    
    # NEW COLUMNS FOR AUDIT LOGGING
    request_payload = Column(Text, nullable=True)
    response_payload = Column(Text, nullable=True)
    response_headers = Column(JSON, nullable=True)
    
    run = relationship("Run", back_populates="attempts")