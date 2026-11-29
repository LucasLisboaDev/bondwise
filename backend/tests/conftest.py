import os

os.environ.update(
    {
        "DATABASE_URL": "postgresql://test:test@localhost:5432/test",
        "DIRECT_URL": "postgresql://test:test@localhost:5432/test",
        "SUPABASE_URL": "https://test-project.supabase.co",
        "FRONTEND_ORIGIN": "http://localhost:5173",
    }
)

import json  # noqa: E402
import time  # noqa: E402
import uuid  # noqa: E402
from collections.abc import Callable, Iterator  # noqa: E402
from typing import Any  # noqa: E402

import jwt  # noqa: E402
import pytest  # noqa: E402
from cryptography.hazmat.primitives.asymmetric import ec  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import Session, sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

from app.core import security  # noqa: E402
from app.db.models import User  # noqa: E402
from app.db.session import get_db  # noqa: E402
from app.main import app  # noqa: E402

ISSUER = "https://test-project.supabase.co/auth/v1"
KID = "test-key-1"


class FakeJWKSClient:
    """Stands in for Supabase's JWKS endpoint with one known public key."""

    def __init__(self, public_key: ec.EllipticCurvePublicKey) -> None:
        jwk = json.loads(jwt.algorithms.ECAlgorithm.to_jwk(public_key))
        jwk.update({"kid": KID, "alg": "ES256", "use": "sig"})
        self._key = jwt.PyJWK.from_dict(jwk)

    def get_signing_key_from_jwt(self, token: str) -> jwt.PyJWK:
        if jwt.get_unverified_header(token).get("kid") != KID:
            raise jwt.PyJWKClientError("Unable to find a signing key that matches")
        return self._key


@pytest.fixture(scope="session")
def signing_key() -> ec.EllipticCurvePrivateKey:
    return ec.generate_private_key(ec.SECP256R1())


@pytest.fixture(autouse=True)
def fake_jwks(monkeypatch: pytest.MonkeyPatch, signing_key: ec.EllipticCurvePrivateKey) -> None:
    client = FakeJWKSClient(signing_key.public_key())
    monkeypatch.setattr(security, "get_jwks_client", lambda: client)


@pytest.fixture
def db_session() -> Iterator[Session]:
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    User.__table__.create(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    with factory() as session:
        yield session
    engine.dispose()


@pytest.fixture
def client(db_session: Session) -> Iterator[TestClient]:
    def _get_db() -> Iterator[Session]:
        yield db_session

    app.dependency_overrides[get_db] = _get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def make_token(signing_key: ec.EllipticCurvePrivateKey) -> Callable[..., str]:
    def _make(
        sub: str | None = None,
        *,
        key: Any = None,
        algorithm: str = "ES256",
        kid: str = KID,
        **overrides: Any,
    ) -> str:
        now = int(time.time())
        payload: dict[str, Any] = {
            "sub": sub or str(uuid.uuid4()),
            "aud": "authenticated",
            "iss": ISSUER,
            "iat": now,
            "exp": now + 3600,
            "email": "lucas@example.com",
            "role": "authenticated",
            "user_metadata": {},
        }
        payload.update(overrides)
        return jwt.encode(payload, key or signing_key, algorithm=algorithm, headers={"kid": kid})

    return _make
