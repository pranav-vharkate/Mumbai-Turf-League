"""Public JSON API and staff-only fixture generation for MTL."""
import json
import random
from datetime import timedelta

from django.contrib.admin.views.decorators import staff_member_required
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.views.decorators.http import require_GET, require_POST
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_exempt

from .models import Announcement, ContactMessage, Fixture, GalleryItem, Player, Team, Tournament


def _body(request):
    try:
        return json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return None


def _tournament_data(tournament):
    dates_str = f"{tournament.start_date.strftime('%B %d')} – {tournament.end_date.strftime('%B %d, %Y')}" if tournament.start_date and tournament.end_date else ""
    try:
        entry_fee_str = f"₹{int(tournament.entry_fee):,}"
    except (ValueError, TypeError):
        entry_fee_str = f"₹{tournament.entry_fee}"
    return {
        "id": str(tournament.tournament_id),
        "name": tournament.name,
        "format": tournament.format,
        "startDate": tournament.start_date.isoformat(),
        "endDate": tournament.end_date.isoformat(),
        "dates": dates_str,
        "location": tournament.location,
        "maxTeams": tournament.max_teams,
        "entryFee": entry_fee_str,
        "entryFeeAmount": str(tournament.entry_fee),
        "prizePool": tournament.prize_pool,
        "description": tournament.description,
        "status": tournament.status,
    }


def _fixture_data(fixture):
    return {"id": str(fixture.match_id), "tournamentId": str(fixture.tournament_id), "roundName": fixture.round_name,
            "team1": fixture.team1_name, "team2": fixture.team2_name, "score1": fixture.score1, "score2": fixture.score2,
            "date": fixture.match_date.isoformat(), "time": fixture.match_time.strftime("%H:%M"),
            "venue": fixture.venue, "status": fixture.status}


@require_GET
def health(request):
    return JsonResponse({"status": "ok", "service": "mtl-api"})


@ensure_csrf_cookie
@require_GET
def csrf(request):
    return JsonResponse({"message": "CSRF cookie set."})


@require_GET
def tournaments(request):
    return JsonResponse({"results": [_tournament_data(t) for t in Tournament.objects.all()]})


@require_GET
def fixtures(request):
    queryset = Fixture.objects.select_related("tournament").order_by("match_date", "match_time")
    if request.GET.get("tournament_id"):
        queryset = queryset.filter(tournament_id=request.GET["tournament_id"])
    return JsonResponse({"results": [_fixture_data(f) for f in queryset]})


@require_GET
def gallery(request):
    queryset = GalleryItem.objects.all().order_by("-created_at")
    category = request.GET.get("category")
    if category and category.lower() != "all":
        queryset = queryset.filter(category__iexact=category)
    results = [
        {
            "id": str(g.item_id),
            "title": g.title,
            "category": g.category,
            "imageUrl": g.image_url,
            "videoUrl": g.video_url,
            "tournamentId": str(g.tournament_id) if g.tournament_id else None,
        }
        for g in queryset
    ]
    return JsonResponse({"results": results})


@require_GET
def announcements(request):
    queryset = Announcement.objects.all()
    results = [
        {
            "id": str(a.announcement_id),
            "title": a.title,
            "content": a.content,
            "isPinned": a.is_pinned,
            "date": a.created_at.strftime("%b %d, %Y"),
            "tournamentId": str(a.tournament_id) if a.tournament_id else None,
        }
        for a in queryset
    ]
    return JsonResponse({"results": results})


@require_GET
def teams(request):
    queryset = Team.objects.prefetch_related("players").filter(status="Approved")
    results = []
    for team in queryset:
        results.append({"id": str(team.team_id), "tournamentId": str(team.tournament_id), "teamName": team.team_name,
                        "captainName": team.captain_name, "instaHandle": team.insta_handle or "", "players": [
                            {"name": p.name, "position": p.position, "jersey": p.jersey_no, "isCaptain": p.is_captain}
                            for p in team.players.all()]})
    return JsonResponse({"results": results})


@csrf_exempt
@require_POST
def create_registration(request):
    data = _body(request)
    required = ("tournamentId", "teamName", "captainName", "captainPhone")
    if not data or any(not str(data.get(key, "")).strip() for key in required):
        return JsonResponse({"error": "tournamentId, teamName, captainName and captainPhone are required."}, status=400)
    tournament = get_object_or_404(Tournament, pk=data["tournamentId"], status="Open")
    if Team.objects.filter(tournament=tournament, team_name__iexact=data["teamName"].strip()).exists():
        return JsonResponse({"error": "A team with this name is already registered for this tournament."}, status=409)
    if tournament.teams.count() >= tournament.max_teams:
        return JsonResponse({"error": "This tournament has reached its team limit."}, status=409)
    players = data.get("players", [])
    if not isinstance(players, list) or not players:
        return JsonResponse({"error": "Add at least one player to the team."}, status=400)
    valid_positions = {choice[0] for choice in Player.POSITION_CHOICES}
    cleaned_players = []
    for index, player in enumerate(players[:10]):
        name = str(player.get("name", "")).strip()
        if not name:
            continue
        try:
            jersey = int(player.get("jersey", index + 1))
        except (TypeError, ValueError):
            return JsonResponse({"error": "Each player jersey number must be a number."}, status=400)
        position = player.get("position", "Forward")
        if position not in valid_positions or not 1 <= jersey <= 99:
            return JsonResponse({"error": "Each player must have a valid position and jersey number (1–99)."}, status=400)
        cleaned_players.append((name, position, jersey, bool(player.get("isCaptain"))))
    if not cleaned_players:
        return JsonResponse({"error": "Add at least one valid player."}, status=400)
    sources = {choice[0] for choice in Team.SOURCE_CHOICES}
    source = data.get("source", "Other")
    with transaction.atomic():
        team = Team.objects.create(tournament=tournament, team_name=data["teamName"].strip(), captain_name=data["captainName"].strip(),
            captain_phone=data["captainPhone"].strip(), captain_email=data.get("captainEmail") or None,
            insta_handle=data.get("instaHandle") or None, source=source if source in sources else "Other")
        for name, position, jersey, is_captain in cleaned_players:
            Player.objects.create(team=team, name=name, position=position, jersey_no=jersey, is_captain=is_captain)
    return JsonResponse({"id": str(team.team_id), "status": team.status, "message": "Registration received."}, status=201)


@csrf_exempt
@require_POST
def create_contact_message(request):
    data = _body(request)
    if not data or not all(str(data.get(field, "")).strip() for field in ("name", "email", "message")):
        return JsonResponse({"error": "name, email and message are required."}, status=400)
    message = ContactMessage.objects.create(name=data["name"].strip(), email=data["email"].strip(),
        phone=str(data.get("phone", "")).strip(), subject=str(data.get("subject", "")).strip(), message=data["message"].strip())
    return JsonResponse({"id": message.pk, "message": "Message received."}, status=201)


@staff_member_required
@require_POST
def generate_automated_fixtures(request, tournament_id):
    data = _body(request) or {}
    tournament = get_object_or_404(Tournament, pk=tournament_id)
    fixture_format = data.get("format", tournament.format)
    approved_teams = list(tournament.teams.filter(status="Approved").values_list("team_name", flat=True))
    if len(approved_teams) < 2:
        return JsonResponse({"error": "At least 2 approved teams are required."}, status=400)
    random.shuffle(approved_teams)
    Fixture.objects.filter(tournament=tournament).delete()
    created = []
    def add(round_name, home, away, day):
        created.append(Fixture.objects.create(tournament=tournament, round_name=round_name, team1_name=home, team2_name=away,
            match_date=tournament.start_date + timedelta(days=day), match_time="19:00", venue=tournament.location))
    if fixture_format == "Knockout":
        for number, index in enumerate(range(0, len(approved_teams) - 1, 2), start=1):
            add(f"Round 1 - Match {number}", approved_teams[index], approved_teams[index + 1], number)
    elif fixture_format == "Group Stage":
        midpoint = len(approved_teams) // 2
        for label, group in (("A", approved_teams[:midpoint]), ("B", approved_teams[midpoint:])):
            for i, home in enumerate(group):
                for away in group[i + 1:]:
                    add(f"Group {label}", home, away, len(created) + 1)
    else:
        return JsonResponse({"error": "Unsupported fixture format."}, status=400)
    return JsonResponse({"message": "Fixtures generated.", "count": len(created), "results": [_fixture_data(f) for f in created]}, status=201)
