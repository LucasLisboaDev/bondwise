import uuid
from collections.abc import Callable

from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.models import Interview, User
from app.routers import interviews as interviews_router
from app.services.elevenlabs import ConversationTicket, ElevenLabsError


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _configured_settings() -> object:
    class Key:
        def get_secret_value(self) -> str:
            return "secret"

    class Settings:
        elevenlabs_api_key = Key()
        elevenlabs_agent_id = "agent_test"

    return Settings()


def _ready_db(db_session: Session, make_token: Callable[..., str]) -> str:
    Interview.__table__.create(db_session.get_bind(), checkfirst=True)
    user_id = str(uuid.uuid4())
    token = make_token(user_id, user_metadata={"full_name": "Lucas Lisboa"})
    return token


def test_start_requires_a_login(client: TestClient) -> None:
    response = client.post("/interviews/start")

    assert response.status_code == 401


def test_start_creates_an_interview_and_returns_a_token(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    monkeypatch,
) -> None:
    token = _ready_db(db_session, make_token)
    monkeypatch.setattr(
        interviews_router,
        "request_conversation_token",
        lambda _agent_id, _api_key: ConversationTicket(
            token="webrtc-token", conversation_id="conv_123"
        ),
    )
    monkeypatch.setattr(interviews_router, "get_settings", _configured_settings)

    response = client.post("/interviews/start", headers=_auth(token))

    assert response.status_code == 200
    body = response.json()
    assert body["conversation_token"] == "webrtc-token"
    assert body["dynamic_variables"] == {"first_name": "Lucas"}
    interview = db_session.scalar(select(Interview))
    assert interview is not None
    assert interview.elevenlabs_conversation_id == "conv_123"
    assert interview.status == "in_progress"
    assert str(interview.user_id) == client.get("/me", headers=_auth(token)).json()["id"]


def test_start_does_not_store_a_row_when_elevenlabs_fails(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    monkeypatch,
) -> None:
    token = _ready_db(db_session, make_token)

    def _fail(_agent_id: str, _api_key: str) -> ConversationTicket:
        raise ElevenLabsError

    monkeypatch.setattr(interviews_router, "request_conversation_token", _fail)
    monkeypatch.setattr(interviews_router, "get_settings", _configured_settings)

    response = client.post("/interviews/start", headers=_auth(token))

    assert response.status_code == 502
    assert db_session.scalar(select(func.count()).select_from(Interview)) == 0


def test_start_reports_when_voice_is_not_configured(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    monkeypatch,
) -> None:
    token = _ready_db(db_session, make_token)
    monkeypatch.setattr(
        interviews_router,
        "get_settings",
        lambda: type("Settings", (), {"elevenlabs_api_key": None, "elevenlabs_agent_id": None})(),
    )

    response = client.post("/interviews/start", headers=_auth(token))

    assert response.status_code == 503
    assert db_session.scalar(select(func.count()).select_from(User)) == 1
