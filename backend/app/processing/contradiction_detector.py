"""Deterministic contradiction detection across extracted requirements and source text."""

import re

from app.processing.negation_detector import EXCLUSION_PATTERNS, _split_clauses
from app.processing.text_normalizer import tokenize_content_words

_STOPWORDS = {
    "i",
    "we",
    "you",
    "the",
    "a",
    "an",
    "to",
    "for",
    "of",
    "and",
    "or",
    "but",
    "is",
    "are",
    "be",
    "will",
    "should",
    "must",
    "need",
    "want",
    "required",
    "require",
    "requires",
    "include",
    "not",
    "no",
    "do",
    "dont",
    "don",
    "does",
    "did",
    "customers",
    "customer",
    "users",
    "user",
    "website",
    "app",
    "system",
    "feature",
    "functionality",
    "integration",
    "my",
    "our",
    "with",
    "without",
    "on",
    "in",
}


_SYNONYMS = {
    "pay": "payment",
    "paying": "payment",
    "payments": "payment",
    "photos": "photo",
    "photographs": "photo",
}


def _topic_tokens(text: str) -> set[str]:
    tokens = set(tokenize_content_words(text))
    normalized = set()
    for tok in tokens - _STOPWORDS:
        tok = _SYNONYMS.get(tok, tok)
        # Simple stem normalization for plurals (payments -> payment)
        if len(tok) > 4 and tok.endswith("s"):
            normalized.add(tok[:-1])
        else:
            normalized.add(tok)
    return normalized


def _sentence_has_exclusion(sentence: str) -> bool:
    return any(re.search(pat, sentence, flags=re.IGNORECASE) for pat in EXCLUSION_PATTERNS)


def detect_contradictions(
    items: list[dict],
    original_message: str,
) -> dict[str, str]:
    """Return mapping of requirement_id -> contradiction_reason when conflicts exist."""
    conflicts: dict[str, str] = {}

    # 1. Cross-check extracted items against each other
    for idx, item_a in enumerate(items):
        tokens_a = _topic_tokens(f"{item_a['description']} {item_a.get('evidence') or ''}")
        if not tokens_a:
            continue

        for item_b in items[idx + 1 :]:
            if item_a["is_negated"] == item_b["is_negated"]:
                continue
            tokens_b = _topic_tokens(f"{item_b['description']} {item_b.get('evidence') or ''}")
            overlap = tokens_a & tokens_b
            if overlap:
                topic = ", ".join(sorted(overlap))
                msg = f"Contradictory statements detected regarding '{topic}'."
                conflicts[item_a["id"]] = msg
                conflicts[item_b["id"]] = msg

    # 2. Cross-check positive items against negated clauses in original_message
    negated_clauses = [
        clause for clause in _split_clauses(original_message) if _sentence_has_exclusion(clause)
    ]
    for item in items:
        if item["is_negated"] or item["id"] in conflicts:
            continue
        item_tokens = _topic_tokens(item["description"])
        for neg_clause in negated_clauses:
            neg_tokens = _topic_tokens(neg_clause)
            overlap = item_tokens & neg_tokens
            if len(overlap) >= 2 or (len(overlap) == 1 and len(item_tokens) <= 2):
                topic = ", ".join(sorted(overlap))
                conflicts[item["id"]] = (
                    f"Positive requirement conflicts with negative statement in source ('{topic}')."
                )
                break

    return conflicts
