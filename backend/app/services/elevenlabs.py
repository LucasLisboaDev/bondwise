import json
from dataclasses import dataclass
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

TOKEN_URL = "https://api.elevenlabs.io/v1/convai/conversation/token"


class ElevenLabsError(Exception):
    """ElevenLabs refused the request or the response was not usable."""


@dataclass(frozen=True)
class ConversationTicket:
    token: str
    conversation_id: str | None


def request_conversation_token(agent_id: str, api_key: str) -> ConversationTicket:
    """Ask ElevenLabs for a short lived WebRTC token.

    Voice calls use WebRTC, and the React SDK joins with this token. The API key
    stays in this function and never goes to the browser.
    """
    url = f"{TOKEN_URL}?{urlencode({'agent_id': agent_id})}"
    request = Request(url, headers={"xi-api-key": api_key})
    try:
        with urlopen(request, timeout=20) as response:
            payload = json.loads(response.read().decode())
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as error:
        raise ElevenLabsError from error

    token = payload.get("token")
    conversation_id = payload.get("conversation_id")
    if not isinstance(token, str) or not token:
        raise ElevenLabsError
    # Not every token response carries the conversation id. When it is missing, the browser
    # links it after the call connects (POST /interviews/{id}/conversation).
    if not isinstance(conversation_id, str) or not conversation_id:
        conversation_id = None
    return ConversationTicket(token=token, conversation_id=conversation_id)
