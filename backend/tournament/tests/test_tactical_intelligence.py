from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from tournament.models import Tournament, Group, Team, Player, TeamIntel
from tournament.intelligence import generate_or_refresh_team_intel

class TacticalIntelligenceTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.tournament = Tournament.objects.create(name="WorldCup Hub", year=2026)
        self.group = Group.objects.create(name="C", tournament=self.tournament)
        self.team = Team.objects.create(
            name="Brasil",
            group=self.group,
            strength=92.0,
            flag_url="https://flagsapi.com/BR/flat/64.png"
        )
        self.player1 = Player.objects.create(
            team=self.team,
            name="Vinicius Junior",
            position=Player.Position.FORWARD,
            number=7,
            club="Real Madrid",
            age=25,
            is_captain=False,
            is_key_player=True,
            injury_status=Player.InjuryStatus.FIT
        )
        self.player2 = Player.objects.create(
            team=self.team,
            name="Danilo",
            position=Player.Position.DEFENDER,
            number=2,
            club="Juventus",
            age=34,
            is_captain=True,
            is_key_player=False,
            injury_status=Player.InjuryStatus.FIT
        )
        self.player3 = Player.objects.create(
            team=self.team,
            name="Neymar Jr",
            position=Player.Position.FORWARD,
            number=16,
            club="Santos",
            age=34,
            is_captain=False,
            is_key_player=True,
            injury_status=Player.InjuryStatus.DOUBT,
            injury_notes="Acompanhamento pós-lesão"
        )

    def test_player_creation_and_relations(self):
        self.assertEqual(self.team.players.count(), 3)
        captain = self.team.players.filter(is_captain=True).first()
        self.assertEqual(captain.name, "Danilo")

    def test_hybrid_intelligence_engine(self):
        intel = generate_or_refresh_team_intel(self.team)
        self.assertIsNotNone(intel)
        self.assertEqual(intel.coach, "Carlo Ancelotti")
        self.assertIn("Neymar Jr", intel.key_injuries_summary)
        self.assertIn("Vinicius Junior", intel.ai_analysis)
        self.assertIn("Danilo", intel.ai_analysis)

    def test_tactical_hub_api(self):
        generate_or_refresh_team_intel(self.team)
        response = self.client.get(reverse('tactical-hub'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], "Brasil")
        self.assertEqual(len(response.data[0]['players']), 3)
        self.assertEqual(response.data[0]['intel']['coach'], "Carlo Ancelotti")

    def test_team_detail_api(self):
        generate_or_refresh_team_intel(self.team)
        response = self.client.get(reverse('team-detail', kwargs={'pk': self.team.id}))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], "Brasil")
        self.assertEqual(response.data['group_name'], "C")
        self.assertEqual(len(response.data['players']), 3)

    def test_generate_intel_endpoint(self):
        url = reverse('team-generate-intel', kwargs={'team_id': self.team.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], "Brasil")
        self.assertIsNotNone(response.data['intel'])
        self.assertEqual(response.data['intel']['coach'], "Carlo Ancelotti")

    def test_team_players_api(self):
        url = reverse('team-players', kwargs={'team_id': self.team.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 3)
