import re
import time
from collections import defaultdict, deque
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from app.db.models import ContactMessage
from app.db.session import get_db

router = APIRouter(tags=["contact"])

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]{2,}$")
WINDOW_SECONDS = 60 * 60
MAX_PER_WINDOW = 5

# Beginner flag: a tiny in memory rate limiter. Each IP may send five messages an hour.
# It resets when the server restarts, which is fine for a contact form.
_recent: dict[str, deque[float]] = defaultdict(deque)


class ContactRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=5, max_length=254)
    topic: Literal["feedback", "partnership", "press", "hiring", "other"] = "feedback"
    message: str = Field(min_length=10, max_length=4000)
    # Honeypot: hidden in the form. People never fill it, spam bots usually do.
    website: str = ""

    @field_validator("name", "message")
    @classmethod
    def _strip(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field is required")
        return value

    @field_validator("email")
    @classmethod
    def _email(cls, value: str) -> str:
        value = value.strip()
        if not EMAIL_PATTERN.match(value):
            raise ValueError("Enter a valid email address")
        return value


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _allow(ip: str, now: float) -> bool:
    hits = _recent[ip]
    while hits and now - hits[0] > WINDOW_SECONDS:
        hits.popleft()
    if len(hits) >= MAX_PER_WINDOW:
        return False
    hits.append(now)
    return True


@router.post("/contact", status_code=status.HTTP_202_ACCEPTED)
def send_contact_message(
    body: ContactRequest, request: Request, db: Session = Depends(get_db)
) -> dict[str, str]:
    if body.website:
        # Pretend it worked so bots learn nothing.
        return {"status": "received"}
    if not _allow(_client_ip(request), time.time()):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="You have sent several messages already. Please try again in an hour.",
        )
    db.add(ContactMessage(name=body.name, email=body.email, topic=body.topic, message=body.message))
    db.commit()
    return {"status": "received"}
