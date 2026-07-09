"""
SQLAlchemy ORM models for the HCP CRM module.
"""
import uuid
from datetime import datetime, date, time

from sqlalchemy import Column, String, Text, Date, Time, DateTime, JSON
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.types import TypeDecorator, CHAR

from app.database import Base


class GUID(TypeDecorator):
    """Platform-independent UUID type: uses PG UUID on Postgres, CHAR(36) elsewhere (MySQL/SQLite)."""
    impl = CHAR
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(PG_UUID(as_uuid=False))
        return dialect.type_descriptor(CHAR(36))

    def process_bind_param(self, value, dialect):
        if value is None:
            return value
        return str(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return value
        return str(value)


class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(GUID(), primary_key=True, default=lambda: str(uuid.uuid4()))

    hcp_name = Column(String(255), nullable=False, index=True)
    interaction_type = Column(String(50), nullable=False)  # Meeting/Call/Email/Conference/Follow Up

    interaction_date = Column(Date, nullable=False, default=date.today)
    interaction_time = Column(Time, nullable=False, default=lambda: datetime.now().time())

    attendees = Column(Text, nullable=True)
    topics = Column(Text, nullable=True)
    materials_shared = Column(Text, nullable=True)
    samples_distributed = Column(Text, nullable=True)

    sentiment = Column(String(20), nullable=True)  # Positive/Neutral/Negative

    outcomes = Column(Text, nullable=True)
    followups = Column(Text, nullable=True)
    summary = Column(Text, nullable=True)

    voice_note_path = Column(String(500), nullable=True)
    source = Column(String(20), default="form")  # form | ai_chat | voice

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class ChatMessage(Base):
    """Persists AI chat assistant conversation turns (optional history)."""
    __tablename__ = "chat_messages"

    id = Column(GUID(), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String(100), index=True, nullable=False)
    role = Column(String(20), nullable=False)  # user | assistant
    content = Column(Text, nullable=False)
    extracted_data = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
