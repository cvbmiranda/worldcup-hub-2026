from io import StringIO
from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone
from tournament.models import Tournament, Group, Team, Player, TeamIntel, Match, Standing


class HealthCheckAndSeedTests(TestCase):
    def test_health_check_returns_ok_without_db_queries(self):
        with self.assertNumQueries(0):
            response = self.client.get("/api/health/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_seed_db_is_idempotent_without_force(self):
        tournament = Tournament.objects.create(name="Existing", year=2026)
        group = Group.objects.create(name="A", tournament=tournament)
        team = Team.objects.create(name="Brasil", group=group, strength=92.0)

        out = StringIO()
        call_command("seed_db", stdout=out)

        self.assertEqual(Team.objects.count(), 1)
        self.assertTrue(Team.objects.filter(id=team.id).exists())
        self.assertIn("já populado", out.getvalue())

    def test_seed_tactical_data_is_idempotent_without_force(self):
        tournament = Tournament.objects.create(name="Existing", year=2026)
        group = Group.objects.create(name="A", tournament=tournament)
        team = Team.objects.create(name="Brasil", group=group, strength=92.0)
        player = Player.objects.create(
            team=team, name="Custom Player", position="FWD", number=9
        )

        out = StringIO()
        call_command("seed_tactical_data", stdout=out)

        self.assertEqual(Player.objects.count(), 1)
        self.assertTrue(Player.objects.filter(id=player.id).exists())
        self.assertIn("já populados", out.getvalue())

    def test_seed_tactical_data_force_recreates_records(self):
        tournament = Tournament.objects.create(name="Existing", year=2026)
        group = Group.objects.create(name="A", tournament=tournament)
        team = Team.objects.create(name="Brasil", group=group, strength=92.0)
        Player.objects.create(
            team=team, name="Old Player", position="FWD", number=99
        )

        out = StringIO()
        call_command("seed_tactical_data", force=True, stdout=out)

        self.assertFalse(Player.objects.filter(name="Old Player").exists())
        self.assertGreater(Player.objects.filter(team=team).count(), 1)
        self.assertTrue(TeamIntel.objects.filter(team=team).exists())

    def test_bulk_update_matches_updates_scores_and_standings(self):
        tournament = Tournament.objects.create(name="WorldCup", year=2026)
        group = Group.objects.create(name="A", tournament=tournament)
        t1 = Team.objects.create(name="Brasil", group=group, strength=92.0)
        t2 = Team.objects.create(name="Marrocos", group=group, strength=83.0)
        Standing.objects.create(team=t1, group=group)
        Standing.objects.create(team=t2, group=group)
        match = Match.objects.create(
            team1=t1,
            team2=t2,
            group=group,
            stage=Match.Stage.GROUP,
            match_date_utc=timezone.now(),
        )

        response = self.client.patch(
            "/api/matches/bulk-update/",
            data={"matches": [{"id": match.id, "score1": 2, "score2": 1}]},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok", "updated": 1})

        match.refresh_from_db()
        self.assertEqual(match.score1, 2)
        self.assertEqual(match.score2, 1)
        self.assertTrue(match.played)
        self.assertEqual(Standing.objects.get(team=t1).points, 3)
        self.assertEqual(Standing.objects.get(team=t2).points, 0)
