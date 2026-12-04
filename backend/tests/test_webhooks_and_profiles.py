import json
import time
import uuid
from collections.abc import Callable

import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.models import Interview, Profile, SafetyEvent, Share, User
from app.routers import webhooks as webhooks_router
from app.services import elevenlabs_webhook
from app.services.elevenlabs_webhook import InvalidSignature, sign, verify_signature

SECRET = "whsec_test"


@pytest.fixture
def tables(db_session: Session) -> None:
    bind = db_session.get_bind()
    for model in (Interview, Profile, Share, SafetyEvent):
        model.__table__.create(bind, checkfirst=True)


@pytest.fixture
def webhook_secret(monkeypatch: pytest.MonkeyPatch) -> None:
    real = get_settings()

    class Settings:
        elevenlabs_webhook_secret = SecretStr(SECRET)
        encryption_key = None
        cors_origins = real.cors_origins

    monkeypatch.setattr(webhooks_router, "get_settings", lambda: Settings())


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _user_with_interview(
    client: TestClient, db: Session, make_token: Callable[..., str], conversation_id: str | None
) -> tuple[str, Interview]:
    user_id = str(uuid.uuid4())
    token = make_token(user_id, user_metadata={"full_name": "Lucas Lisboa"})
    assert client.get("/me", headers=_auth(token)).status_code == 200
    interview = Interview(
        id=uuid.uuid4(),
        user_id=uuid.UUID(user_id),
        elevenlabs_conversation_id=conversation_id,
        status="in_progress",
    )
    db.add(interview)
    db.commit()
    return token, interview


def _payload(conversation_id: str, fields: dict[str, object], user_id: str | None = None) -> dict:
    return {
        "type": "post_call_transcription",
        "event_timestamp": int(time.time()),
        "data": {
            "agent_id": "agent_test",
            "conversation_id": conversation_id,
            "user_id": user_id,
            "status": "done",
            "transcript": [{"role": "agent", "message": "Hey, I'm Bond."}],
            "metadata": {"call_duration_secs": 182},
            "analysis": {
                "data_collection_results": {
                    key: {"data_collection_id": key, "value": value, "rationale": "test"}
                    for key, value in fields.items()
                }
            },
        },
    }


def _post(client: TestClient, payload: dict, secret: str = SECRET):
    body = json.dumps(payload).encode()
    return client.post(
        "/webhooks/elevenlabs",
        content=body,
        headers={"ElevenLabs-Signature": sign(body, secret), "Content-Type": "application/json"},
    )


ANXIOUS = {
    "q1_answer": "A",
    "q2_answer": "C",
    "q3_answer": "D",
    "q4_answer": "A",
    "q5_answer": "D",
    "evidence_quotes": "Q2: I keep checking if they read it",
}


def test_signature_round_trip_and_rejections() -> None:
    body = b'{"a":1}'
    verify_signature(sign(body, SECRET), body, SECRET)

    with pytest.raises(InvalidSignature):
        verify_signature(sign(body, "other"), body, SECRET)
    with pytest.raises(InvalidSignature):
        verify_signature(sign(body, SECRET), b'{"a":2}', SECRET)
    with pytest.raises(InvalidSignature):
        verify_signature(sign(body, SECRET, timestamp=int(time.time()) - 7200), body, SECRET)
    with pytest.raises(InvalidSignature):
        verify_signature(None, body, SECRET)
    with pytest.raises(InvalidSignature):
        verify_signature("garbage", body, SECRET)


def test_webhook_refuses_a_bad_signature(
    client: TestClient, tables: None, webhook_secret: None
) -> None:
    response = _post(client, _payload("conv_1", ANXIOUS), secret="wrong")

    assert response.status_code == 401


def test_webhook_without_a_configured_secret_is_unavailable(
    client: TestClient, tables: None, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(
        webhooks_router,
        "get_settings",
        lambda: type("S", (), {"elevenlabs_webhook_secret": None})(),
    )

    assert _post(client, _payload("conv_1", ANXIOUS)).status_code == 503


def test_webhook_creates_the_profile_and_the_dashboard_reads_it(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    tables: None,
    webhook_secret: None,
) -> None:
    token, interview = _user_with_interview(client, db_session, make_token, "conv_1")

    response = _post(client, _payload("conv_1", ANXIOUS))

    assert response.status_code == 200
    assert response.json()["status"] == "completed"
    db_session.refresh(interview)
    assert interview.duration_sec == 182
    assert interview.transcript_encrypted is None  # no key configured, nothing stored

    status = client.get(f"/interviews/{interview.id}", headers=_auth(token)).json()
    assert status["status"] == "completed"
    assert status["profile_id"]

    profile = client.get("/profiles/latest", headers=_auth(token))
    assert profile.status_code == 200
    body = profile.json()
    assert body["attachment_style"] == "anxious"
    assert body["confidence"] == "high"
    assert body["anxiety_score"] == 10.0
    assert body["content"]["title"] == "Anxious"
    quotes = [reason["quote"] for reason in body["content"]["reasons"]]
    assert "I keep checking if they read it" in quotes


def test_webhook_is_idempotent(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    tables: None,
    webhook_secret: None,
) -> None:
    _user_with_interview(client, db_session, make_token, "conv_1")

    first = _post(client, _payload("conv_1", ANXIOUS))
    second = _post(client, _payload("conv_1", ANXIOUS))

    assert first.json()["profile_id"] == second.json()["profile_id"]
    assert db_session.scalar(select(func.count()).select_from(Profile)) == 1


def test_webhook_finds_the_interview_by_user_when_the_conversation_id_is_unknown(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    tables: None,
    webhook_secret: None,
) -> None:
    _token, interview = _user_with_interview(client, db_session, make_token, None)

    response = _post(client, _payload("conv_new", ANXIOUS, user_id=str(interview.user_id)))

    assert response.json()["status"] == "completed"
    db_session.refresh(interview)
    assert interview.elevenlabs_conversation_id == "conv_new"


def test_unknown_conversations_are_acknowledged_without_a_profile(
    client: TestClient, db_session: Session, tables: None, webhook_secret: None
) -> None:
    response = _post(client, _payload("conv_missing", ANXIOUS))

    assert response.status_code == 200
    assert response.json()["status"] == "unknown_conversation"
    assert db_session.scalar(select(func.count()).select_from(Profile)) == 0


def test_other_event_types_are_ignored(
    client: TestClient, tables: None, webhook_secret: None
) -> None:
    response = _post(client, {"type": "post_call_audio", "data": {}})

    assert response.json() == {"status": "ignored"}


def test_safety_flag_withholds_the_profile(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    tables: None,
    webhook_secret: None,
) -> None:
    token, interview = _user_with_interview(client, db_session, make_token, "conv_1")

    response = _post(client, _payload("conv_1", {**ANXIOUS, "safety_flag": True}))

    assert response.json()["status"] == "safety"
    assert db_session.scalar(select(func.count()).select_from(SafetyEvent)) == 1
    assert client.get("/profiles/latest", headers=_auth(token)).status_code == 404


def test_too_few_answers_without_an_agent_verdict_is_incomplete(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    tables: None,
    webhook_secret: None,
) -> None:
    _user_with_interview(client, db_session, make_token, "conv_1")

    response = _post(client, _payload("conv_1", {"q1_answer": "B"}))

    assert response.json()["status"] == "incomplete"


def test_old_style_fields_still_produce_a_low_confidence_profile(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    tables: None,
    webhook_secret: None,
) -> None:
    token, _ = _user_with_interview(client, db_session, make_token, "conv_1")

    _post(client, _payload("conv_1", {"primary_style": "Avoidant"}))

    body = client.get("/profiles/latest", headers=_auth(token)).json()
    assert body["attachment_style"] == "avoidant"
    assert body["confidence"] == "low"


def test_sharing_creates_one_link_shows_only_public_parts_and_can_be_stopped(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    tables: None,
    webhook_secret: None,
) -> None:
    token, _ = _user_with_interview(client, db_session, make_token, "conv_1")
    _post(client, _payload("conv_1", ANXIOUS))

    first = client.post("/profiles/latest/share", headers=_auth(token)).json()
    second = client.post("/profiles/latest/share", headers=_auth(token)).json()
    assert first["slug"] == second["slug"]

    public = client.get(f"/public/profiles/{first['slug']}")
    assert public.status_code == 200
    data = public.json()
    assert data["first_name"] == "Lucas"
    assert data["attachment_style"] == "anxious"
    assert "reasons" not in data
    assert "I keep checking" not in public.text

    preview = client.get(f"/s/{first['slug']}")
    assert preview.status_code == 200
    assert 'property="og:title"' in preview.text
    assert "Lucas&#x27;s attachment style: Anxious" in preview.text

    assert client.delete("/profiles/latest/share", headers=_auth(token)).status_code == 204
    assert client.get(f"/public/profiles/{first['slug']}").status_code == 404


def test_profile_and_interview_routes_need_login_and_ownership(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    tables: None,
) -> None:
    _token, interview = _user_with_interview(client, db_session, make_token, "conv_1")
    stranger = make_token(str(uuid.uuid4()))

    assert client.get("/profiles/latest").status_code == 401
    assert client.get(f"/interviews/{interview.id}", headers=_auth(stranger)).status_code == 404
    assert client.get("/profiles/latest", headers=_auth(stranger)).status_code == 404


def test_the_browser_can_link_the_conversation_id(
    client: TestClient,
    db_session: Session,
    make_token: Callable[..., str],
    tables: None,
) -> None:
    token, interview = _user_with_interview(client, db_session, make_token, None)

    response = client.post(
        f"/interviews/{interview.id}/conversation",
        json={"conversation_id": "conv_browser"},
        headers=_auth(token),
    )

    assert response.status_code == 204
    db_session.refresh(interview)
    assert interview.elevenlabs_conversation_id == "conv_browser"


def test_parse_post_call_reads_values_from_result_objects() -> None:
    call = elevenlabs_webhook.parse_post_call(_payload("c", {"q1_answer": "B"}))

    assert call.fields == {"q1_answer": "B"}
    assert call.duration_sec == 182


def test_users_table_is_untouched(db_session: Session, tables: None) -> None:
    assert db_session.scalar(select(func.count()).select_from(User)) == 0
