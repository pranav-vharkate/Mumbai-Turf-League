# ==============================================================================
# MUMBAI TURF LEAGUE (MTL) - PYTHON DJANGO MODELS (backend/models.py)
# IEEE 830 Specification Database Entity Models
# ==============================================================================

from django.db import models
import uuid

class Tournament(models.Model):
    FORMAT_CHOICES = [
        ('Knockout', 'Knockout'),
        ('Group Stage', 'Group Stage'),
    ]
    STATUS_CHOICES = [
        ('Open', 'Open'),
        ('Ongoing', 'Ongoing'),
        ('Completed', 'Completed'),
    ]

    tournament_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    format = models.CharField(max_length=50, choices=FORMAT_CHOICES, default='Knockout')
    start_date = models.DateField()
    end_date = models.DateField()
    location = models.CharField(max_length=255, default='Goregaon Turf Arena, Mumbai')
    entry_fee = models.DecimalField(max_digits=10, decimal_places=2)
    prize_pool = models.TextField(help_text="Breakdown of prizes for 1st, 2nd, 3rd places")
    max_teams = models.PositiveSmallIntegerField(default=16)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Open')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.format})"


class Team(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
    ]
    SOURCE_CHOICES = [
        ('Instagram', 'Instagram'),
        ('Friends / Word of Mouth', 'Friends / Word of Mouth'),
        ('Turf Banner', 'Turf Banner'),
        ('WhatsApp', 'WhatsApp'),
        ('Google Search', 'Google Search'),
        ('Other', 'Other'),
    ]

    team_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tournament = models.ForeignKey(Tournament, on_delete=models.CASCADE, related_name='teams')
    team_name = models.CharField(max_length=150)
    captain_name = models.CharField(max_length=150)
    captain_phone = models.CharField(max_length=20)
    captain_email = models.EmailField(blank=True, null=True)
    insta_handle = models.CharField(max_length=100, blank=True, null=True)
    source = models.CharField(max_length=50, choices=SOURCE_CHOICES, default='Instagram')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    submitted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.team_name} - Captain: {self.captain_name}"


class Player(models.Model):
    POSITION_CHOICES = [
        ('Forward', 'Forward'),
        ('Midfielder', 'Midfielder'),
        ('Defender', 'Defender'),
        ('Goalkeeper', 'Goalkeeper'),
    ]

    player_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='players')
    name = models.CharField(max_length=150)
    position = models.CharField(max_length=50, choices=POSITION_CHOICES)
    jersey_no = models.IntegerField(default=1)
    is_captain = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.name} (#{self.jersey_no} - {self.position})"


class Fixture(models.Model):
    MATCH_STATUS = [
        ('Upcoming', 'Upcoming'),
        ('Live', 'Live'),
        ('Finished', 'Finished'),
    ]

    match_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tournament = models.ForeignKey(Tournament, on_delete=models.CASCADE, related_name='fixtures')
    round_name = models.CharField(max_length=100, help_text="e.g. Quarter-Final 1, Group A Match")
    team1_name = models.CharField(max_length=150)
    team2_name = models.CharField(max_length=150)
    score1 = models.IntegerField(default=0)
    score2 = models.IntegerField(default=0)
    match_date = models.DateField()
    match_time = models.TimeField()
    venue = models.CharField(max_length=255)
    status = models.CharField(max_length=20, choices=MATCH_STATUS, default='Upcoming')

    def __str__(self):
        return f"{self.round_name}: {self.team1_name} vs {self.team2_name}"


class ContactMessage(models.Model):
    """Messages sent from the public contact form."""
    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True)
    subject = models.CharField(max_length=200, blank=True)
    message = models.TextField()
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name}: {self.subject or 'Contact message'}"


class GalleryItem(models.Model):
    CATEGORY_CHOICES = [
        ('Highlights', 'Highlights'),
        ('Match Photos', 'Match Photos'),
        ('Awards', 'Awards'),
        ('Videos', 'Videos'),
    ]

    item_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tournament = models.ForeignKey(Tournament, on_delete=models.SET_NULL, null=True, blank=True, related_name='gallery_items')
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='Highlights')
    image_url = models.CharField(max_length=500, blank=True)
    video_url = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.category})"


class Announcement(models.Model):
    announcement_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tournament = models.ForeignKey(Tournament, on_delete=models.SET_NULL, null=True, blank=True, related_name='announcements')
    title = models.CharField(max_length=200)
    content = models.TextField()
    is_pinned = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-is_pinned', '-created_at']

    def __str__(self):
        return self.title
