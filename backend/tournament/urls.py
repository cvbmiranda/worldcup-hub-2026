from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    health_check,
    GroupListView, TeamListView, TeamDetailView, PlayerListView,
    GenerateTeamIntelView, TacticalHubView,
    MatchListView, MatchUpdateView, MatchBulkUpdateView,
    GenerateKnockoutView, SimulateKnockoutView,
    RegisterView, LoginView, MeView,
    SimulationListCreateView, SimulationDetailView,
)

urlpatterns = [
    path('health/', health_check, name='health-check'),
    path('auth/register/', RegisterView.as_view(), name='auth-register'),
    path('auth/login/', LoginView.as_view(), name='auth-login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='auth-refresh'),
    path('auth/me/', MeView.as_view(), name='auth-me'),
    path('simulations/', SimulationListCreateView.as_view(), name='simulation-list-create'),
    path('simulations/<str:share_code>/', SimulationDetailView.as_view(), name='simulation-detail'),
    path('groups/', GroupListView.as_view(), name='group-list'),
    path('teams/', TeamListView.as_view(), name='team-list'),
    path('teams/<int:pk>/', TeamDetailView.as_view(), name='team-detail'),
    path('teams/<int:team_id>/players/', PlayerListView.as_view(), name='team-players'),
    path('teams/<int:team_id>/generate-intel/', GenerateTeamIntelView.as_view(), name='team-generate-intel'),
    path('tactical-hub/', TacticalHubView.as_view(), name='tactical-hub'),
    path('players/', PlayerListView.as_view(), name='player-list'),
    path('matches/', MatchListView.as_view(), name='match-list'),
    path('matches/bulk-update/', MatchBulkUpdateView.as_view(), name='match-bulk-update'),
    path('matches/<int:pk>/', MatchUpdateView.as_view(), name='match-update'),
    path('generate-knockout/', GenerateKnockoutView.as_view(), name='generate-knockout'),
    path('simulate-knockout/', SimulateKnockoutView.as_view(), name='simulate-knockout'),
]