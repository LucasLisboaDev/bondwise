import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import get_current_user
from app.db.models import Interview, Profile, User
from app.db.session import get_db
from app.services.elevenlabs import ElevenLabsError, request_conversation_token

router = APIRouter(prefix="/interviews", tags=["interviews"])


class StartInterviewResponse(BaseModel):
    interview_id: uuid.UUID
    conversation_token: str
    dynamic_variables: dict[str, str]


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
        # The agent never uses the person's name, so nothing personal is sent to ElevenLabs.
        dynamic_variables={},
    )


class LinkConversationRequest(BaseModel):
    conversation_id: str = Field(min_length=4, max_length=128)


class InterviewStatusResponse(BaseModel):
    interview_id: uuid.UUID
    status: str
    profile_id: uuid.UUID | None


def _owned(db: Session, interview_id: uuid.UUID, user: User) -> Interview:
    interview = db.get(Interview, interview_id)
    if interview is None or interview.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Interview not found")
    return interview


@router.post("/{interview_id}/conversation", status_code=status.HTTP_204_NO_CONTENT)
def link_conversation(
    interview_id: uuid.UUID,
    body: LinkConversationRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    """Record the ElevenLabs conversation id the browser got, so the webhook can find us."""
    interview = _owned(db, interview_id, user)
    if interview.elevenlabs_conversation_id == body.conversation_id:
        return
    if interview.status != "in_progress":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Interview is finished")
    interview.elevenlabs_conversation_id = body.conversation_id
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Conversation already linked"
        ) from error


@router.get("/{interview_id}", response_model=InterviewStatusResponse)
def interview_status(
    interview_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> InterviewStatusResponse:
    """Polled by the waiting screen after the call until the profile is ready."""
    interview = _owned(db, interview_id, user)
    profile_id = db.scalar(select(Profile.id).where(Profile.interview_id == interview.id))
    return InterviewStatusResponse(
        interview_id=interview.id, status=interview.status, profile_id=profile_id
    )
