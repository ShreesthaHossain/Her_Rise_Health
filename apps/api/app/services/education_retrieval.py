import json
import re
from dataclasses import dataclass

from app.core.config import settings

_TOKEN = re.compile(r"[a-z0-9]{4,}|[\u0980-\u09ff]{2,}", re.IGNORECASE)
_SHORT = re.compile(r"\b(?:hpv|uti|sti|pms|pmdd|iud|pid|hiv|cup|pph|poi|mht|hrt)\b", re.IGNORECASE)
_STOP = {
    "what",
    "how",
    "can",
    "the",
    "and",
    "for",
    "with",
    "this",
    "that",
    "from",
    "your",
    "have",
    "does",
    "about",
    "when",
    "should",
    "are",
    "who",
    "was",
    "were",
    "you",
    "our",
    "not",
    "but",
    "into",
    "over",
    "also",
    "than",
    "then",
    "them",
    "just",
    "only",
    "very",
    "will",
    "happens",
    "কী",
    "কি",
    "কেন",
    "হলে",
    "এবং",
    "জন্য",
    "থেকে",
    "হয",
    "পর",
}


@dataclass(frozen=True)
class Candidate:
    id: str
    document_id: str
    title: str
    publisher: str | None
    source_url: str | None
    text: str
    language: str
    embedding: list[float] | None


def _fold(text: str) -> str:
    return text.casefold().replace("\u09df", "\u09af").replace("\u09bc", "").replace("\u09dc", "\u09a1").replace("\u09dd", "\u09a2")


def tokens(text: str) -> set[str]:
    folded = _fold(text)
    found = {match.group(0) for match in _TOKEN.finditer(folded)}
    found.update(match.group(0) for match in _SHORT.finditer(folded))
    return {item for item in found if item not in _STOP}


def cosine(left: list[float], right: list[float]) -> float:
    if not left or len(left) != len(right):
        return 0.0
    dot = sum(a * b for a, b in zip(left, right))
    left_norm = sum(a * a for a in left) ** 0.5
    right_norm = sum(b * b for b in right) ** 0.5
    if left_norm == 0 or right_norm == 0:
        return 0.0
    return dot / (left_norm * right_norm)


def parse_embedding(value) -> list[float] | None:
    if isinstance(value, list) and value and all(isinstance(item, (int, float)) for item in value):
        return [float(item) for item in value]
    if isinstance(value, str) and value.startswith("["):
        try:
            parsed = json.loads(value)
        except json.JSONDecodeError:
            return None
        return parse_embedding(parsed)
    return None


def select_chunks(query: str, rows: list[Candidate], query_embedding: list[float] | None = None) -> list[Candidate]:
    wanted = tokens(query)
    keyword_hits = []
    for row in rows:
        overlap = len(wanted & tokens(f"{row.title} {row.text}"))
        if overlap >= 1:
            keyword_hits.append((overlap, row))
    keyword_hits.sort(key=lambda item: item[0], reverse=True)
    limit = max(1, settings.retrieval_count)
    if settings.embedding_min_cosine is None or query_embedding is None:
        return [row for _, row in keyword_hits[:limit]]
    threshold = settings.embedding_min_cosine
    scored = []
    for overlap, row in keyword_hits:
        if row.embedding is None:
            continue
        similarity = cosine(query_embedding, row.embedding)
        if similarity >= threshold:
            scored.append((similarity, overlap, row))
    scored.sort(key=lambda item: (item[0], item[1]), reverse=True)
    return [row for _, _, row in scored[:limit]]
