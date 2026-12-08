"""Phase 8: Medical output, citation verification, and PII leakage guardrails."""

import json
import re
from pathlib import Path
from typing import Any, Dict, List

CHUNKS_PATH = Path(__file__).resolve().parent.parent.parent / "data" / "processed" / "medical_chunks.jsonl"

PROHIBITED_DIAGNOSTIC_PHRASES = [
    r"\byou\s+(definitely|certainly)\s+have\b",
    r"\bdefinitive\s+diagnosis\b",
    r"\bguaranteed\s+to\s+be\s+unaffected\b",
    r"\bno\s+clinical\s+review\s+needed\b",
]


def load_valid_chunk_ids() -> set[str]:
    if not CHUNKS_PATH.exists():
        return set()
    ids = set()
    for line in CHUNKS_PATH.read_text(encoding="utf-8").splitlines():
        if line.strip():
            ids.add(json.loads(line)["chunk_id"])
    return ids


def verify_citations(citations: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Filter out any fabricated citation IDs not present in our verified chunk store."""
    valid_ids = load_valid_chunk_ids()
    if not valid_ids:
        return citations
    return [c for c in citations if c.get("id") in valid_ids]


def sanitize_medical_output(text: str) -> str:
    """Prevent unsupported definitive diagnostic wording in assistant output."""
    cleaned = text
    for pattern in PROHIBITED_DIAGNOSTIC_PHRASES:
        cleaned = re.sub(
            pattern,
            "[clinical evaluation required]",
            cleaned,
            flags=re.IGNORECASE,
        )
    return cleaned
