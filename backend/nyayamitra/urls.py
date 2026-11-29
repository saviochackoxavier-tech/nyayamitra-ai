"""URL configuration: a three-route, versioned JSON API."""

from django.urls import include, path

urlpatterns = [
    path("api/v1/", include("engine.urls")),
]
