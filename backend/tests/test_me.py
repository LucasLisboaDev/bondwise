import time
import uuid
from collections.abc import Callable

import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.models import User


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_me_requires_a_token(client: TestClient) -> None:
    response = client.get("/me")

    assert response.status_code == 401
    assert response.headers["www-authenticate"] == "Bearer"


def test_me_creates_the_user_on_first_call(
    client: TestClient, db_session: Session, make_token: Callable[..., str]
) -> None:
    user_id = str(uuid.uuid4())
    token = make_token(user_id, user_metadata={"full_name": "  Lucas Lisboa  "})

    response = client.get("/me", headers=_auth(token))

    assert response.status_code == 200
    body = response.json()
    assert body["id"] == user_id
    assert body["display_name"] == "Lucas Lisboa"
    assert body["locale"] == "en"
    assert db_session.get(User, uuid.UUID(user_id)) is not None


def test_me_is_idempotent_for_the_same_user(
    client: TestClient, db_session: Session, make_token: Callable[..., str]
) -> None:
    token = make_token(str(uuid.uuid4()))

    first = client.get("/me", headers=_auth(token))
    second = client.get("/me", headers=_auth(token))

    assert first.status_code == second.status_code == 200
    assert first.json() == second.json()
    assert db_session.scalar(select(func.count()).select_from(User)) == 1


def test_me_leaves_display_name_empty_without_metadata(
    client: TestClient, make_token: Callable[..., str]
) -> None:
    response = client.get("/me", headers=_auth(make_token()))

    assert response.status_code == 200
    assert response.json()["display_name"] is None


@pytest.mark.parametrize(
    "overrides",
    [
        pytest.param({"exp": int(time.time()) - 60}, id="expired"),
        pytest.param({"aud": "anon"}, id="wrong-audience"),
        pytest.param({"iss": "https://someone-else.supabase.co/auth/v1"}, id="wrong-issuer"),
        pytest.param({"sub": "not-a-uuid"}, id="sub-not-uuid"),
    ],
)
def test_me_rejects_invalid_claims(
    client: TestClient, make_token: Callable[..., str], overrides: dict
) -> None:
    response = client.get("/me", headers=_auth(make_token(**overrides)))

    assert response.status_code == 401


def test_me_rejects_a_token_signed_by_another_key(
    client: TestClient, make_token: Callable[..., str]
) -> None:
    attacker_key = ec.generate_private_key(ec.SECP256R1())

    response = client.get("/me", headers=_auth(make_token(key=attacker_key)))

    assert response.status_code == 401


def test_me_rejects_an_unknown_key_id(client: TestClient, make_token: Callable[..., str]) -> None:
    response = client.get("/me", headers=_auth(make_token(kid="unknown")))

    assert response.status_code == 401


def test_me_rejects_shared_secret_tokens(
    client: TestClient, make_token: Callable[..., str]
) -> None:
    token = make_token(key="a-shared-secret-that-is-at-least-32-bytes", algorithm="HS256")

    response = client.get("/me", headers=_auth(token))

    assert response.status_code == 401


def test_me_rejects_garbage(client: TestClient) -> None:
    response = client.get("/me", headers=_auth("not.a.jwt"))

    assert response.status_code == 401
