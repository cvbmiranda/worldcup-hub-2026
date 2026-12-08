from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Team, Group, Match, Player, TeamIntel, SavedSimulation

User = get_user_model()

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


class UserSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)

    def validate_username(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Nome de usuário inválido.")
        if User.objects.filter(username__iexact=cleaned).exists():
            raise serializers.ValidationError("Este nome de usuário já está em uso.")
        return cleaned

    def validate_email(self, value):
        cleaned = value.strip().lower()
        if User.objects.filter(email__iexact=cleaned).exists():
            raise serializers.ValidationError("Este e-mail já está cadastrado.")
        return cleaned

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
        )


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        identifier = (attrs.get('username') or attrs.get('email') or '').strip()
        password = attrs.get('password') or ''

        if not identifier or not password:
            raise serializers.ValidationError(
                {"detail": "Informe usuário/e-mail e senha."}
            )

        user = (
            User.objects.filter(email__iexact=identifier).first()
            or User.objects.filter(username__iexact=identifier).first()
        )
        if not user or not user.check_password(password) or not user.is_active:
            raise serializers.ValidationError(
                {"detail": "Credenciais inválidas."}
            )

        attrs['user'] = user
        return attrs


class SavedSimulationSerializer(serializers.ModelSerializer):
    owner_username = serializers.CharField(source='user.username', read_only=True)
    title = serializers.CharField(max_length=120, required=False, default="Meu Palpite Copa 26")
    payload = serializers.JSONField(required=False)

    class Meta:
        model = SavedSimulation
        fields = [
            'id',
            'share_code',
            'owner_username',
            'title',
            'champion_name',
            'runner_up_name',
            'payload',
            'is_public',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'share_code', 'owner_username', 'created_at', 'updated_at']