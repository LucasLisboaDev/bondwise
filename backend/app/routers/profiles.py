import html
import secrets
import uuid
from datetime import UTC, datetime
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import get_current_user
from app.db.models import Profile, Share, User
from app.db.session import get_db

router = APIRouter(tags=["profiles"])


class ProfileResponse(BaseModel):
    id: uuid.UUID
    version: int
    attachment_style: str
    secondary_style: str | None
    anxiety_score: float
    avoidance_score: float
    confidence: str
    content: dict[str, Any]
    created_at: datetime


class ShareResponse(BaseModel):
    slug: str
    created_at: datetime


class PublicProfileResponse(BaseModel):
    """Only what the user chose to share. Never their answers, reasons or quotes."""

    first_name: str | None
    attachment_style: str
    anxiety_score: float
    avoidance_score: float
    title: str
    tagline: str
    summary: str
    traits: list[dict[str, str]]
    strengths: list[str]


def _latest(db: Session, user_id: uuid.UUID) -> Profile | None:
    return db.scalar(
        select(Profile)
        .where(Profile.user_id == user_id, Profile.attachment_style.is_not(None))
        .order_by(Profile.version.desc())
        .limit(1)
    )


def _to_response(profile: Profile) -> ProfileResponse:
    return ProfileResponse(
        id=profile.id,
        version=profile.version,
        attachment_style=profile.attachment_style or "secure",
        secondary_style=profile.secondary_style,
        anxiety_score=profile.anxiety_score or 0.0,
        avoidance_score=profile.avoidance_score or 0.0,
        confidence=profile.confidence or "low",
        content=profile.content or {},
        created_at=profile.created_at,
    )


@router.get("/profiles/latest", response_model=ProfileResponse)
def latest_profile(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> ProfileResponse:
    profile = _latest(db, user.id)
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No profile yet")
    return _to_response(profile)


def _active_share(db: Session, profile: Profile) -> Share | None:
    return db.scalar(
        select(Share)
        .where(Share.profile_id == profile.id, Share.revoked_at.is_(None))
        .order_by(Share.created_at.desc())
        .limit(1)
    )


@router.post("/profiles/latest/share", response_model=ShareResponse)
def share_latest_profile(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> ShareResponse:
    profile = _latest(db, user.id)
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No profile yet")

    share = _active_share(db, profile)
    if share is None:
        share = Share(
            user_id=user.id,
            profile_id=profile.id,
            # Beginner flag: token_urlsafe gives an unguessable random slug, so nobody can
            # find a profile by trying numbers.
            slug=secrets.token_urlsafe(9),
            visibility_scope={"sections": ["style", "summary", "traits", "strengths", "map"]},
        )
        db.add(share)
        db.commit()
        db.refresh(share)
    return ShareResponse(slug=share.slug, created_at=share.created_at)


@router.delete("/profiles/latest/share", status_code=status.HTTP_204_NO_CONTENT)
def stop_sharing(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> None:
    now = datetime.now(UTC)
    for share in db.scalars(
        select(Share).where(Share.user_id == user.id, Share.revoked_at.is_(None))
    ):
        share.revoked_at = now
    db.commit()


def _public(db: Session, slug: str) -> tuple[Profile, User | None]:
    share = db.scalar(select(Share).where(Share.slug == slug, Share.revoked_at.is_(None)))
    profile = db.get(Profile, share.profile_id) if share and share.profile_id else None
    if share is None or profile is None or profile.attachment_style is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="This link is not active")
    return profile, db.get(User, share.user_id)


def _first_name(user: User | None) -> str | None:
    if user and user.display_name:
        return user.display_name.strip().split(" ")[0][:40] or None
    return None


@router.get("/public/profiles/{slug}", response_model=PublicProfileResponse)
def public_profile(slug: str, db: Session = Depends(get_db)) -> PublicProfileResponse:
    profile, owner = _public(db, slug)
    content = profile.content or {}
    return PublicProfileResponse(
        first_name=_first_name(owner),
        attachment_style=profile.attachment_style or "secure",
        anxiety_score=profile.anxiety_score or 0.0,
        avoidance_score=profile.avoidance_score or 0.0,
        title=content.get("title", ""),
        tagline=content.get("tagline", ""),
        summary=content.get("summary", ""),
        traits=content.get("traits", []),
        strengths=content.get("strengths", []),
    )


@router.get("/s/{slug}", response_class=HTMLResponse, include_in_schema=False)
def share_preview(slug: str, db: Session = Depends(get_db)) -> HTMLResponse:
    """A tiny page with Open Graph tags, so WhatsApp, Facebook and others show a rich preview.

    Beginner flag: link previews are built by bots that do not run JavaScript, so a React page
    cannot set them. This server rendered page holds the tags and forwards humans to the app.
    """
    frontend = get_settings().cors_origins[0].rstrip("/")
    try:
        profile, owner = _public(db, slug)
    except HTTPException:
        return HTMLResponse(
            f'<!doctype html><meta http-equiv="refresh" content="0;url={frontend}/">',
            status_code=404,
        )
    content = profile.content or {}
    name = _first_name(owner)
    style = profile.attachment_style or "secure"
    label = content.get("title", style.title())
    title = f"{name}'s attachment style: {label}" if name else f"My attachment style: {label}"
    description = content.get("tagline", "Discover how you connect, in a 3 minute voice chat.")
    target = f"{frontend}/p/{slug}"
    image = f"{frontend}/og/{style}.png"
    e = html.escape
    page = f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<title>{e(title)} · Bondwise</title>
<meta name="description" content="{e(description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bondwise">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(description)}">
<meta property="og:url" content="{e(target)}">
<meta property="og:image" content="{e(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0;url={e(target)}">
</head><body><a href="{e(target)}">See the profile on Bondwise</a></body></html>"""
    return HTMLResponse(page)
