from django.urls import path
from .views import (
    health_check,
    GroupListView, TeamListView, TeamDetailView, PlayerListView,
    GenerateTeamIntelView, TacticalHubView,
    MatchListView, MatchUpdateView, MatchBulkUpdateView,
    GenerateKnockoutView, SimulateKnockoutView
)

urlpatterns = [
    path('health/', health_check, name='health-check'),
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