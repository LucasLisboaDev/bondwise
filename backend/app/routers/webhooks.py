import json
import logging
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.models import Interview
from app.db.session import get_db
from app.services.elevenlabs_webhook import (
    SIGNATURE_HEADER,
    InvalidSignature,
    parse_post_call,
    verify_signature,
)
from app.services.profiles import handle_post_call

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/webhooks", tags=["webhooks"])


def _find_interview(
    db: Session, conversation_id: str | None, user_id: str | None
) -> Interview | None:
    if conversation_id:
        interview = db.scalar(
            select(Interview).where(Interview.elevenlabs_conversation_id == conversation_id)
        )
        if interview is not None:
            return interview

    # Fallback: the browser passes the Supabase user id when it starts the session, so the
    # newest open interview for that user is the one that just ended.
    if user_id:
        try:
            owner = uuid.UUID(user_id)
        except ValueError:
            return None
        return db.scalar(
            select(Interview)
            .where(Interview.user_id == owner, Interview.status == "in_progress")
            .order_by(Interview.created_at.desc())
            .limit(1)
        )
    return None


@router.post("/elevenlabs")
async def elevenlabs_post_call(request: Request, db: Session = Depends(get_db)) -> dict[str, str]:
    secret = get_settings().elevenlabs_webhook_secret
    if secret is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Webhook secret is not configured.",
        )

    body = await request.body()
    try:
        verify_signature(request.headers.get(SIGNATURE_HEADER), body, secret.get_secret_value())
    except InvalidSignature as error:
        logger.warning("Rejected ElevenLabs webhook: %s", error)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Bad signature"
        ) from error

    try:
        payload = json.loads(body)
    except json.JSONDecodeError as error:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Bad JSON") from error

    # Audio and failure events are acknowledged and ignored.
    if payload.get("type") != "post_call_transcription":
        return {"status": "ignored"}

    call = parse_post_call(payload)
    interview = _find_interview(db, call.conversation_id, call.user_id)
    if interview is None:
        # Answer 200 so ElevenLabs does not retry forever for a call we never started.
        logger.warning("No interview for conversation %s", call.conversation_id)
        return {"status": "unknown_conversation"}

    profile = handle_post_call(db, interview, call)
    return {"status": interview.status, "profile_id": str(profile.id) if profile else ""}
