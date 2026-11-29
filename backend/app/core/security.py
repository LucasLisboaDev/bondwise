import logging
import uuid
from dataclasses import dataclass
from functools import lru_cache
from typing import Any

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.models import User
from app.db.session import get_db

logger = logging.getLogger(__name__)

# Supabase signing keys are asymmetric. HS256 is refused so a shared secret cannot mint tokens.
ALLOWED_ALGORITHMS = ["ES256", "RS256", "EdDSA"]
AUDIENCE = "authenticated"
JWKS_CACHE_SECONDS = 600

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class TokenClaims:
    user_id: uuid.UUID
    email: str | None
    user_metadata: dict[str, Any]


@lru_cache
def get_jwks_client() -> jwt.PyJWKClient:
    return jwt.PyJWKClient(get_settings().jwks_url, cache_jwk_set=True, lifespan=JWKS_CACHE_SECONDS)


def _unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def verify_token(token: str) -> TokenClaims:
    try:
        signing_key = get_jwks_client().get_signing_key_from_jwt(token)
        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=ALLOWED_ALGORITHMS,
            audience=AUDIENCE,
            issuer=get_settings().jwt_issuer,
            options={"require": ["exp", "sub", "aud", "iss"]},
        )
    except jwt.PyJWKClientError as error:
        logger.warning("JWKS lookup failed: %s", error)
        raise _unauthorized("Invalid token") from error
    except jwt.InvalidTokenError as error:
        raise _unauthorized("Invalid token") from error

    try:
        user_id = uuid.UUID(payload["sub"])
    except ValueError as error:
        raise _unauthorized("Invalid token") from error

    return TokenClaims(
        user_id=user_id,
        email=payload.get("email"),
        user_metadata=payload.get("user_metadata") or {},
    )


def _display_name(claims: TokenClaims) -> str | None:
    for key in ("full_name", "name"):
        value = claims.user_metadata.get(key)
        if isinstance(value, str) and value.strip():
            return value.strip()[:120]
    return None


def upsert_user(db: Session, claims: TokenClaims) -> User:
    user = db.get(User, claims.user_id)
    if user is not None:
        return user

    db.add(User(id=claims.user_id, display_name=_display_name(claims), locale="en"))
    try:
        db.commit()
    except IntegrityError:
        # Two first requests raced; the other one created the row.
        db.rollback()
    user = db.get(User, claims.user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR)
    return user


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise _unauthorized("Not authenticated")
    claims = verify_token(credentials.credentials)
    return upsert_user(db, claims)
