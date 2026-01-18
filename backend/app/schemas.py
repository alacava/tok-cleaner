from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    notify_email: Optional[bool] = None
    notify_slack: Optional[bool] = None
    slack_webhook_url: Optional[str] = None
    notify_mid_scan: Optional[bool] = None # Placeholder if needed
    notify_discord: Optional[bool] = None
    discord_webhook_url: Optional[str] = None
    tiktok_session_id: Optional[str] = None
    days_until_inactive: Optional[int] = None

class User(UserBase):
    id: int
    is_active: bool
    tiktok_username: Optional[str] = None
    tiktok_session_id: Optional[str] = None
    days_until_inactive: int = 90
    
    notify_email: bool
    notify_slack: bool
    slack_webhook_url: Optional[str]
    notify_discord: bool
    discord_webhook_url: Optional[str]
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class FollowedAccountBase(BaseModel):
    tiktok_username: str
    nickname: Optional[str] = None
    status: str

class FollowedAccount(FollowedAccountBase):
    id: int
    last_posted_at: Optional[datetime] = None
    last_scanned_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class ScanJobCreate(BaseModel):
    job_type: str = "full"

class ScanJob(BaseModel):
    id: int
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    result_summary: Optional[str] = None

    class Config:
        from_attributes = True
