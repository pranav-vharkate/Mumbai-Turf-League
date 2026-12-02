import datetime
from django.core.management.base import BaseCommand
from backend.models import Tournament, Team, Player, Fixture, ContactMessage, GalleryItem, Announcement


class Command(BaseCommand):
    help = "Seeds initial database records for Mumbai Turf League (MTL)"

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("Seeding database with MTL initial data..."))

        # 1. Seed Tournaments
        t1, _ = Tournament.objects.get_or_create(
            name="MTL Premier League S3",
            defaults={
                "format": "Group Stage",
                "start_date": datetime.date(2026, 7, 5),
                "end_date": datetime.date(2026, 8, 10),
                "location": "Goregaon Turf Arena, Mumbai",
                "entry_fee": 4000.00,
                "prize_pool": "1st: ₹10,000 & Trophy | 2nd: ₹7,000 | 3rd: ₹4,500",
                "max_teams": 24,
                "description": "The flagship summer championship featuring top turf teams across Mumbai.",
                "status": "Open",
            }
        )

        t2, _ = Tournament.objects.get_or_create(
            name="MTL Knockout Cup 2026",
            defaults={
                "format": "Knockout",
                "start_date": datetime.date(2026, 4, 14),
                "end_date": datetime.date(2026, 4, 22),
                "location": "Andheri Sports Complex, Mumbai",
                "entry_fee": 1500.00,
                "prize_pool": "1st: ₹4,500 & Trophy | 2nd: ₹3,500 | 3rd: ₹2,500",
                "max_teams": 16,
                "description": "High-intensity 5-a-side knockouts under floodlights.",
                "status": "Open",
            }
        )

        t3, _ = Tournament.objects.get_or_create(
            name="MTL Night Blitz 2025",
            defaults={
                "format": "Knockout",
                "start_date": datetime.date(2025, 9, 15),
                "end_date": datetime.date(2025, 9, 20),
                "location": "Powai Turf Ground, Mumbai",
                "entry_fee": 2000.00,
                "prize_pool": "1st: ₹6,000 & Trophy | 2nd: ₹4,000",
                "max_teams": 8,
                "description": "Late night turf tournament champion showdown.",
                "status": "Completed",
            }
        )
        self.stdout.write(self.style.SUCCESS("Tournaments seeded."))

        # 3. Seed Teams and Players
        teams_data = [
            {
                "tournament": t1,
                "team_name": "FC Bandra",
                "captain_name": "Aadesh Sonawane",
                "captain_phone": "+91 98765 43210",
                "captain_email": "aadesh@bandrafc.com",
                "insta_handle": "@bandra_fc_official",
                "source": "Instagram",
                "status": "Approved",
                "players": [
                    ("Aadesh Sonawane", "Forward", 10, True),
                    ("Rohan Sharma", "Midfielder", 7, False),
                    ("Vikram Patel", "Defender", 4, False),
                    ("Sameer Khan", "Goalkeeper", 1, False),
                    ("Karan Malhotra", "Forward", 9, False),
                    ("Sahil Gupta", "Midfielder", 8, False),
                ],
            },
            {
                "tournament": t1,
                "team_name": "Powai United",
                "captain_name": "Rahul Verma",
                "captain_phone": "+91 98200 11223",
                "captain_email": "rahul@powaiunited.com",
                "insta_handle": "@powai_united",
                "source": "Friends / Word of Mouth",
                "status": "Approved",
                "players": [
                    ("Rahul Verma", "Midfielder", 8, True),
                    ("Aditya Singh", "Forward", 11, False),
                    ("Varun Nair", "Defender", 5, False),
                    ("Suraj Mehta", "Goalkeeper", 1, False),
                    ("Anish Deshmukh", "Defender", 3, False),
                ],
            },
            {
                "tournament": t1,
                "team_name": "Andheri Strikers",
                "captain_name": "Ketan Josh",
                "captain_phone": "+91 99300 44556",
                "captain_email": "ketan@strikers.in",
                "insta_handle": "@andheri_strikers",
                "source": "WhatsApp",
                "status": "Approved",
                "players": [
                    ("Ketan Josh", "Forward", 9, True),
                    ("Nikhil Rane", "Midfielder", 6, False),
                    ("Pranav Joshi", "Defender", 2, False),
                    ("Yash Roy", "Goalkeeper", 12, False),
                ],
            },
            {
                "tournament": t1,
                "team_name": "Juhu Strikers",
                "captain_name": "Tanmay More",
                "captain_phone": "+91 98199 88776",
                "captain_email": "tanmay@juhu.com",
                "insta_handle": "@juhu_strikers_fc",
                "source": "Turf Banner",
                "status": "Approved",
                "players": [
                    ("Tanmay More", "Forward", 7, True),
                    ("Harsh Shah", "Midfielder", 10, False),
                    ("Devendra Patil", "Defender", 15, False),
                    ("Chetan Mane", "Goalkeeper", 1, False),
                ],
            },
        ]

        for item in teams_data:
            players_list = item.pop("players")
            team, created = Team.objects.get_or_create(
                tournament=item["tournament"],
                team_name=item["team_name"],
                defaults=item
            )
            if created:
                for p_name, p_pos, p_jersey, p_is_cap in players_list:
                    Player.objects.create(
                        team=team,
                        name=p_name,
                        position=p_pos,
                        jersey_no=p_jersey,
                        is_captain=p_is_cap
                    )

        self.stdout.write(self.style.SUCCESS("Teams & players seeded."))

        # 4. Seed Fixtures
        fixtures_data = [
            {
                "tournament": t1,
                "round_name": "Quarter-Final 1",
                "team1_name": "FC Bandra",
                "team2_name": "Powai United",
                "score1": 3,
                "score2": 2,
                "match_date": datetime.date(2026, 4, 14),
                "match_time": datetime.time(18, 0),
                "venue": "Andheri Sports Complex - Turf 1",
                "status": "Finished",
            },
            {
                "tournament": t1,
                "round_name": "Quarter-Final 2",
                "team1_name": "Andheri Strikers",
                "team2_name": "Juhu Strikers",
                "score1": 1,
                "score2": 0,
                "match_date": datetime.date(2026, 4, 14),
                "match_time": datetime.time(19, 15),
                "venue": "Andheri Sports Complex - Turf 2",
                "status": "Finished",
            },
            {
                "tournament": t1,
                "round_name": "Semi-Final",
                "team1_name": "FC Bandra",
                "team2_name": "Andheri Strikers",
                "score1": 0,
                "score2": 0,
                "match_date": datetime.date(2026, 4, 20),
                "match_time": datetime.time(20, 0),
                "venue": "Andheri Sports Complex - Main Turf",
                "status": "Upcoming",
            },
        ]

        for fix in fixtures_data:
            Fixture.objects.get_or_create(
                tournament=fix["tournament"],
                round_name=fix["round_name"],
                team1_name=fix["team1_name"],
                team2_name=fix["team2_name"],
                defaults=fix
            )

        self.stdout.write(self.style.SUCCESS("Fixtures seeded."))

        # 5. Seed Gallery Items
        gallery_data = [
            {
                "title": "MTL Season 2 Champions Celebration",
                "category": "Highlights",
                "image_url": "../images/gallery/img1.png",
                "video_url": "",
                "tournament": t1,
            },
            {
                "title": "FC Bandra vs Powai United Final Action",
                "category": "Match Photos",
                "image_url": "../images/gallery/mtl_kc_img1.png",
                "video_url": "",
                "tournament": t1,
            },
            {
                "title": "Golden Boot Winner Presentation",
                "category": "Awards",
                "image_url": "../images/gallery/mtl_kc_img3.png",
                "video_url": "",
                "tournament": t1,
            },
            {
                "title": "Season 2 Goal of the Tournament",
                "category": "Videos",
                "image_url": "../images/gallery/new_mtl_kc_img3.png",
                "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ",
                "tournament": t1,
            },
        ]

        for g in gallery_data:
            GalleryItem.objects.get_or_create(
                title=g["title"],
                defaults=g
            )

        self.stdout.write(self.style.SUCCESS("Gallery items seeded."))

        # 6. Seed Announcements
        Announcement.objects.get_or_create(
            title="Season 3 Registrations Now Open!",
            defaults={
                "content": "Registrations for MTL Premier League Season 3 are officially live. Early bird discounts valid till end of the month.",
                "is_pinned": True,
                "tournament": t1,
            }
        )
        Announcement.objects.get_or_create(
            title="New Turf Partnership in Andheri",
            defaults={
                "content": "MTL is proud to announce our partnership with Andheri Sports Complex for state-of-the-art FIFA-grade astro turf pitches.",
                "is_pinned": False,
                "tournament": t2,
            }
        )

        self.stdout.write(self.style.SUCCESS("Announcements seeded."))
        self.stdout.write(self.style.SUCCESS("Database seeding completed successfully!"))
