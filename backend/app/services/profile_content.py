"""Words for the profile dashboard.

Everything here is written ahead of time and reviewed, so every profile reads warm and
accurate even without an LLM. When the ElevenLabs data collection fields bring richer text
(connection traits, quotes), it is layered on top, but the style and the reasons always come
from the scored answers.
"""

import re
from typing import Any

from app.services.scoring.interview import InterviewScore, option, question

CONTENT_VERSION = "content_v1"

STYLE_COPY: dict[str, dict[str, Any]] = {
    "secure": {
        "title": "Secure",
        "tagline": "You make closeness feel safe, for you and for the people around you.",
        "summary": (
            "You're comfortable being close to people and comfortable having your own space. "
            "You tend to trust that the people you love will show up, and when things get hard "
            "you'd rather talk it through than run from it or chase it."
        ),
        "traits": [
            (
                "Steady presence",
                "People tend to relax around you because you don't swing between too close and too far.",
            ),
            (
                "Open communicator",
                "You can say what you feel without turning it into a test or a fight.",
            ),
            (
                "Trusting by default",
                "You give people the benefit of the doubt, and you check in when something feels off.",
            ),
        ],
        "strengths": [
            "You can ask for support without feeling weak, and give it without losing yourself.",
            "In conflict you look for repair, not for a winner.",
        ],
        "growth_edges": [
            "You may expect others to communicate as clearly as you do. Some people need more time or reassurance.",
            "Being the calm one can mean your own needs get less attention. Name them out loud too.",
        ],
        "practice": (
            "Notice what you do that makes people feel safe",
            "This week, pay attention to one moment where you calmed a situation or made someone feel heard. Write down what you did, so you can do it on purpose.",
        ),
    },
    "anxious": {
        "title": "Anxious",
        "tagline": "You love deeply and notice every small shift in the people you care about.",
        "summary": (
            "Connection matters a lot to you, and you're very tuned in to how the people you love "
            "are feeling. When someone feels distant, your mind can start filling in the blanks, "
            "and you feel calmer once you know you're okay together."
        ),
        "traits": [
            (
                "Deeply attuned",
                "You pick up on small changes in tone, timing and mood before most people would.",
            ),
            (
                "All in",
                "When you care about someone, you show up with your whole heart and real effort.",
            ),
            (
                "Repair seeker",
                "You want things fixed and close again, and you'll take the first step to get there.",
            ),
        ],
        "strengths": [
            "You make people feel seen. Your attention to detail is a real gift in relationships.",
            "You're willing to work on things instead of letting them quietly fade.",
        ],
        "growth_edges": [
            "Silence or a slow reply can feel like a sign of rejection, even when it's just a busy day.",
            "Learning to soothe yourself first, then reach out, will make your reaching out feel calmer.",
        ],
        "practice": (
            "The twenty minute pause",
            "Next time you feel the urge to send a follow up text or ask for reassurance, wait twenty minutes. Notice what the feeling is and where it sits in your body. Then decide if you still want to send it.",
        ),
    },
    "avoidant": {
        "title": "Avoidant",
        "tagline": "You're steady, independent, and you value your own space.",
        "summary": (
            "You're self reliant and you like handling things on your own. Closeness is good in "
            "the right dose, but when things get very emotional or intense, part of you wants to "
            "step back and get some air."
        ),
        "traits": [
            (
                "Quietly independent",
                "You trust yourself to handle life, and you rarely make your problems someone else's.",
            ),
            (
                "Calm under pressure",
                "When others get overwhelmed, you tend to stay level and practical.",
            ),
            (
                "Private by nature",
                "You share your inner world slowly, and only with people who have earned it.",
            ),
        ],
        "strengths": [
            "People can count on you to stay calm and get things done.",
            "You respect other people's space, and you don't smother the people you love.",
        ],
        "growth_edges": [
            "Pulling back when things get close can leave others feeling shut out, even when you care.",
            "Letting people help you is not a weakness. It's how closeness grows.",
        ],
        "practice": (
            "Share one small feeling",
            'This week, tell someone you trust one small, true feeling, even something simple like "I had a rough day" or "I missed you". Notice that the world stays okay.',
        ),
    },
    "disorganized": {
        "title": "Disorganized",
        "tagline": "You feel things deeply, and you want closeness and space at the same time.",
        "summary": (
            "You long for connection, and part of you also feels unsure when it gets close. That "
            "can create a push and pull: reaching out, then stepping back. It's a very human "
            "pattern, and it often comes with a lot of sensitivity and insight."
        ),
        "traits": [
            (
                "Highly perceptive",
                "You read people and situations with real depth, often noticing what others miss.",
            ),
            (
                "Feels it all",
                "Your emotions run strong, which makes your love and your care very real.",
            ),
            (
                "Careful with trust",
                "You protect yourself, and when someone earns your trust it means a lot.",
            ),
        ],
        "strengths": [
            "You understand complicated feelings, in yourself and in others, better than most.",
            "When you feel safe, you bring a lot of depth and loyalty to your relationships.",
        ],
        "growth_edges": [
            "The push and pull can confuse the people close to you, and leave you feeling unsure too.",
            "Slowing down and naming what you feel, before acting on it, makes closeness feel safer.",
        ],
        "practice": (
            "Name it before you pull away",
            'When you feel the urge to step back, try saying it out loud instead, something like "I need a little space, but I\'m not going anywhere." It keeps the door open while you take care of yourself.',
        ),
    },
}

TOPIC_TITLES = {
    "closeness": "What closeness means to you",
    "distance": "When someone goes quiet",
    "intimacy": "When things get really close",
    "conflict": "How you handle a disagreement",
    "support": "When life gets hard",
}

# What each answer says about how the person connects, by question topic and style.
MEANINGS: dict[str, dict[str, str]] = {
    "closeness": {
        "secure": "You feel good when there's trust and room to breathe at the same time.",
        "anxious": "Staying in touch is how you feel sure about the connection.",
        "avoidant": "Freedom and low pressure are what make a relationship feel good to you.",
        "disorganized": "You want closeness, and sometimes part of you steps back from it.",
    },
    "distance": {
        "secure": "A slow reply doesn't shake you. You assume the best and check in later.",
        "anxious": "A little distance can set off worry, and you reach out to feel okay again.",
        "avoidant": "Distance doesn't bother you much. You stay focused on your own life.",
        "disorganized": "Distance can feel like a warning sign, so you protect yourself by pulling back first.",
    },
    "intimacy": {
        "secure": "Emotional closeness feels good, and you still feel like yourself in it.",
        "anxious": "Closeness feels amazing, and part of you worries about losing it.",
        "avoidant": "A lot of emotional closeness can feel like too much, so you look for space.",
        "disorganized": "You want deep closeness, and it can also feel scary when it arrives.",
    },
    "conflict": {
        "secure": "You say how you feel and work it out together.",
        "anxious": "A conflict feels urgent. You need it fixed to feel at peace again.",
        "avoidant": "You go quiet and let things cool down rather than dive in.",
        "disorganized": "Conflict can hit hard and fast, and then you shut down or want to leave.",
    },
    "support": {
        "secure": "When it's hard, you turn to someone you trust.",
        "anxious": "When it's hard, you reach out a lot and need to hear it'll be okay.",
        "avoidant": "When it's hard, you handle it yourself rather than depend on others.",
        "disorganized": "When it's hard, you want someone there but find it hard to let them in.",
    },
}

CONFIDENCE_NOTES = {
    "medium": "Your answers mostly pointed one way, with a few in other directions. That's very common.",
    "low": "Your answers were pretty mixed, which is common. This shows your strongest pull, not a fixed label.",
}

# Which answer styles support each primary style, in order of relevance.
SUPPORTING = {
    "secure": ("secure",),
    "anxious": ("anxious", "disorganized"),
    "avoidant": ("avoidant", "disorganized"),
    "disorganized": ("disorganized", "anxious", "avoidant"),
}

_QUOTE_PATTERN = re.compile(r"^\s*Q?(\d)\s*[:.)-]\s*(.+)$", re.IGNORECASE)


def _split(raw: object) -> list[str]:
    if raw is None:
        return []
    if isinstance(raw, list):
        return [str(item).strip() for item in raw if str(item).strip()]
    return [part.strip() for part in str(raw).split("|") if part.strip()]


def parse_quotes(raw: object) -> dict[int, str]:
    quotes: dict[int, str] = {}
    for part in _split(raw):
        match = _QUOTE_PATTERN.match(part)
        if match:
            number = int(match.group(1))
            text = match.group(2).strip().strip('"').strip()
            if 1 <= number <= 5 and text and number not in quotes:
                quotes[number] = text[:200]
    return quotes


def parse_traits(raw: object) -> list[dict[str, str]]:
    traits: list[dict[str, str]] = []
    for part in _split(raw):
        name, sep, description = part.partition(":")
        name = name.strip().strip('"')
        description = description.strip()
        if sep and 1 <= len(name.split()) <= 5 and len(description) >= 10:
            traits.append({"name": name[:60], "description": description[:240]})
    return traits[:3]


def _reasons(score: InterviewScore, quotes: dict[int, str]) -> list[dict[str, Any]]:
    order = SUPPORTING[score.primary_style]
    ranked: list[tuple[int, int, Any]] = []
    for answer in score.answers:
        if not answer.letters:
            continue
        best = min(
            (order.index(style) for style in answer.styles if style in order),
            default=len(order),
        )
        ranked.append((best, answer.number, answer))
    ranked.sort(key=lambda item: (item[0], item[1]))

    reasons: list[dict[str, Any]] = []
    for best, number, answer in ranked:
        if best == len(order) and len(reasons) >= 2:
            break
        topic = question(number)["topic"]
        letter = answer.letters[0]
        style = answer.styles[0]
        for candidate_letter, candidate_style in zip(answer.letters, answer.styles, strict=True):
            if candidate_style in order:
                letter, style = candidate_letter, candidate_style
                break
        reasons.append(
            {
                "question_number": number,
                "title": TOPIC_TITLES[topic],
                "answer": option(number, letter)["text"],
                "meaning": MEANINGS[topic][style],
                "style": style,
                "quote": quotes.get(number, ""),
            }
        )
        if len(reasons) == 3:
            break
    return reasons


def build_profile_content(score: InterviewScore, fields: dict[str, object]) -> dict[str, Any]:
    style = score.primary_style
    copy = STYLE_COPY[style]
    quotes = parse_quotes(fields.get("evidence_quotes"))
    agent_traits = parse_traits(fields.get("connection_traits"))
    traits = agent_traits or [
        {"name": name, "description": description} for name, description in copy["traits"]
    ]

    secondary_note = ""
    if score.secondary_style:
        secondary_note = (
            f"You also show some {STYLE_COPY[score.secondary_style]['title'].lower()} "
            "tendencies, so parts of that pattern may feel familiar too."
        )

    relationship_note = str(fields.get("relationship_differences") or "").strip()[:300]

    return {
        "version": CONTENT_VERSION,
        "title": copy["title"],
        "tagline": copy["tagline"],
        "summary": copy["summary"],
        "confidence_note": CONFIDENCE_NOTES.get(score.confidence, ""),
        "secondary_note": secondary_note,
        "reasons": _reasons(score, quotes),
        "traits": traits,
        "traits_source": "agent" if agent_traits else "library",
        "relationship_note": relationship_note,
        "strengths": list(copy["strengths"]),
        "growth_edges": list(copy["growth_edges"]),
        "practice": {"title": copy["practice"][0], "body": copy["practice"][1]},
    }
