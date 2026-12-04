"""Read and verify ElevenLabs post call webhooks.

Beginner flag: ElevenLabs signs every webhook with a secret that only you and they know.
The header looks like "t=1733350000,v0=<hex>", where the hex is an HMAC SHA256 of
"<t>.<raw body>". Recomputing it proves the request really came from ElevenLabs and that
nobody changed the body on the way. The timestamp check stops old requests being replayed.
"""

import hashlib
import hmac
import time
from dataclasses import dataclass, field
from typing import Any

SIGNATURE_HEADER = "elevenlabs-signature"
MAX_AGE_SECONDS = 30 * 60


class InvalidSignature(Exception):
    """The webhook signature is missing, malformed, stale or wrong."""


def verify_signature(
    header: str | None, body: bytes, secret: str, *, now: float | None = None
) -> None:
    if not header:
        raise InvalidSignature("missing signature")
    parts = dict(item.split("=", 1) for item in header.split(",") if "=" in item)
    timestamp = parts.get("t", "").strip()
    signature = parts.get("v0", "").strip()
    if not timestamp.isdigit() or not signature:
        raise InvalidSignature("malformed signature")

    current = time.time() if now is None else now
    if abs(current - int(timestamp)) > MAX_AGE_SECONDS:
        raise InvalidSignature("stale signature")

    expected = hmac.new(
        secret.encode(), f"{timestamp}.".encode() + body, hashlib.sha256
    ).hexdigest()
    if not hmac.compare_digest(expected, signature):
        raise InvalidSignature("signature mismatch")


def sign(body: bytes, secret: str, timestamp: int | None = None) -> str:
    """Build a valid header. Used by tests and the local replay script."""
    ts = int(time.time()) if timestamp is None else timestamp
    digest = hmac.new(secret.encode(), f"{ts}.".encode() + body, hashlib.sha256).hexdigest()
    return f"t={ts},v0={digest}"


@dataclass
class PostCall:
    conversation_id: str | None
    user_id: str | None
    duration_sec: int | None
    transcript: list[dict[str, Any]] = field(default_factory=list)
    fields: dict[str, Any] = field(default_factory=dict)


def _field_value(item: Any) -> Any:
    # Each data collection result is {"data_collection_id", "value", "rationale", ...}.
    if isinstance(item, dict):
        return item.get("value")
    return item


def parse_post_call(payload: dict[str, Any]) -> PostCall:
    data = payload.get("data") or {}
    analysis = data.get("analysis") or {}
    results = analysis.get("data_collection_results") or {}
    metadata = data.get("metadata") or {}
    client_data = data.get("conversation_initiation_client_data") or {}

    duration = metadata.get("call_duration_secs")
    user_id = data.get("user_id") or client_data.get("user_id")

    return PostCall(
        conversation_id=data.get("conversation_id"),
        user_id=str(user_id) if user_id else None,
        duration_sec=int(duration) if isinstance(duration, int | float) else None,
        transcript=[turn for turn in data.get("transcript") or [] if isinstance(turn, dict)],
        fields={key: _field_value(value) for key, value in results.items()},
    )
