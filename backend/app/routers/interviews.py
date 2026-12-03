import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import get_current_user
from app.db.models import Interview, User
from app.db.session import get_db
from app.services.elevenlabs import ElevenLabsError, request_conversation_token

router = APIRouter(prefix="/interviews", tags=["interviews"])


class StartInterviewResponse(BaseModel):
    interview_id: uuid.UUID
    conversation_token: str
    dynamic_variables: dict[str, str]


def _first_name(user: User) -> str:
    if user.display_name:
        first = user.display_name.strip().split(" ")[0]
        if first:
            return first
    return "there"


@router.post("/start", response_model=StartInterviewResponse)
def start_interview(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StartInterviewResponse:
    settings = get_settings()
    api_key = settings.elevenlabs_api_key.get_secret_value() if settings.elevenlabs_api_key else ""
    agent_id = settings.elevenlabs_agent_id or ""
    if not api_key or not agent_id:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Voice is not set up on this server yet.",
        )

    try:
        ticket = request_conversation_token(agent_id, api_key)
    except ElevenLabsError as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="We could not start the conversation. Please try again in a moment.",
        ) from error

    interview = Interview(
        id=uuid.uuid4(),
        user_id=user.id,
        elevenlabs_conversation_id=ticket.conversation_id,
        status="in_progress",
    )
    db.add(interview)
    db.commit()

    return StartInterviewResponse(
        interview_id=interview.id,
        conversation_token=ticket.token,
        dynamic_variables={"first_name": _first_name(user)},
    )
