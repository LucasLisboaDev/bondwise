"""Create a profile from a finished voice call."""

import json
import logging
from dataclasses import replace
from typing import Any

from cryptography.fernet import Fernet, InvalidToken
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.models import Interview, Profile, SafetyEvent
from app.services.elevenlabs_webhook import PostCall
from app.services.profile_content import CONTENT_VERSION, build_profile_content
from app.services.scoring.interview import (
    STYLES,
    InterviewScore,
    letters_from_fields,
    load_options,
    score_answers,
)

logger = logging.getLogger(__name__)

MIN_ANSWERS = 3
FINAL_STATUSES = ("completed", "safety", "incomplete")


def _truthy(value: object) -> bool:
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in {"true", "yes", "1"}


def _agent_style(fields: dict[str, Any]) -> str | None:
    for key in ("attachment_style", "primary_style"):
        value = str(fields.get(key) or "").strip().lower()
        if value in STYLES:
            return value
    return None


def encrypt_transcript(transcript: list[dict[str, Any]]) -> str | None:
    """Encrypt the transcript with the app key. Without a key, the transcript is not kept."""
    key = get_settings().encryption_key
    if key is None or not transcript:
        return None
    minimal = [
        {"role": turn.get("role"), "message": turn.get("message")}
        for turn in transcript
        if turn.get("message")
    ]
    try:
        return (
            Fernet(key.get_secret_value().encode()).encrypt(json.dumps(minimal).encode()).decode()
        )
    except (ValueError, InvalidToken):
        logger.warning("ENCRYPTION_KEY is not a valid Fernet key; transcript not stored")
        return None


def score_post_call(fields: dict[str, Any]) -> InterviewScore | None:
    score = score_answers(letters_from_fields(fields))
    if score.answered >= MIN_ANSWERS:
        return score

    # The letters are missing (older data collection setup). Fall back to the agent's own
    # verdict, marked as low confidence, so the user still gets a profile.
    agent_style = _agent_style(fields)
    if agent_style is None:
        return None
    points = load_options()["scoring"][agent_style]
    return replace(
        score,
        primary_style=agent_style,
        secondary_style=None,
        confidence="low",
        anxiety=float(points["anxiety"]) * 5,
        avoidance=float(points["avoidance"]) * 5,
    )


def handle_post_call(db: Session, interview: Interview, call: PostCall) -> Profile | None:
    """Store the call result. Safe to run twice: a finished interview is left alone."""
    if interview.status in FINAL_STATUSES:
        return db.scalar(select(Profile).where(Profile.interview_id == interview.id))

    if call.conversation_id and not interview.elevenlabs_conversation_id:
        interview.elevenlabs_conversation_id = call.conversation_id
    interview.duration_sec = call.duration_sec
    interview.transcript_encrypted = encrypt_transcript(call.transcript)

    if _truthy(call.fields.get("safety_flag")):
        interview.status = "safety"
        db.add(
            SafetyEvent(
                user_id=interview.user_id,
                source="interview",
                category="disclosure",
                severity="high",
                action_taken="profile_withheld",
            )
        )
        db.commit()
        return None

    score = score_post_call(call.fields)
    if score is None:
        interview.status = "incomplete"
        db.commit()
        return None

    version = (
        db.scalar(select(func.max(Profile.version)).where(Profile.user_id == interview.user_id))
        or 0
    ) + 1
    content = build_profile_content(score, call.fields)
    profile = Profile(
        user_id=interview.user_id,
        interview_id=interview.id,
        version=version,
        attachment_style=score.primary_style,
        secondary_style=score.secondary_style,
        anxiety_score=score.anxiety,
        avoidance_score=score.avoidance,
        confidence=score.confidence,
        answers=score.letters_by_question(),
        content=content,
        summary=content["summary"],
        strengths=content["strengths"],
        growth_edges=content["growth_edges"],
        evidence=[reason["quote"] for reason in content["reasons"] if reason["quote"]],
        model_name="elevenlabs_data_collection",
        prompt_version=f"options_{load_options()['version']}+{CONTENT_VERSION}",
    )
    db.add(profile)
    interview.status = "completed"
    db.commit()
    return profile
