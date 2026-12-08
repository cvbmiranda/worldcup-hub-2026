from django.db import transaction
from django.http import JsonResponse
from django.views.decorators.http import require_GET
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.shortcuts import get_object_or_404
from .models import Group, Team, Match, Player, TeamIntel, SavedSimulation
from .serializers import (
    GroupSerializer, TeamSerializer, MatchSerializer,
    PlayerSerializer, TeamDetailSerializer, TeamIntelSerializer,
    UserSummarySerializer, RegisterSerializer, LoginSerializer,
    SavedSimulationSerializer,
)
from .services import update_group_standings, calculate_group_positions, generate_knockout_stage
from .intelligence import generate_or_refresh_team_intel


@require_GET
def health_check(request):
    return JsonResponse({"status": "ok"}, status=200)

class GroupListView(generics.ListAPIView):
    queryset = Group.objects.all().order_by('name')
    serializer_class = GroupSerializer

class TeamListView(generics.ListAPIView):
    queryset = Team.objects.all().order_by('name')
    serializer_class = TeamSerializer

class TeamDetailView(generics.RetrieveAPIView):
    queryset = Team.objects.all()
    serializer_class = TeamDetailSerializer

class PlayerListView(generics.ListAPIView):
    serializer_class = PlayerSerializer

    def get_queryset(self):
        team_id = self.kwargs.get('team_id')
        if team_id:
            return Player.objects.filter(team_id=team_id).order_by('position', 'number', 'name')
        return Player.objects.all().order_by('team', 'position', 'number')

class GenerateTeamIntelView(APIView):
    """
    Aciona o motor híbrido de IA e Mídia para recalcular o panorama tático
    individualizado da federação.
    """
    def post(self, request, team_id):
        team = get_object_or_404(Team, id=team_id)
        try:
            intel = generate_or_refresh_team_intel(team)
            serializer = TeamDetailSerializer(team)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class TacticalHubView(APIView):
    """
    Retorna o panorama tático global com todas as federações, agrupadas e ranqueadas.
    """
    def get(self, request):
        teams = Team.objects.all().select_related('intel', 'group').prefetch_related('players')
        serializer = TeamDetailSerializer(teams, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class MatchListView(generics.ListAPIView):
    queryset = Match.objects.all().order_by('id')
    serializer_class = MatchSerializer

class MatchUpdateView(generics.UpdateAPIView):
    queryset = Match.objects.all()
    serializer_class = MatchSerializer

    def perform_update(self, serializer):
        # 1. Salva o novo placar e status da partida no banco
        match = serializer.save()
        
        # 2. Se a partida pertence à fase de grupos e foi concluída, roda o recálculo
        if match.group and match.played:
            update_group_standings(match.group.id)
            calculate_group_positions()
            
        # 3. Se a partida pertence ao mata-mata e foi concluída, avança o vencedor pelo slot exato
        if match.played and match.stage != Match.Stage.GROUP:
            winner = match.get_winner()
            if winner and hasattr(match, 'knockout') and match.knockout.next_match_id:
                next_match = Match.objects.get(id=match.knockout.next_match_id)
                prev_paths = list(
                    next_match.previous_matches.all().order_by('match_id')
                )
                if len(prev_paths) >= 1 and prev_paths[0].match_id == match.id:
                    next_match.team1 = winner
                elif len(prev_paths) >= 2 and prev_paths[1].match_id == match.id:
                    next_match.team2 = winner
                next_match.save(update_fields=['team1', 'team2'])

class GenerateKnockoutView(APIView):
    def post(self, request):
        try:
            matches = generate_knockout_stage()
            serializer = MatchSerializer(matches, many=True)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class SimulateKnockoutView(APIView):
    def post(self, request):
        try:
            from .services import simulate_knockout_stage
            simulate_knockout_stage()
            return Response({"status": "success"}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class MatchBulkUpdateView(APIView):
    """
    Atualiza múltiplos placares de partidas em uma única transação atômica,
    recalculando a tabela de classificação dos grupos afetados apenas uma vez.
    """
    def patch(self, request):
        items = request.data.get("matches", [])
        if not isinstance(items, list):
            return Response(
                {"error": "Campo 'matches' deve ser uma lista."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        affected_group_ids = set()
        updated_count = 0

        with transaction.atomic():
            match_ids = [item.get("id") for item in items if item.get("id") is not None]
            matches_map = {
                m.id: m for m in Match.objects.filter(id__in=match_ids).select_related("group")
            }

            to_update = []
            for item in items:
                match = matches_map.get(item.get("id"))
                if not match:
                    continue
                score1 = item.get("score1")
                score2 = item.get("score2")
                match.score1 = score1
                match.score2 = score2
                match.penalties_score1 = item.get("penalties_score1")
                match.penalties_score2 = item.get("penalties_score2")
                match.played = score1 is not None and score2 is not None
                to_update.append(match)
                if match.group_id:
                    affected_group_ids.add(match.group_id)

            if to_update:
                Match.objects.bulk_update(
                    to_update,
                    ["score1", "score2", "penalties_score1", "penalties_score2", "played"],
                )
                updated_count = len(to_update)

            for group_id in affected_group_ids:
                update_group_standings(group_id)

            if affected_group_ids:
                calculate_group_positions()

        return Response(
            {"status": "ok", "updated": updated_count},
            status=status.HTTP_200_OK,
        )


# =========================
# AUTHENTICATION (V3.0 JWT)
# =========================
class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserSummarySerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_401_UNAUTHORIZED)
        user = serializer.validated_data["user"]
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserSummarySerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSummarySerializer(request.user).data, status=status.HTTP_200_OK)


# =========================
# SAVED SIMULATIONS (V3.0)
# =========================
def _build_current_simulation_snapshot():
    all_matches = Match.objects.all().select_related(
        "team1", "team2", "team1__group", "team2__group", "team1__intel", "team2__intel"
    ).order_by("id")
    serialized_matches = MatchSerializer(all_matches, many=True).data

    champion_name = ""
    runner_up_name = ""
    final_match = next((m for m in all_matches if m.stage == Match.Stage.FINAL), None)
    if final_match and final_match.played and final_match.team1 and final_match.team2:
        winner = final_match.get_winner()
        if winner:
            champion_name = winner.name
            runner_up_name = (
                final_match.team2.name
                if winner.id == final_match.team1_id
                else final_match.team1.name
            )

    return {"matches": serialized_matches}, champion_name, runner_up_name


class SimulationListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        simulations = SavedSimulation.objects.filter(user=request.user).order_by("-created_at")
        serializer = SavedSimulationSerializer(simulations, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = SavedSimulationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        payload = serializer.validated_data.get("payload")
        champion_name = serializer.validated_data.get("champion_name", "")
        runner_up_name = serializer.validated_data.get("runner_up_name", "")

        if not payload:
            snapshot_payload, auto_champion, auto_runner_up = _build_current_simulation_snapshot()
            payload = snapshot_payload
            if not champion_name:
                champion_name = auto_champion
            if not runner_up_name:
                runner_up_name = auto_runner_up

        title = (serializer.validated_data.get("title") or "").strip() or "Meu Palpite Copa 26"
        is_public = serializer.validated_data.get("is_public", True)

        simulation = SavedSimulation.objects.create(
            user=request.user,
            title=title,
            champion_name=champion_name,
            runner_up_name=runner_up_name,
            payload=payload,
            is_public=is_public,
        )
        return Response(
            SavedSimulationSerializer(simulation).data,
            status=status.HTTP_201_CREATED,
        )


class SimulationDetailView(APIView):
    def get_permissions(self):
        if self.request.method == "DELETE":
            return [IsAuthenticated()]
        return [AllowAny()]

    def get(self, request, share_code):
        simulation = get_object_or_404(SavedSimulation, share_code=share_code)
        is_owner = request.user.is_authenticated and simulation.user_id == request.user.id
        if not simulation.is_public and not is_owner:
            return Response(
                {"detail": "Simulação não encontrada."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(SavedSimulationSerializer(simulation).data, status=status.HTTP_200_OK)

    def delete(self, request, share_code):
        simulation = get_object_or_404(SavedSimulation, share_code=share_code)
        if simulation.user_id != request.user.id:
            return Response(
                {"detail": "Você não tem permissão para excluir esta simulação."},
                status=status.HTTP_403_FORBIDDEN,
            )
        simulation.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)