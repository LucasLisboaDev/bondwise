import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import (
    JSON,
    CheckConstraint,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    Uuid,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base

DOMAINS = ("partner", "friend", "family", "work")
SAFETY_SOURCES = ("interview", "checkin", "chat")
SEVERITIES = ("low", "medium", "high")
STYLES = ("secure", "anxious", "avoidant", "disorganized")
CONFIDENCES = ("high", "medium", "low")

# JSONB on Postgres, plain JSON elsewhere so the test suite can run on SQLite.
JsonDoc = JSON().with_variant(JSONB(), "postgresql")


def _in_list(column: str, values: tuple[str, ...]) -> str:
    quoted = ", ".join(f"'{value}'" for value in values)
    return f"{column} IN ({quoted})"


def _uuid_pk() -> Mapped[uuid.UUID]:
    return mapped_column(
        Uuid, primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()")
    )


def _user_fk() -> Mapped[uuid.UUID]:
    return mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), index=True)


def _created_at() -> Mapped[datetime]:
    return mapped_column(DateTime(timezone=True), server_default=func.now())


class User(Base):
    """One row per Supabase Auth user. The id is the Supabase user id."""

    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True)
    display_name: Mapped[str | None] = mapped_column(String(120))
    locale: Mapped[str] = mapped_column(String(16), server_default="en")
    created_at: Mapped[datetime] = _created_at()


class Assessment(Base):
    __tablename__ = "assessments"
    __table_args__ = (CheckConstraint(_in_list("domain", DOMAINS), name="domain"),)

    id: Mapped[uuid.UUID] = _uuid_pk()
    user_id: Mapped[uuid.UUID] = _user_fk()
    instrument: Mapped[str] = mapped_column(String(32))
    domain: Mapped[str] = mapped_column(String(16))
    answers: Mapped[dict[str, Any]] = mapped_column(JsonDoc)
    anxiety_score: Mapped[float] = mapped_column(Float)
    avoidance_score: Mapped[float] = mapped_column(Float)
    created_at: Mapped[datetime] = _created_at()


class Interview(Base):
    __tablename__ = "interviews"

    id: Mapped[uuid.UUID] = _uuid_pk()
    user_id: Mapped[uuid.UUID] = _user_fk()
    elevenlabs_conversation_id: Mapped[str | None] = mapped_column(String(128), unique=True)
    status: Mapped[str] = mapped_column(String(32), server_default="pending")
    # Fernet token of the transcript JSON. Never store plaintext here.
    transcript_encrypted: Mapped[str | None] = mapped_column(Text)
    duration_sec: Mapped[int | None] = mapped_column(Integer)
    created_at: Mapped[datetime] = _created_at()


class Profile(Base):
    """One attachment profile per finished interview. Versions grow when the user talks again."""

    __tablename__ = "profiles"
    __table_args__ = (
        UniqueConstraint("user_id", "version", name="uq_profiles_user_version"),
        CheckConstraint(
            "attachment_style IS NULL OR " + _in_list("attachment_style", STYLES),
            name="attachment_style",
        ),
        CheckConstraint(
            "confidence IS NULL OR " + _in_list("confidence", CONFIDENCES), name="confidence"
        ),
    )

    id: Mapped[uuid.UUID] = _uuid_pk()
    user_id: Mapped[uuid.UUID] = _user_fk()
    interview_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("interviews.id", ondelete="SET NULL"), unique=True
    )
    version: Mapped[int] = mapped_column(Integer)
    attachment_style: Mapped[str | None] = mapped_column(String(16))
    secondary_style: Mapped[str | None] = mapped_column(String(16))
    anxiety_score: Mapped[float | None] = mapped_column(Float)
    avoidance_score: Mapped[float | None] = mapped_column(Float)
    confidence: Mapped[str | None] = mapped_column(String(8))
    # Letters per question, e.g. {"1": ["B"], "2": ["A", "C"]}
    answers: Mapped[dict[str, Any]] = mapped_column(JsonDoc, default=dict)
    # Everything the dashboard renders: tagline, reasons, traits, practice.
    content: Mapped[dict[str, Any]] = mapped_column(JsonDoc, default=dict)
    summary: Mapped[str | None] = mapped_column(Text)
    domains: Mapped[dict[str, Any]] = mapped_column(JsonDoc, default=dict)
    strengths: Mapped[list[Any]] = mapped_column(JsonDoc, default=list)
    growth_edges: Mapped[list[Any]] = mapped_column(JsonDoc, default=list)
    evidence: Mapped[list[Any]] = mapped_column(JsonDoc, default=list)
    model_name: Mapped[str | None] = mapped_column(String(128))
    prompt_version: Mapped[str | None] = mapped_column(String(64))
    created_at: Mapped[datetime] = _created_at()


class SafetyEvent(Base):
    """Category and severity only. Raw user text must never be stored here."""

    __tablename__ = "safety_events"
    __table_args__ = (
        CheckConstraint(_in_list("source", SAFETY_SOURCES), name="source"),
        CheckConstraint(_in_list("severity", SEVERITIES), name="severity"),
    )

    id: Mapped[uuid.UUID] = _uuid_pk()
    user_id: Mapped[uuid.UUID] = _user_fk()
    source: Mapped[str] = mapped_column(String(16))
    category: Mapped[str] = mapped_column(String(32))
    severity: Mapped[str] = mapped_column(String(8))
    action_taken: Mapped[str] = mapped_column(String(64))
    created_at: Mapped[datetime] = _created_at()


class Share(Base):
    __tablename__ = "shares"

    id: Mapped[uuid.UUID] = _uuid_pk()
    user_id: Mapped[uuid.UUID] = _user_fk()
    slug: Mapped[str] = mapped_column(String(64), unique=True)
    profile_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("profiles.id", ondelete="CASCADE")
    )
    visibility_scope: Mapped[dict[str, Any]] = mapped_column(JsonDoc, default=dict)
    created_at: Mapped[datetime] = _created_at()
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class ContactMessage(Base):
    """Messages sent from the public Contact page. Read them in the Supabase table editor."""

    __tablename__ = "contact_messages"

    id: Mapped[uuid.UUID] = _uuid_pk()
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(254))
    topic: Mapped[str] = mapped_column(String(32))
    message: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = _created_at()
