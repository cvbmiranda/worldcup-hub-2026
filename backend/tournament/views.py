from django.db import transaction
from django.http import JsonResponse
from django.views.decorators.http import require_GET
from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from .models import Group, Team, Match, Player, TeamIntel
from .serializers import (
    GroupSerializer, TeamSerializer, MatchSerializer, 
    PlayerSerializer, TeamDetailSerializer, TeamIntelSerializer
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
            
        # 3. Se a partida pertence ao mata-mata e foi concluída, avança o vencedor
        if match.played and match.stage != Match.Stage.GROUP:
            winner = match.get_winner()
            if winner:
                # Checa se esta partida tem um caminho para a próxima fase
                if hasattr(match, 'knockout') and match.knockout.next_match:
                    next_match = match.knockout.next_match
                    
                    if next_match.team1 != winner and next_match.team2 != winner:
                        if next_match.team1 is None:
                            next_match.team1 = winner
                        elif next_match.team2 is None:
                            next_match.team2 = winner
                        else:
                            prev_matches = list(next_match.previous_matches.all().order_by('id'))
                            if len(prev_matches) > 0 and prev_matches[0].match.id == match.id:
                                next_match.team1 = winner
                            elif len(prev_matches) > 1 and prev_matches[1].match.id == match.id:
                                next_match.team2 = winner
                                
                        next_match.save()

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