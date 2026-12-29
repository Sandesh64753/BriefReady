"""Text normalization utilities preserving original text traceability."""

import re

_QUOTE_TRANS = str.maketrans(
    {
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u2013": "-",
        "\u2014": "-",
    }
)


def normalize_whitespace_and_quotes(text: str) -> str:
    """Normalize smart quotes and collapse whitespace while keeping words intact."""
    normalized = text.translate(_QUOTE_TRANS)
    return re.sub(r"\s+", " ", normalized).strip()


def normalize_for_matching(text: str) -> str:
    """Lowercase and strip non-alphanumeric punctuation for resilient matching."""
    cleaned = normalize_whitespace_and_quotes(text).lower()
    cleaned = re.sub(r"[^\w\s]", " ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def tokenize_content_words(text: str) -> list[str]:
    """Return normalized alphanumeric tokens from text."""
    return [tok for tok in normalize_for_matching(text).split() if tok]


def split_sentences(text: str) -> list[str]:
    """Split text into non-empty sentences or clauses."""
    parts = re.split(r"(?<=[.!?])\s+|\n+", text.strip())
    return [part.strip() for part in parts if part.strip()]
