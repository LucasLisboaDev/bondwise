import pytest

from app.services.scoring.interview import (
    letters_from_fields,
    load_options,
    parse_letters,
    score_answers,
)


def _letters(*answers: str) -> dict[int, list[str]]:
    return {number: parse_letters(answer) for number, answer in enumerate(answers, start=1)}


@pytest.mark.parametrize(
    ("answers", "style"),
    [
        (("B", "A", "C", "B", "C"), "secure"),
        (("A", "C", "D", "A", "D"), "anxious"),
        (("D", "B", "A", "C", "B"), "avoidant"),
        (("C", "D", "B", "D", "A"), "disorganized"),
    ],
)
def test_a_pure_answer_set_gives_its_style_with_high_confidence(
    answers: tuple[str, ...], style: str
) -> None:
    score = score_answers(_letters(*answers))

    assert score.primary_style == style
    assert score.confidence == "high"
    assert score.secondary_style is None


def test_points_follow_the_answer_key() -> None:
    all_disorganized = score_answers(_letters("C", "D", "B", "D", "A"))
    all_secure = score_answers(_letters("B", "A", "C", "B", "C"))

    assert (all_disorganized.anxiety, all_disorganized.avoidance) == (10.0, 10.0)
    assert (all_secure.anxiety, all_secure.avoidance) == (0.0, 0.0)


def test_mixed_answers_give_a_secondary_style_and_medium_confidence() -> None:
    # Three secure answers and two anxious ones: anxiety is 4, below the threshold of 5.
    score = score_answers(_letters("B", "C", "D", "B", "C"))

    assert score.primary_style == "secure"
    assert score.anxiety == 4.0
    assert score.secondary_style == "anxious"
    assert score.confidence == "medium"


def test_the_threshold_is_inclusive() -> None:
    # Two anxious answers plus one half anxious answer is 5 points, which counts as high.
    score = score_answers(_letters("A", "C", "C", "B, A", "C"))

    assert score.anxiety == 5.0
    assert score.primary_style == "anxious"


def test_two_letters_share_the_points() -> None:
    score = score_answers({1: ["A", "D"]})

    assert score.anxiety == 1.0
    assert score.avoidance == 1.0
    assert score.answers[0].styles == ("anxious", "avoidant")


def test_unclear_answers_lower_confidence() -> None:
    score = score_answers(_letters("B", "A", "C", "skipped", "own_words"))

    assert score.answered == 3
    assert score.primary_style == "secure"
    assert score.confidence == "low"


@pytest.mark.parametrize(
    ("raw", "letters"),
    [
        ("B", ["B"]),
        ("b", ["B"]),
        ("A, C", ["A", "C"]),
        ("A and C", ["A", "C"]),
        ("Option D", ["D"]),
        ("I choose B", ["B"]),
        (["A", "C"], ["A", "C"]),
        ("skipped", []),
        ("own_words", []),
        ("", []),
        (None, []),
        ("A, B, C", ["A", "B"]),
    ],
)
def test_parse_letters(raw: object, letters: list[str]) -> None:
    assert parse_letters(raw) == letters


def test_letters_come_from_the_data_collection_field_names() -> None:
    fields = {"q1_answer": "B", "q2_answer": "A, C", "q5_answer": "D", "other": "x"}

    assert letters_from_fields(fields) == {1: ["B"], 2: ["A", "C"], 3: [], 4: [], 5: ["D"]}


def test_every_question_has_one_option_per_style() -> None:
    for question in load_options()["questions"]:
        codes = sorted(option["code"] for option in question["options"])
        assert codes == ["anxious", "avoidant", "disorganized", "secure"]
        assert [option["letter"] for option in question["options"]] == ["A", "B", "C", "D"]


def test_frontend_copy_of_the_options_matches_the_backend() -> None:
    import json
    from pathlib import Path

    frontend = (
        Path(__file__).resolve().parents[2] / "frontend" / "src" / "data" / "interview_options.json"
    )
    if not frontend.exists():
        pytest.skip("frontend folder not present")
    assert json.loads(frontend.read_text(encoding="utf-8")) == load_options()
