"""ASGI entry point (optional; the container runs gunicorn + WSGI)."""

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "nyayamitra.settings")

application = get_asgi_application()
