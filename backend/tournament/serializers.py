from rest_framework import serializers
from .models import Team, Group, Match, Player, TeamIntel

class PlayerSerializer(serializers.ModelSerializer):
    position_display = serializers.CharField(source='get_position_display', read_only=True)
    injury_status_display = serializers.CharField(source='get_injury_status_display', read_only=True)

    class Meta:
        model = Player
        fields = [
            'id', 'name', 'position', 'position_display', 'number', 
            'club', 'age', 'is_captain', 'is_key_player', 
            'photo_url', 'injury_status', 'injury_status_display', 'injury_notes'
        ]

class TeamIntelSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeamIntel
        fields = [
            'id', 'coach', 'formation', 'fifa_ranking', 'recent_form', 
            'tactical_style', 'strengths', 'weaknesses', 'key_injuries_summary', 
            'media_sentiment', 'media_sources', 'press_summary', 'ai_analysis', 'last_updated'
        ]

class TeamSerializer(serializers.ModelSerializer):
    group_name = serializers.CharField(source='group.name', read_only=True)
    intel = TeamIntelSerializer(read_only=True)

    class Meta:
        model = Team
        fields = ['id', 'name', 'strength', 'flag_url', 'group', 'group_name', 'intel']

class TeamDetailSerializer(serializers.ModelSerializer):
    group_name = serializers.CharField(source='group.name', read_only=True)
    players = PlayerSerializer(many=True, read_only=True)
    intel = TeamIntelSerializer(read_only=True)

    class Meta:
        model = Team
        fields = ['id', 'name', 'strength', 'flag_url', 'group', 'group_name', 'intel', 'players']

class GroupSerializer(serializers.ModelSerializer):
    # Isso aqui é a mágica: ele já vai embutir os times dentro de cada grupo no JSON!
    teams = TeamSerializer(many=True, read_only=True) 

    class Meta:
        model = Group
        fields = ['id', 'name', 'teams']

class MatchSerializer(serializers.ModelSerializer):
    # O Pulo do Gato: Embutir os dados completos dos times na partida
    team1 = TeamSerializer(read_only=True)
    team2 = TeamSerializer(read_only=True)

    class Meta:
        model = Match
        # Escolhemos exatamente os campos que o Lance! usa na interface deles
        fields = [
            'id', 'official_id', 'round_number', 'team1', 'team2', 
            'score1', 'score2', 'penalties_score1', 'penalties_score2', 
            'match_date_utc', 'stadium_name', 'stage', 'group', 'played'
        ]