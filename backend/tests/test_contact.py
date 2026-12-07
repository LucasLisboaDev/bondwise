import pytest
from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.models import ContactMessage
from app.routers import contact

VALID = {
    "name": "Ana",
    "email": "ana@example.com",
    "topic": "feedback",
    "message": "I loved the profile page, thank you!",
}


@pytest.fixture
def table(db_session: Session) -> None:
    ContactMessage.__table__.create(db_session.get_bind(), checkfirst=True)
    contact._recent.clear()


def _count(db: Session) -> int:
    return db.scalar(select(func.count()).select_from(ContactMessage)) or 0


def test_a_valid_message_is_stored(client: TestClient, db_session: Session, table: None) -> None:
    response = client.post("/contact", json=VALID)

    assert response.status_code == 202
    assert _count(db_session) == 1
    stored = db_session.scalar(select(ContactMessage))
    assert stored is not None and stored.email == "ana@example.com"


@pytest.mark.parametrize(
    "change",
    [
        {"email": "not-an-email"},
        {"message": "short"},
        {"name": "   "},
        {"topic": "spam"},
    ],
)
def test_invalid_messages_are_rejected(
    client: TestClient, db_session: Session, table: None, change: dict[str, str]
) -> None:
    assert client.post("/contact", json={**VALID, **change}).status_code == 422
    assert _count(db_session) == 0


def test_the_honeypot_silently_drops_bots(
    client: TestClient, db_session: Session, table: None
) -> None:
    response = client.post("/contact", json={**VALID, "website": "http://spam.example"})

    assert response.status_code == 202
    assert _count(db_session) == 0


def test_rate_limit_after_five_messages(
    client: TestClient, db_session: Session, table: None
) -> None:
    for _ in range(5):
        assert client.post("/contact", json=VALID).status_code == 202

    assert client.post("/contact", json=VALID).status_code == 429
    assert _count(db_session) == 5
