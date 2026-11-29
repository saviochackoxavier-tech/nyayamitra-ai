"""Security headers for the JSON API.

The engine returns JSON only, so the CSP is maximally restrictive: no scripts,
no frames, no plugins. The Next.js frontend sets its own, richer policy.
"""

from __future__ import annotations

from django.conf import settings
from django.http import HttpRequest, HttpResponse


class SecurityHeadersMiddleware:
    CSP = (
        "default-src 'none'; "
        "frame-ancestors 'none'; "
        "base-uri 'none'; "
        "form-action 'none'"
    )

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        response = self.get_response(request)
        response["Content-Security-Policy"] = self.CSP
        response["X-Content-Type-Options"] = "nosniff"
        response["X-Frame-Options"] = "DENY"
        response["Referrer-Policy"] = "no-referrer"
        response["Permissions-Policy"] = "microphone=(), camera=(), geolocation=()"
        response["Cross-Origin-Resource-Policy"] = "same-site"
        response["Cache-Control"] = "no-store"
        if not settings.DEBUG:
            response["Strict-Transport-Security"] = (
                "max-age=63072000; includeSubDomains; preload"
            )
        return response
