import json
import re
from dataclasses import dataclass

from app.core.config import settings

_TOKEN = re.compile(r"[a-z0-9]{4,}|[\u0980-\u09ff]{2,}", re.IGNORECASE)
_SHORT = re.compile(
    r"\b(?:hpv|uti|sti|pms|pmdd|pmos|pcos|iud|pid|hiv|cup|pph|poi|mht|hrt)\b",
    re.IGNORECASE,
)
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
    "why",
    "any",
    "all",
    "its",
    "his",
    "her",
    "she",
    "him",
    "has",
    "had",
    "get",
    "got",
    "may",
    "much",
    "many",
    "some",
    "more",
    "most",
    "make",
    "made",
    "like",
    "tell",
    "give",
    "know",
    "want",
    "need",
    "please",
    "happens",
    "happen",
    "happening",
    "কী",
    "কি",
    "কেন",
    "হলে",
    "এবং",
    "জন্য",
    "থেকে",
    "হয",
    "পর",
    "আমার",
    "আমি",
    "করে",
    "করা",
}

_INTENT_PATTERNS: tuple[tuple[re.Pattern[str], set[str]], ...] = (
    (
        re.compile(
            r"timely|on\s+time|late|delay|delayed|missed|irregular|skipped|"
            r"not\s+coming|not\s+happening|never\s+on\s+time|cycle\s+shift|"
            r"অনিয়ম|দেরি|সময়মতো|বাদ\s*পড়",
            re.IGNORECASE,
        ),
        {"irregular", "late", "timing", "period", "periods", "cycle", "missed", "delayed", "অনিয়মিত", "মাসিক"},
    ),
    (
        re.compile(r"heavy|soaking|clot|flooding|অতিরিক্ত\s*রক্ত|বেশি\s*রক্ত", re.IGNORECASE),
        {"heavy", "bleeding", "period", "periods", "clot", "iron", "রক্ত"},
    ),
    (
        re.compile(r"pain|cramp|cramps|dysmenorrhea|ব্যথা|ব্যাথা|মোচড়", re.IGNORECASE),
        {"pain", "cramp", "period", "periods", "dysmenorrhea", "ব্যথা"},
    ),
    (
        re.compile(r"pcos|pmos|polycystic|পিসিওএস|পিএমওএস", re.IGNORECASE),
        {"pcos", "pmos", "polycystic", "ovarian", "hormone", "periods"},
    ),
    (
        re.compile(r"anemia|anaemia|iron\s+low|রক্তশূন্য", re.IGNORECASE),
        {"anemia", "anaemia", "iron", "fatigue", "bleeding"},
    ),
    (
        re.compile(r"track|calendar|cycle\s+length|log\s+period|হিসাব|ক্যালেন্ডার", re.IGNORECASE),
        {"track", "cycle", "length", "period", "periods", "calendar", "log"},
    ),
    (
        re.compile(r"stress|anxiety|mood|wellbeing|চাপ|মেজাজ", re.IGNORECASE),
        {"stress", "mood", "anxiety", "sleep", "wellbeing"},
    ),
    (
        re.compile(r"pregnan|গর্ভ", re.IGNORECASE),
        {"pregnancy", "pregnant", "period", "missed", "গর্ভ"},
    ),
)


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


def expand_query(query: str) -> set[str]:
    wanted = tokens(query)
    folded = _fold(query)
    for pattern, extras in _INTENT_PATTERNS:
        if pattern.search(folded):
            wanted.update(extras)
    return wanted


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


def score_candidate(query: str, row: Candidate, wanted: set[str] | None = None) -> float:
    terms = wanted if wanted is not None else expand_query(query)
    if not terms:
        return 0.0
    title_tokens = tokens(row.title)
    body_tokens = tokens(f"{row.title} {row.text}")
    title_hits = len(terms & title_tokens)
    body_hits = len(terms & body_tokens)
    folded_title = _fold(row.title)
    folded_query = _fold(query)
    phrase_bonus = 0.0
    for word in terms:
        if len(word) >= 5 and word in folded_title:
            phrase_bonus += 1.5
    # Prefer notes whose title clearly answers timing/irregular questions.
    if "irregular" in folded_title or "on time" in folded_title or "সময়মতো" in folded_title:
        if terms & {"irregular", "late", "timing", "delayed", "missed", "timely", "অনিয়মিত"}:
            phrase_bonus += 4.0
    if "track" in folded_title or "হিসাব" in folded_title:
        if terms & {"track", "calendar", "length", "log"}:
            phrase_bonus += 3.0
    if "cycle" in folded_title and "length" in folded_title:
        if terms & {"track", "calendar", "length", "log", "cycle"}:
            phrase_bonus += 3.5
    # Soft penalty for dumping weakly related menstrual notes.
    if body_hits <= 1 and title_hits == 0:
        return 0.0
    # Exact-ish overlap between question words and title words
    query_title = len(tokens(folded_query) & title_tokens)
    return title_hits * 5.0 + body_hits * 1.0 + phrase_bonus + query_title * 2.0


def select_chunks(query: str, rows: list[Candidate], query_embedding: list[float] | None = None) -> list[Candidate]:
    wanted = expand_query(query)
    keyword_hits: list[tuple[float, Candidate]] = []
    for row in rows:
        score = score_candidate(query, row, wanted)
        if score > 0:
            keyword_hits.append((score, row))
    keyword_hits.sort(key=lambda item: item[0], reverse=True)
    limit = min(2, max(1, settings.retrieval_count))
    if settings.embedding_min_cosine is None or query_embedding is None:
        if not keyword_hits:
            return []
        best = keyword_hits[0][0]
        strong = [row for score, row in keyword_hits if score >= max(best * 0.72, best - 4.0)]
        return strong[:limit]
    threshold = settings.embedding_min_cosine
    scored = []
    for score, row in keyword_hits:
        if row.embedding is None:
            continue
        similarity = cosine(query_embedding, row.embedding)
        if similarity >= threshold:
            scored.append((similarity, score, row))
    scored.sort(key=lambda item: (item[0], item[1]), reverse=True)
    return [row for _, _, row in scored[:limit]]
