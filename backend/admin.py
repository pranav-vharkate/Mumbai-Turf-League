from django.contrib import admin
from .models import Announcement, ContactMessage, Fixture, GalleryItem, Player, Team, Tournament


class PlayerInline(admin.TabularInline):
    model = Player
    extra = 0


@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display = ("team_name", "tournament", "captain_name", "captain_phone", "status", "submitted_at")
    list_filter = ("status", "tournament")
    search_fields = ("team_name", "captain_name", "captain_phone", "captain_email")
    list_select_related = ("tournament",)
    inlines = [PlayerInline]


@admin.register(Tournament)
class TournamentAdmin(admin.ModelAdmin):
    list_display = ("name", "format", "start_date", "end_date", "status")
    list_filter = ("format", "status")
    search_fields = ("name", "location")


@admin.register(Fixture)
class FixtureAdmin(admin.ModelAdmin):
    list_display = ("round_name", "tournament", "team1_name", "team2_name", "match_date", "status")
    list_filter = ("status", "tournament")
    list_select_related = ("tournament",)


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "subject", "created_at", "is_resolved")
    list_filter = ("is_resolved",)
    search_fields = ("name", "email", "subject", "message")


@admin.register(GalleryItem)
class GalleryItemAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "tournament", "created_at")
    list_filter = ("category", "tournament")
    search_fields = ("title", "tournament__name")


@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ("title", "tournament", "is_pinned", "created_at")
    list_filter = ("is_pinned", "tournament")
    search_fields = ("title", "content")
