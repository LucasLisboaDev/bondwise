import re

import pytest

from app.services.profile_content import (
    STYLE_COPY,
    build_profile_content,
    parse_quotes,
    parse_traits,
)
from app.services.scoring.interview import parse_letters, score_answers

BANNED = re.compile(r"\b(disorder|diagnos\w*|patholog\w*|toxic|damaged|broken|unhealthy)\b", re.I)


def _score(*answers: str):
    return score_answers({n: parse_letters(a) for n, a in enumerate(answers, start=1)})


@pytest.mark.parametrize(
    "answers",
    [
        ("B", "A", "C", "B", "C"),
        ("A", "C", "D", "A", "D"),
        ("D", "B", "A", "C", "B"),
        ("C", "D", "B", "D", "A"),
        ("B", "C", "D", "B", "C"),
    ],
)
def test_content_matches_the_scored_style_and_uses_kind_words(answers: tuple[str, ...]) -> None:
    score = _score(*answers)
    content = build_profile_content(score, {})

    assert content["title"] == STYLE_COPY[score.primary_style]["title"]
    assert 2 <= len(content["reasons"]) <= 3
    assert len(content["traits"]) == 3
    assert content["practice"]["title"]
    text = " ".join(str(value) for value in content.values())
    assert not BANNED.search(text)
    assert "—" not in text and "–" not in text


def test_reasons_point_at_the_answers_that_drove_the_result() -> None:
    content = build_profile_content(_score("A", "C", "D", "A", "D"), {})

    for reason in content["reasons"]:
        assert reason["style"] == "anxious"
    assert content["reasons"][0]["answer"] == "We talk a lot, so I always know we're okay."


def test_quotes_attach_to_their_question() -> None:
    fields = {"evidence_quotes": 'Q2: "I keep checking if they read it" | Q9: nope | junk'}
    content = build_profile_content(_score("A", "C", "D", "A", "D"), fields)

    by_question = {reason["question_number"]: reason["quote"] for reason in content["reasons"]}
    assert by_question.get(2) == "I keep checking if they read it"


def test_agent_traits_replace_the_library_traits_when_well_formed() -> None:
    fields = {
        "connection_traits": "Deeply attuned: you notice small shifts in the people you love. | "
        "All in: you give relationships your full effort. | "
        "Repair seeker: you reach out first after a fight."
    }
    content = build_profile_content(_score("A", "C", "D", "A", "D"), fields)

    assert content["traits_source"] == "agent"
    assert content["traits"][0] == {
        "name": "Deeply attuned",
        "description": "you notice small shifts in the people you love.",
    }


def test_low_confidence_adds_a_gentle_note() -> None:
    content = build_profile_content(_score("B", "A", "C", "skipped", "own_words"), {})

    assert "mixed" in content["confidence_note"]


def test_parsers_ignore_garbage() -> None:
    assert parse_quotes(None) == {}
    assert parse_traits("no colon here | : empty name") == []
