"""Statutory mapping API.

Privacy contract: the request body is validated, mapped and discarded. Nothing
is written to a database, cache, filesystem or log line. Throttle counters hold
an IP-derived key for at most 60 seconds and never the complaint text.
"""

from __future__ import annotations

import json
import logging
from typing import Any

from django.core.cache import cache
from django.http import HttpRequest, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from . import statutes

logger = logging.getLogger("engine")

MAX_BODY_BYTES = 32 * 1024
MIN_TEXT_LENGTH = 20
ALLOWED_LANGUAGES = {"en", "hi", "ml", "ta", "te"}
THROTTLE_LIMIT = 30
THROTTLE_WINDOW_SECONDS = 60

RETENTION_STATEMENT = (
    "No retention: this engine stores no transcript, complaint, evidence or IP log. "
    "The mapping is computed in memory and returned."
)


def _error(message: str, code: str, status: int) -> JsonResponse:
    response = JsonResponse({"error": message, "code": code}, status=status)
    response["Cache-Control"] = "no-store"
    return response


def _client_key(request: HttpRequest) -> str:
    # REMOTE_ADDR is used deliberately: X-Forwarded-For is spoofable unless a
    # trusted proxy strips it, which this service cannot assume.
    return request.META.get("REMOTE_ADDR", "unknown")


def _is_throttled(request: HttpRequest) -> bool:
    key = f"nyaya:throttle:{_client_key(request)}"
    try:
        count = cache.incr(key)
    except ValueError:
        cache.set(key, 1, THROTTLE_WINDOW_SECONDS)
        count = 1
    return count > THROTTLE_LIMIT


@require_GET
def health(request: HttpRequest) -> JsonResponse:
    return JsonResponse(
        {
            "status": "ok",
            "engine": "nyaya-statutes",
            "snapshot": statutes.SNAPSHOT,
            "categories": list(statutes.CATEGORY_IDS),
            "statutes": len(statutes.STATUTE_REGISTRY),
            "retention": RETENTION_STATEMENT,
        }
    )


@csrf_exempt
@require_POST
def analyze(request: HttpRequest) -> JsonResponse:
    if _is_throttled(request):
        return _error("Too many requests. Try again in a minute.", "rate_limited", 429)

    if len(request.body) > MAX_BODY_BYTES:
        return _error("Request body too large.", "body_too_large", 413)

    content_type = request.content_type or ""
    if "application/json" not in content_type:
        return _error("Content-Type must be application/json.", "unsupported_media_type", 415)

    try:
        payload: Any = json.loads(request.body or b"{}")
    except (ValueError, UnicodeDecodeError):
        return _error("Malformed JSON.", "invalid_json", 400)

    if not isinstance(payload, dict):
        return _error("Expected a JSON object.", "invalid_payload", 400)

    text = payload.get("text")
    if not isinstance(text, str):
        return _error("Field 'text' must be a string.", "invalid_text", 400)

    clean = statutes.sanitize_text(text)
    if len(clean) < MIN_TEXT_LENGTH:
        return _error(
            f"Field 'text' must be at least {MIN_TEXT_LENGTH} characters.",
            "text_too_short",
            400,
        )

    language = payload.get("language", "en")
    if language not in ALLOWED_LANGUAGES:
        return _error("Unsupported language code.", "unsupported_language", 400)

    category = payload.get("category")
    if category is not None and category not in statutes.CATEGORY_IDS:
        return _error("Unknown category.", "unknown_category", 400)

    claim_amount = payload.get("amountClaimed")
    amount: float | None = None
    if isinstance(claim_amount, (int, float)) and claim_amount >= 0:
        amount = float(claim_amount)

    result = statutes.classify(clean, category)
    logger.info(
        "analyze category=%s language=%s length=%d",
        result["category"],
        language,
        len(clean),
    )

    response = JsonResponse(
        {
            "engine": "nyaya-statutes",
            "snapshot": statutes.SNAPSHOT,
            "language": language,
            "mapping": result["mapping"],
            "category": result["category"],
            "confidence": result["confidence"],
            "matchedTerms": result["matchedTerms"],
            "jurisdiction": statutes.forum_for_amount(amount),
            "disclaimer": statutes.NON_ADVOCATE_DISCLAIMER,
            "retention": RETENTION_STATEMENT,
        }
    )
    response["Cache-Control"] = "no-store"
    return response
