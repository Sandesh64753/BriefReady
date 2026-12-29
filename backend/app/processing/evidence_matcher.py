"""Deterministic Python evidence matching engine."""

import re
from difflib import SequenceMatcher

from app.processing.text_normalizer import (
    normalize_for_matching,
    normalize_whitespace_and_quotes,
    split_sentences,
    tokenize_content_words,
)
from app.schemas.evidence import EvidenceVerification


def _find_case_insensitive_span(haystack: str, needle: str) -> tuple[int, int] | None:
    idx = haystack.lower().find(needle.lower())
    if idx != -1:
        return idx, idx + len(needle)
    return None


def _find_normalized_span(original: str, evidence: str) -> tuple[int, int, str] | None:
    """Match evidence ignoring extra whitespace and punctuation variations."""
    tokens = tokenize_content_words(evidence)
    if not tokens:
        return None

    pattern = r"\W*".join(re.escape(tok) for tok in tokens)
    match = re.search(pattern, original, flags=re.IGNORECASE)
    if match:
        return match.start(), match.end(), original[match.start() : match.end()]
    return None


def verify_evidence(evidence: str | None, original_message: str) -> EvidenceVerification:
    """Verify whether an LLM-quoted evidence phrase actually exists in original_message."""
    if not evidence or not evidence.strip():
        return EvidenceVerification(
            status="not_found",
            similarity_score=0.0,
            reason="No supporting evidence quotation was provided.",
        )

    cleaned_evidence = normalize_whitespace_and_quotes(evidence)

    # 1. Exact or case-insensitive substring match
    exact_span = _find_case_insensitive_span(original_message, cleaned_evidence)
    if exact_span is not None:
        start, end = exact_span
        return EvidenceVerification(
            status="verified",
            matched_text=original_message[start:end],
            start_offset=start,
            end_offset=end,
            similarity_score=1.0,
            reason="Exact supporting quote verified in original client message.",
        )

    # 2. Normalized whitespace and punctuation match
    norm_span = _find_normalized_span(original_message, cleaned_evidence)
    if norm_span is not None:
        start, end, matched = norm_span
        return EvidenceVerification(
            status="verified",
            matched_text=matched,
            start_offset=start,
            end_offset=end,
            similarity_score=0.95,
            reason="Supporting quote verified after whitespace/punctuation normalization.",
        )

    # 3. Partial evidence check across sentences (cannot be marked VERIFIED)
    ev_tokens = set(tokenize_content_words(cleaned_evidence))
    best_score = 0.0
    best_sentence: str | None = None
    norm_ev = normalize_for_matching(cleaned_evidence)

    for sentence in split_sentences(original_message):
        sent_tokens = set(tokenize_content_words(sentence))
        if not ev_tokens or not sent_tokens:
            continue
        overlap = len(ev_tokens & sent_tokens) / len(ev_tokens)
        seq_ratio = SequenceMatcher(None, norm_ev, normalize_for_matching(sentence)).ratio()
        combined = max(overlap, seq_ratio)
        if combined > best_score:
            best_score = combined
            best_sentence = sentence

    if best_score >= 0.55 and best_sentence is not None:
        span = _find_case_insensitive_span(original_message, best_sentence)
        return EvidenceVerification(
            status="partially_verified",
            matched_text=best_sentence,
            start_offset=span[0] if span else None,
            end_offset=span[1] if span else None,
            similarity_score=round(min(best_score, 0.94), 2),
            reason="Only partial wording match found in original message; requires human review.",
        )

    # 4. Unsupported / invented quotation
    return EvidenceVerification(
        status="not_found",
        similarity_score=round(best_score, 2),
        reason="Quoted evidence was not found in the original client message.",
    )
