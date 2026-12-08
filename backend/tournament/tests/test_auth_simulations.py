from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from tournament.models import Tournament, Group, Team, Match, SavedSimulation

User = get_user_model()


class AuthAndSimulationsTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.tournament = Tournament.objects.create(name="WorldCup", year=2026)
        self.group = Group.objects.create(name="C", tournament=self.tournament)
        self.brazil = Team.objects.create(name="Brasil", group=self.group, strength=90.0)
        self.morocco = Team.objects.create(name="Marrocos", group=self.group, strength=87.0)
        self.match = Match.objects.create(
            team1=self.brazil,
            team2=self.morocco,
            score1=2,
            score2=1,
            stage=Match.Stage.FINAL,
            played=True,
            match_date_utc=timezone.now(),
        )

    def _register_and_auth(self, username="caio", email="caio@example.com", password="Password123!"):
        response = self.client.post(
            "/api/auth/register/",
            {"username": username, "email": email, "password": password},
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        return response.data

    def test_register_returns_tokens_and_validates_duplicates(self):
        data = self._register_and_auth()
        self.assertIn("access", data)
        self.assertIn("refresh", data)
        self.assertEqual(data["user"]["username"], "caio")
        self.assertEqual(data["user"]["email"], "caio@example.com")

        # Duplicate username/email rejected
        dup_resp = self.client.post(
            "/api/auth/register/",
            {"username": "caio", "email": "other@example.com", "password": "Password123!"},
            format="json",
        )
        self.assertEqual(dup_resp.status_code, 400)

        # Short password rejected
        short_pw = self.client.post(
            "/api/auth/register/",
            {"username": "novo", "email": "novo@example.com", "password": "123"},
            format="json",
        )
        self.assertEqual(short_pw.status_code, 400)

    def test_login_with_username_and_email_and_refresh(self):
        self._register_and_auth()

        # Login with username
        res_user = self.client.post(
            "/api/auth/login/",
            {"username": "caio", "password": "Password123!"},
            format="json",
        )
        self.assertEqual(res_user.status_code, 200)
        self.assertIn("access", res_user.data)
        self.assertIn("refresh", res_user.data)

        # Login with email
        res_email = self.client.post(
            "/api/auth/login/",
            {"email": "caio@example.com", "password": "Password123!"},
            format="json",
        )
        self.assertEqual(res_email.status_code, 200)
        self.assertEqual(res_email.data["user"]["username"], "caio")

        # Invalid password
        res_bad = self.client.post(
            "/api/auth/login/",
            {"username": "caio", "password": "wrongpassword"},
            format="json",
        )
        self.assertEqual(res_bad.status_code, 401)

        # Refresh token
        res_refresh = self.client.post(
            "/api/auth/refresh/",
            {"refresh": res_email.data["refresh"]},
            format="json",
        )
        self.assertEqual(res_refresh.status_code, 200)
        self.assertIn("access", res_refresh.data)

    def test_me_endpoint_requires_authentication(self):
        unauth = self.client.get("/api/auth/me/")
        self.assertEqual(unauth.status_code, 401)

        auth_data = self._register_and_auth()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {auth_data['access']}")
        me_resp = self.client.get("/api/auth/me/")
        self.assertEqual(me_resp.status_code, 200)
        self.assertEqual(me_resp.data["username"], "caio")
        self.assertEqual(me_resp.data["email"], "caio@example.com")

    def test_create_list_and_snapshot_simulations_authenticated(self):
        # Unauthenticated blocked
        self.assertEqual(self.client.get("/api/simulations/").status_code, 401)
        self.assertEqual(
            self.client.post("/api/simulations/", {"title": "Teste"}, format="json").status_code,
            401,
        )

        auth_data = self._register_and_auth()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {auth_data['access']}")

        # Create without payload -> auto-captures DB snapshot + champion/runner-up
        create_auto = self.client.post(
            "/api/simulations/",
            {"title": "Palpite Automático"},
            format="json",
        )
        self.assertEqual(create_auto.status_code, 201)
        self.assertEqual(len(create_auto.data["share_code"]), 8)
        self.assertEqual(create_auto.data["champion_name"], "Brasil")
        self.assertEqual(create_auto.data["runner_up_name"], "Marrocos")
        self.assertIn("matches", create_auto.data["payload"])

        # Create with explicit payload
        create_custom = self.client.post(
            "/api/simulations/",
            {
                "title": "Palpite Customizado",
                "champion_name": "Espanha",
                "runner_up_name": "Argentina",
                "payload": {"matches": [{"id": 1, "score1": 3, "score2": 1}]},
                "is_public": True,
            },
            format="json",
        )
        self.assertEqual(create_custom.status_code, 201)

        # List ordered newest first
        list_resp = self.client.get("/api/simulations/")
        self.assertEqual(list_resp.status_code, 200)
        self.assertEqual(len(list_resp.data), 2)
        self.assertEqual(list_resp.data[0]["title"], "Palpite Customizado")
        self.assertEqual(list_resp.data[1]["title"], "Palpite Automático")

    def test_public_read_private_visibility_and_delete_permissions(self):
        owner_auth = self._register_and_auth("owner", "owner@example.com", "Password123!")
        other_auth = self._register_and_auth("other", "other@example.com", "Password123!")

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {owner_auth['access']}")
        pub_sim = self.client.post(
            "/api/simulations/",
            {"title": "Pública", "is_public": True, "payload": {"scores": []}},
            format="json",
        ).data
        priv_sim = self.client.post(
            "/api/simulations/",
            {"title": "Privada", "is_public": False, "payload": {"scores": []}},
            format="json",
        ).data

        # Anonymous can read public, gets 404 on private
        self.client.credentials()
        self.assertEqual(
            self.client.get(f"/api/simulations/{pub_sim['share_code']}/").status_code,
            200,
        )
        self.assertEqual(
            self.client.get(f"/api/simulations/{priv_sim['share_code']}/").status_code,
            404,
        )
        # Anonymous cannot delete
        self.assertEqual(
            self.client.delete(f"/api/simulations/{pub_sim['share_code']}/").status_code,
            401,
        )

        # Another authenticated user gets 403 on delete and 404 on private read
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {other_auth['access']}")
        self.assertEqual(
            self.client.get(f"/api/simulations/{priv_sim['share_code']}/").status_code,
            404,
        )
        self.assertEqual(
            self.client.delete(f"/api/simulations/{pub_sim['share_code']}/").status_code,
            403,
        )

        # Owner can read private and delete own simulation
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {owner_auth['access']}")
        self.assertEqual(
            self.client.get(f"/api/simulations/{priv_sim['share_code']}/").status_code,
            200,
        )
        self.assertEqual(
            self.client.delete(f"/api/simulations/{pub_sim['share_code']}/").status_code,
            204,
        )
        self.assertFalse(
            SavedSimulation.objects.filter(share_code=pub_sim["share_code"]).exists()
        )

    def test_public_visitor_routes_work_without_token(self):
        self.client.credentials()
        for url in ["/api/health/", "/api/groups/", "/api/matches/", "/api/tactical-hub/"]:
            resp = self.client.get(url)
            self.assertEqual(resp.status_code, 200, f"Falha na rota pública {url}")
