"""Deterministic Python negation and exclusion detection."""

import re

from app.processing.text_normalizer import split_sentences

EXCLUSION_PATTERNS = [
    r"\bdo\s+not\s+want\b",
    r"\bdon'?t\s+want\b",
    r"\bdo\s+not\s+need\b",
    r"\bdon'?t\s+need\b",
    r"\bshould\s+not\s+include\b",
    r"\bmust\s+not\s+include\b",
    r"\bnot\s+required\b",
    r"\bnot\s+necessary\b",
    r"\bnot\s+needed\b",
    r"\bno\s+\w+(?:\s+\w+){0,3}\s+(?:needed|required|functionality|feature|app|payments?)\b",
    r"\bwithout\s+(?:any\s+)?\w+\b",
    r"\bexclude\b",
    r"\bexcluding\b",
    r"\bno\s+ads\b",
    r"\bno\s+advertisements?\b",
]

UNCERTAINTY_NON_EXCLUSION_PATTERNS = [
    r"\bnot\s+sure\b",
    r"\bnot\s+very\s+big\b",
    r"\bnot\s+certain\b",
    r"\bnot\s+decided\b",
]


def _matches_any(text: str, patterns: list[str]) -> str | None:
    for pattern in patterns:
        match = re.search(pattern, text, flags=re.IGNORECASE)
        if match:
            return match.group(0)
    return None


def _split_clauses(text: str) -> list[str]:
    """Split text into clauses so ', but ...' or 'without ...' negations stay scoped."""
    parts: list[str] = []
    for sentence in split_sentences(text):
        clauses = re.split(
            r"(?:,\s*(?:but|however|though|although)\b|;|\bbut\b|,\s*(?=\bwithout\b)|\s+(?=\bwithout\b))",
            sentence,
            flags=re.IGNORECASE,
        )
        parts.extend(c.strip() for c in clauses if c.strip())
    return parts


def detect_negation(
    evidence: str | None,
    matched_text: str | None,
    original_message: str,
    llm_is_negated: bool = False,
) -> tuple[bool, str | None]:
    """Detect whether a requirement is explicitly negated or excluded by the client."""
    target_texts = [t for t in [matched_text, evidence] if t]
    clauses = _split_clauses(original_message)

    # Find containing clause(s) in original_message for context
    extra_clauses: list[str] = []
    for target in list(target_texts):
        lowered_target = target.lower()
        for clause in clauses:
            if lowered_target in clause.lower() and clause not in extra_clauses:
                extra_clauses.append(clause)
    target_texts.extend(extra_clauses)

    for text in target_texts:
        if _matches_any(text, UNCERTAINTY_NON_EXCLUSION_PATTERNS):
            continue
        hit = _matches_any(text, EXCLUSION_PATTERNS)
        if hit:
            return True, f"Explicit negation/exclusion detected ('{hit}')."

    if llm_is_negated:
        return True, "Flagged as excluded/negated during extraction."

    return False, None
