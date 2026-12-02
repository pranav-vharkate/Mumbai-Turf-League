# Generated initial schema for the MTL service.
import uuid
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="Tournament",
            fields=[
                ("tournament_id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("name", models.CharField(max_length=200)),
                ("format", models.CharField(choices=[("Knockout", "Knockout"), ("Group Stage", "Group Stage")], default="Knockout", max_length=50)),
                ("start_date", models.DateField()), ("end_date", models.DateField()),
                ("location", models.CharField(default="Goregaon Turf Arena, Mumbai", max_length=255)),
                ("entry_fee", models.DecimalField(decimal_places=2, max_digits=10)),
                ("prize_pool", models.TextField(help_text="Breakdown of prizes for 1st, 2nd, 3rd places")),
                ("max_teams", models.PositiveSmallIntegerField(default=16)), ("description", models.TextField(blank=True)),
                ("status", models.CharField(choices=[("Open", "Open"), ("Ongoing", "Ongoing"), ("Completed", "Completed")], default="Open", max_length=20)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
        ),
        migrations.CreateModel(
            name="ContactMessage",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=150)), ("email", models.EmailField(max_length=254)),
                ("phone", models.CharField(blank=True, max_length=20)), ("subject", models.CharField(blank=True, max_length=200)),
                ("message", models.TextField()), ("is_resolved", models.BooleanField(default=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ], options={"ordering": ["-created_at"]},
        ),
        migrations.CreateModel(
            name="Team",
            fields=[
                ("team_id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("team_name", models.CharField(max_length=150)), ("captain_name", models.CharField(max_length=150)),
                ("captain_phone", models.CharField(max_length=20)), ("captain_email", models.EmailField(blank=True, max_length=254, null=True)),
                ("insta_handle", models.CharField(blank=True, max_length=100, null=True)),
                ("source", models.CharField(choices=[("Instagram", "Instagram"), ("Friends / Word of Mouth", "Friends / Word of Mouth"), ("Turf Banner", "Turf Banner"), ("WhatsApp", "WhatsApp"), ("Google Search", "Google Search"), ("Other", "Other")], default="Instagram", max_length=50)),
                ("status", models.CharField(choices=[("Pending", "Pending"), ("Approved", "Approved"), ("Rejected", "Rejected")], default="Pending", max_length=20)),
                ("submitted_at", models.DateTimeField(auto_now_add=True)),
                ("tournament", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="teams", to="backend.tournament")),
            ],
        ),
        migrations.CreateModel(
            name="Player",
            fields=[
                ("player_id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("name", models.CharField(max_length=150)),
                ("position", models.CharField(choices=[("Forward", "Forward"), ("Midfielder", "Midfielder"), ("Defender", "Defender"), ("Goalkeeper", "Goalkeeper")], max_length=50)),
                ("jersey_no", models.IntegerField(default=1)), ("is_captain", models.BooleanField(default=False)),
                ("team", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="players", to="backend.team")),
            ],
        ),
        migrations.CreateModel(
            name="Fixture",
            fields=[
                ("match_id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("round_name", models.CharField(help_text="e.g. Quarter-Final 1, Group A Match", max_length=100)),
                ("team1_name", models.CharField(max_length=150)), ("team2_name", models.CharField(max_length=150)),
                ("score1", models.IntegerField(default=0)), ("score2", models.IntegerField(default=0)),
                ("match_date", models.DateField()), ("match_time", models.TimeField()), ("venue", models.CharField(max_length=255)),
                ("status", models.CharField(choices=[("Upcoming", "Upcoming"), ("Live", "Live"), ("Finished", "Finished")], default="Upcoming", max_length=20)),
                ("tournament", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="fixtures", to="backend.tournament")),
            ],
        ),
    ]
