"""Turn the five multiple choice answers from the voice call into an attachment result.

The voice agent only records letters. This module owns the answer key and the math, so the
result never depends on an LLM doing arithmetic. The rules live in
app/prompts/interview_options.json, which the frontend and the agent prompt share.
"""

import json
import re
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

OPTIONS_FILE = Path(__file__).resolve().parents[2] / "prompts" / "interview_options.json"
STYLES = ("secure", "anxious", "avoidant", "disorganized")
QUESTION_NUMBERS = (1, 2, 3, 4, 5)
LETTERS = ("A", "B", "C", "D")
_LETTER_PATTERN = re.compile(r"\b([ABCD])\b")


@lru_cache
def load_options() -> dict[str, Any]:
    with OPTIONS_FILE.open(encoding="utf-8") as file:
        return json.load(file)


def question(number: int) -> dict[str, Any]:
    for item in load_options()["questions"]:
        if item["number"] == number:
            return item
    raise KeyError(number)


def option(number: int, letter: str) -> dict[str, Any]:
    for item in question(number)["options"]:
        if item["letter"] == letter:
            return item
    raise KeyError((number, letter))


def parse_letters(raw: object) -> list[str]:
    """Read letters from whatever the data collection field holds.

    Accepts "B", "b", "A, C", "A and C", "Option D", ["A", "C"]. Anything else, such as
    "skipped" or "own_words", gives an empty list, which counts as unclear.
    """
    if raw is None:
        return []
    if isinstance(raw, list):
        raw = " ".join(str(item) for item in raw)
    text = str(raw).strip().upper()
    if not text:
        return []
    found: list[str] = []
    for letter in _LETTER_PATTERN.findall(text):
        if letter not in found:
            found.append(letter)
    # A single word like "skipped" contains no standalone letter, so it stays empty.
    return found[:2]


@dataclass(frozen=True)
class AnswerResult:
    number: int
    letters: tuple[str, ...]
    styles: tuple[str, ...]


@dataclass(frozen=True)
class InterviewScore:
    anxiety: float
    avoidance: float
    primary_style: str
    secondary_style: str | None
    confidence: str
    answers: tuple[AnswerResult, ...]

    @property
    def answered(self) -> int:
        return sum(1 for answer in self.answers if answer.letters)

    def letters_by_question(self) -> dict[str, list[str]]:
        return {str(answer.number): list(answer.letters) for answer in self.answers}


def _style_points(style: str) -> tuple[float, float]:
    points = load_options()["scoring"][style]
    return float(points["anxiety"]), float(points["avoidance"])


def classify(anxiety: float, avoidance: float) -> str:
    high = float(load_options()["scoring"]["high_threshold"])
    anxious_high = anxiety >= high
    avoidant_high = avoidance >= high
    if anxious_high and avoidant_high:
        return "disorganized"
    if anxious_high:
        return "anxious"
    if avoidant_high:
        return "avoidant"
    return "secure"


def score_answers(letters_by_question: dict[int, list[str]]) -> InterviewScore:
    """Score answers given as {question_number: ["B"]} or {2: ["A", "C"]}."""
    anxiety = 0.0
    avoidance = 0.0
    votes: dict[str, float] = dict.fromkeys(STYLES, 0.0)
    answers: list[AnswerResult] = []
    unclear = 0

    for number in QUESTION_NUMBERS:
        letters = [letter for letter in letters_by_question.get(number, []) if letter in LETTERS][
            :2
        ]
        if not letters:
            unclear += 1
            answers.append(AnswerResult(number, (), ()))
            continue
        weight = 1.0 / len(letters)
        styles = []
        for letter in letters:
            style = option(number, letter)["code"]
            styles.append(style)
            anx, avo = _style_points(style)
            anxiety += anx * weight
            avoidance += avo * weight
            votes[style] += weight
        answers.append(AnswerResult(number, tuple(letters), tuple(styles)))

    primary = classify(anxiety, avoidance)

    ranked = sorted(
        (style for style in STYLES if style != primary),
        key=lambda style: (-votes[style], STYLES.index(style)),
    )
    secondary = ranked[0] if ranked and votes[ranked[0]] >= 2 else None

    matching = votes[primary]
    if unclear >= 2 or matching < 3:
        confidence = "low"
    elif matching >= 4:
        confidence = "high"
    else:
        confidence = "medium"

    return InterviewScore(
        anxiety=round(anxiety, 2),
        avoidance=round(avoidance, 2),
        primary_style=primary,
        secondary_style=secondary,
        confidence=confidence,
        answers=tuple(answers),
    )


def letters_from_fields(fields: dict[str, object]) -> dict[int, list[str]]:
    """Pull q1_answer ... q5_answer out of the ElevenLabs data collection results."""
    return {number: parse_letters(fields.get(f"q{number}_answer")) for number in QUESTION_NUMBERS}
