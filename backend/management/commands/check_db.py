from django.core.management.base import BaseCommand
from django.db import connection
from backend.models import Tournament, Team, Player, Fixture, ContactMessage, GalleryItem, Announcement
from django.contrib.auth import get_user_model

User = get_user_model()


class Command(BaseCommand):
    help = "Verifies MySQL database connection and displays table statistics"

    def handle(self, *args, **options):
        self.stdout.write("=" * 65)
        self.stdout.write(self.style.SUCCESS("  MUMBAI TURF LEAGUE (MTL) - DATABASE STATUS VERIFICATION"))
        self.stdout.write("=" * 65)

        # 1. Test raw connection
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT DATABASE(), VERSION();")
                db_name, db_ver = cursor.fetchone()
                cursor.execute("SHOW TABLES;")
                tables = [t[0] for t in cursor.fetchall()]

            self.stdout.write(self.style.SUCCESS(f"[OK] MySQL Connection: Active & Healthy"))
            self.stdout.write(f"     - Database Name:    {db_name}")
            self.stdout.write(f"     - MySQL Version:    {db_ver}")
            self.stdout.write(f"     - Total Tables:     {len(tables)}")
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"[FAILED] Database Connection Failed: {e}"))
            return

        # 2. Check table records
        self.stdout.write("\n" + self.style.NOTICE("Table Record Counts:"))
        models_to_check = [
            ("Tournaments", Tournament.objects.count()),
            ("Teams", Team.objects.count()),
            ("Players", Player.objects.count()),
            ("Fixtures / Matches", Fixture.objects.count()),
            ("Contact Messages", ContactMessage.objects.count()),
            ("Gallery Items", GalleryItem.objects.count()),
            ("Announcements", Announcement.objects.count()),
            ("Admin / Auth Users", User.objects.count()),
        ]

        for name, count in models_to_check:
            self.stdout.write(f"  * {name:<22}: {count} records")

        self.stdout.write("-" * 65)
        self.stdout.write(self.style.SUCCESS("[READY] Database is 100% connected and ready for submission!"))
        self.stdout.write("=" * 65)
