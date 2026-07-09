"""
Pydantic schemas for request/response validation.
"""
from datetime import date, time, datetime
from typing import Optional, List, Any, Dict
from enum import Enum
from pydantic import BaseModel, Field, field_validator


class InteractionType(str, Enum):
    meeting = "Meeting"
    call = "Call"
    email = "Email"
    conference = "Conference"
    follow_up = "Follow Up"


class Sentiment(str, Enum):
    positive = "Positive"
    neutral = "Neutral"
    negative = "Negative"


class InteractionBase(BaseModel):
    hcp_name: str = Field(..., min_length=1, max_length=255)
    interaction_type: InteractionType
    interaction_date: date
    interaction_time: time
    attendees: Optional[str] = None
    topics: Optional[str] = None
    materials_shared: Optional[str] = None
    samples_distributed: Optional[str] = None
    sentiment: Optional[Sentiment] = None
    outcomes: Optional[str] = None
    followups: Optional[str] = None
    summary: Optional[str] = None
    source: Optional[str] = "form"

    @field_validator("hcp_name")
    @classmethod
    def hcp_name_not_blank(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("hcp_name must not be empty")
        return v.strip()


class InteractionCreate(InteractionBase):
    pass


class InteractionUpdate(BaseModel):
    hcp_name: Optional[str] = None
    interaction_type: Optional[InteractionType] = None
    interaction_date: Optional[date] = None
    interaction_time: Optional[time] = None
    attendees: Optional[str] = None
    topics: Optional[str] = None
    materials_shared: Optional[str] = None
    samples_distributed: Optional[str] = None
    sentiment: Optional[Sentiment] = None
    outcomes: Optional[str] = None
    followups: Optional[str] = None
    summary: Optional[str] = None


class InteractionOut(InteractionBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ChatRequest(BaseModel):
    session_id: str = Field(..., min_length=1)
    message: str = Field(..., min_length=1)


class ChatResponse(BaseModel):
    reply: str
    extracted: Optional[Dict[str, Any]] = None
    tool_used: Optional[str] = None
    form_autofill: Optional[Dict[str, Any]] = None


class VoiceSummaryResponse(BaseModel):
    transcript: str
    summary: str
    extracted: Dict[str, Any]
