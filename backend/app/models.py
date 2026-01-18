from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    tiktok_username = Column(String, nullable=True)
    tiktok_session_id = Column(String, nullable=True) # For authenticated scanning
    days_until_inactive = Column(Integer, default=90)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Notification preferences
    notify_email = Column(Boolean, default=True)
    notify_slack = Column(Boolean, default=False)
    slack_webhook_url = Column(String, nullable=True)
    notify_discord = Column(Boolean, default=False)
    discord_webhook_url = Column(String, nullable=True)

    followed_accounts = relationship("FollowedAccount", back_populates="owner")
    scan_jobs = relationship("ScanJob", back_populates="owner")

class FollowedAccount(Base):
    __tablename__ = "followed_accounts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    tiktok_username = Column(String, index=True)
    nickname = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True)
    
    last_posted_at = Column(DateTime(timezone=True), nullable=True)
    last_scanned_at = Column(DateTime(timezone=True), nullable=True)
    
    # Status: 'active', 'inactive', 'unknown'
    status = Column(String, default="unknown") 
    
    owner = relationship("User", back_populates="followed_accounts")

class ScanJob(Base):
    __tablename__ = "scan_jobs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    
    # Type: 'full', 'incremental'
    job_type = Column(String, default="full")
    
    # Status: 'pending', 'processing', 'completed', 'failed'
    status = Column(String, default="pending")
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    result_summary = Column(Text, nullable=True)
    
    owner = relationship("User", back_populates="scan_jobs")
