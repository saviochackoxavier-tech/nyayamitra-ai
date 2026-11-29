from django.urls import path

from . import views

app_name = "engine"

urlpatterns = [
    path("health/", views.health, name="health"),
    path("analyze/", views.analyze, name="analyze"),
]
