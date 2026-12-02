from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health, name="health"),
    path("csrf/", views.csrf, name="csrf"),
    path("tournaments/", views.tournaments, name="tournaments"),
    path("fixtures/", views.fixtures, name="fixtures"),
    path("teams/", views.teams, name="teams"),
    path("gallery/", views.gallery, name="gallery"),
    path("announcements/", views.announcements, name="announcements"),
    path("registrations/", views.create_registration, name="create_registration"),
    path("contact-messages/", views.create_contact_message, name="create_contact_message"),
    path("tournaments/<uuid:tournament_id>/generate-fixtures/", views.generate_automated_fixtures, name="generate_fixtures"),
]
