from datetime import datetime, timezone as dt_timezone
import math
import random
from django.db import transaction
from .models import Group, Standing, Match


def _sample_poisson(lam: float) -> int:
    """Amostra inteira via distribuição de Poisson (algoritmo de Knuth)."""
    limit = math.exp(-lam)
    k = 0
    p = 1.0
    while p > limit:
        k += 1
        p *= random.random()
    return k - 1


def simulate_match_score(strength1: float, strength2: float) -> tuple[int, int]:
    """
    Simula um placar realista ponderado pela força (strength) das seleções
    usando gols esperados (xG) com distribuição de Poisson.
    """
    diff = (strength1 - strength2) / 14.0
    lambda1 = max(0.25, min(3.4, 1.25 * math.exp(diff * 0.55)))
    lambda2 = max(0.25, min(3.4, 1.25 * math.exp(-diff * 0.55)))
    return min(6, _sample_poisson(lambda1)), min(6, _sample_poisson(lambda2))


def simulate_penalty_shootout(strength1: float, strength2: float) -> tuple[int, int]:
    """
    Simula disputa de pênaltis realista (5 cobranças + alternadas se empatar),
    com leve vantagem para a seleção mais forte.
    """
    edge = max(-0.08, min(0.08, (strength1 - strength2) * 0.003))
    p1 = 0.76 + edge
    p2 = 0.76 - edge

    pen1 = sum(1 for _ in range(5) if random.random() < p1)
    pen2 = sum(1 for _ in range(5) if random.random() < p2)

    while pen1 == pen2:
        if random.random() < p1:
            pen1 += 1
        if random.random() < p2:
            pen2 += 1

    return pen1, pen2


def calculate_group_positions():
    """
    Garante que as posições (1º, 2º, 3º, 4º) de cada grupo estejam atualizadas
    em uma única operação em lote (evitando dezenas de commits individuais).
    """
    standings_by_group = {}
    all_standings = Standing.objects.all().order_by(
        'group_id', '-points', '-goal_diff', '-goals_for'
    )

    for standing in all_standings:
        standings_by_group.setdefault(standing.group_id, []).append(standing)

    to_update = []
    for group_standings in standings_by_group.values():
        for index, standing in enumerate(group_standings):
            new_pos = index + 1
            if standing.position != new_pos:
                standing.position = new_pos
                to_update.append(standing)

    if to_update:
        Standing.objects.bulk_update(to_update, ['position'])


def get_best_third_placed_teams(recalculate=True):
    """
    Filtra os 12 terceiros colocados e retorna os 8 melhores
    que avançam para os 16-avos de final.
    """
    if recalculate:
        calculate_group_positions()

    third_placed_teams = list(
        Standing.objects.filter(position=3).select_related('team')
    )

    third_placed_teams.sort(
        key=lambda x: (x.points, x.goal_diff, x.goals_for),
        reverse=True,
    )

    top_8 = third_placed_teams[:8]
    eliminated_4 = third_placed_teams[8:]

    return top_8, eliminated_4


def update_group_standings(group_id):
    """
    Recalcula os pontos e gols da tabela de classificação (Standing)
    de um grupo específico com base nas partidas jogadas (played=True).
    """
    with transaction.atomic():
        standings_map = {
            s.team_id: s for s in Standing.objects.filter(group_id=group_id)
        }

        for standing in standings_map.values():
            standing.points = 0
            standing.goals_for = 0
            standing.goals_against = 0
            standing.goal_diff = 0

        matches = Match.objects.filter(group_id=group_id, played=True)

        for match in matches:
            if match.score1 is None or match.score2 is None:
                continue

            st1 = standings_map.get(match.team1_id)
            st2 = standings_map.get(match.team2_id)
            if not st1 or not st2:
                continue

            st1.goals_for += match.score1
            st1.goals_against += match.score2
            st2.goals_for += match.score2
            st2.goals_against += match.score1

            if match.score1 > match.score2:
                st1.points += 3
            elif match.score1 < match.score2:
                st2.points += 3
            else:
                st1.points += 1
                st2.points += 1

        for standing in standings_map.values():
            standing.goal_diff = standing.goals_for - standing.goals_against

        if standings_map:
            Standing.objects.bulk_update(
                standings_map.values(),
                ['points', 'goals_for', 'goals_against', 'goal_diff'],
            )


def generate_knockout_stage():
    """
    Gera a árvore completa do mata-mata (31 partidas desde 16-avos até a Final)
    em uma única transação atômica.
    """
    from django.utils import timezone
    from .models import KnockoutPath

    with transaction.atomic():
        calculate_group_positions()

        winners = list(
            Standing.objects.filter(position=1)
            .select_related('team')
            .order_by('-points', '-goal_diff', '-goals_for')
        )
        runners_up = list(
            Standing.objects.filter(position=2)
            .select_related('team')
            .order_by('-points', '-goal_diff', '-goals_for')
        )
        top_8_thirds, _ = get_best_third_placed_teams(recalculate=False)

        if len(winners) != 12 or len(runners_up) != 12 or len(top_8_thirds) != 8:
            raise ValueError(
                "Dados insuficientes para gerar a fase de mata-mata. Faltam times nas classificações."
            )

        KnockoutPath.objects.all().delete()
        Match.objects.filter(
            stage__in=[
                Match.Stage.ROUND_32,
                Match.Stage.ROUND_16,
                Match.Stage.QUARTER,
                Match.Stage.SEMI,
                Match.Stage.FINAL,
            ]
        ).delete()

        # Calendário real do mata-mata da Copa 2026 (datas/horários em UTC -> exibidos em BRT no frontend)
        r32_schedule = [
            # 28/06 (1 jogo)
            (datetime(2026, 6, 28, 19, 0, tzinfo=dt_timezone.utc), 'SoFi Stadium, Los Angeles'),
            # 29/06 (3 jogos)
            (datetime(2026, 6, 29, 17, 0, tzinfo=dt_timezone.utc), 'NRG Stadium, Houston'),
            (datetime(2026, 6, 29, 20, 0, tzinfo=dt_timezone.utc), 'Gillette Stadium, Boston'),
            (datetime(2026, 6, 29, 23, 0, tzinfo=dt_timezone.utc), 'Estadio BBVA, Monterrey'),
            # 30/06 (3 jogos)
            (datetime(2026, 6, 30, 17, 0, tzinfo=dt_timezone.utc), 'AT&T Stadium, Dallas'),
            (datetime(2026, 6, 30, 20, 0, tzinfo=dt_timezone.utc), 'MetLife Stadium, New York/New Jersey'),
            (datetime(2026, 6, 30, 23, 0, tzinfo=dt_timezone.utc), 'Estadio Azteca, Mexico City'),
            # 01/07 (3 jogos)
            (datetime(2026, 7, 1, 16, 0, tzinfo=dt_timezone.utc), 'Mercedes-Benz Stadium, Atlanta'),
            (datetime(2026, 7, 1, 20, 0, tzinfo=dt_timezone.utc), 'Lumen Field, Seattle'),
            (datetime(2026, 7, 1, 23, 0, tzinfo=dt_timezone.utc), "Levi's Stadium, San Francisco"),
            # 02/07 (3 jogos)
            (datetime(2026, 7, 2, 17, 0, tzinfo=dt_timezone.utc), 'BMO Field, Toronto'),
            (datetime(2026, 7, 2, 20, 0, tzinfo=dt_timezone.utc), 'SoFi Stadium, Los Angeles'),
            (datetime(2026, 7, 2, 23, 0, tzinfo=dt_timezone.utc), 'BC Place, Vancouver'),
            # 03/07 (3 jogos)
            (datetime(2026, 7, 3, 17, 0, tzinfo=dt_timezone.utc), 'Hard Rock Stadium, Miami'),
            (datetime(2026, 7, 3, 20, 0, tzinfo=dt_timezone.utc), 'AT&T Stadium, Dallas'),
            (datetime(2026, 7, 3, 23, 0, tzinfo=dt_timezone.utc), 'Arrowhead Stadium, Kansas City'),
        ]

        r16_schedule = [
            (datetime(2026, 7, 4, 17, 0, tzinfo=dt_timezone.utc), 'NRG Stadium, Houston'),
            (datetime(2026, 7, 4, 21, 0, tzinfo=dt_timezone.utc), 'Lincoln Financial Field, Philadelphia'),
            (datetime(2026, 7, 5, 17, 0, tzinfo=dt_timezone.utc), 'MetLife Stadium, New York/New Jersey'),
            (datetime(2026, 7, 5, 21, 0, tzinfo=dt_timezone.utc), 'Estadio Azteca, Mexico City'),
            (datetime(2026, 7, 6, 17, 0, tzinfo=dt_timezone.utc), 'AT&T Stadium, Dallas'),
            (datetime(2026, 7, 6, 21, 0, tzinfo=dt_timezone.utc), 'Lumen Field, Seattle'),
            (datetime(2026, 7, 7, 17, 0, tzinfo=dt_timezone.utc), 'Mercedes-Benz Stadium, Atlanta'),
            (datetime(2026, 7, 7, 21, 0, tzinfo=dt_timezone.utc), 'BC Place, Vancouver'),
        ]

        qf_schedule = [
            (datetime(2026, 7, 9, 20, 0, tzinfo=dt_timezone.utc), 'Gillette Stadium, Boston'),
            (datetime(2026, 7, 10, 19, 0, tzinfo=dt_timezone.utc), 'SoFi Stadium, Los Angeles'),
            (datetime(2026, 7, 11, 17, 0, tzinfo=dt_timezone.utc), 'Hard Rock Stadium, Miami'),
            (datetime(2026, 7, 11, 21, 0, tzinfo=dt_timezone.utc), 'Arrowhead Stadium, Kansas City'),
        ]

        sf_schedule = [
            (datetime(2026, 7, 14, 19, 0, tzinfo=dt_timezone.utc), 'AT&T Stadium, Dallas'),
            (datetime(2026, 7, 15, 19, 0, tzinfo=dt_timezone.utc), 'Mercedes-Benz Stadium, Atlanta'),
        ]

        final_schedule = [
            (datetime(2026, 7, 19, 19, 0, tzinfo=dt_timezone.utc), 'MetLife Stadium, New York/New Jersey'),
        ]

        # 1. Criar os 16 jogos do ROUND_32
        r32_matches = []
        r32_pairings = (
            [(winners[i].team, top_8_thirds[7 - i].team) for i in range(8)]
            + [(winners[8 + i].team, runners_up[11 - i].team) for i in range(4)]
            + [(runners_up[i].team, runners_up[7 - i].team) for i in range(4)]
        )

        for idx, (t1, t2) in enumerate(r32_pairings):
            m_date, m_stadium = r32_schedule[idx]
            r32_matches.append(
                Match.objects.create(
                    team1=t1,
                    team2=t2,
                    stage=Match.Stage.ROUND_32,
                    match_date_utc=m_date,
                    stadium_name=m_stadium,
                )
            )

        paths_to_create = []

        def create_next_round(prev_matches, stage, stage_schedule):
            next_matches = []
            for idx, i in enumerate(range(0, len(prev_matches), 2)):
                m_date, m_stadium = stage_schedule[idx]
                m = Match.objects.create(
                    stage=stage,
                    match_date_utc=m_date,
                    stadium_name=m_stadium,
                )
                next_matches.append(m)
                paths_to_create.append(KnockoutPath(match=prev_matches[i], next_match=m))
                if i + 1 < len(prev_matches):
                    paths_to_create.append(
                        KnockoutPath(match=prev_matches[i + 1], next_match=m)
                    )
            return next_matches

        # 2. Construir a árvore ROUND_16 -> QUARTER -> SEMI -> FINAL
        r16_matches = create_next_round(r32_matches, Match.Stage.ROUND_16, r16_schedule)
        qf_matches = create_next_round(r16_matches, Match.Stage.QUARTER, qf_schedule)
        sf_matches = create_next_round(qf_matches, Match.Stage.SEMI, sf_schedule)
        create_next_round(sf_matches, Match.Stage.FINAL, final_schedule)

        KnockoutPath.objects.bulk_create(paths_to_create)

    return Match.objects.filter(stage=Match.Stage.ROUND_32)


def simulate_knockout_stage():
    """
    Preenche resultados aleatórios para todos os jogos do mata-mata,
    avançando os vencedores automaticamente até a Grande Final em transação atômica.
    """
    stages = [
        Match.Stage.ROUND_32,
        Match.Stage.ROUND_16,
        Match.Stage.QUARTER,
        Match.Stage.SEMI,
        Match.Stage.FINAL,
    ]

    with transaction.atomic():
        for stage in stages:
            matches = (
                Match.objects.filter(stage=stage)
                .select_related('team1', 'team2', 'knockout')
                .order_by('id')
            )
            for match in matches:
                if not match.team1 or not match.team2:
                    continue
                match.score1, match.score2 = simulate_match_score(
                    match.team1.strength, match.team2.strength
                )
                if match.score1 == match.score2:
                    match.penalties_score1, match.penalties_score2 = (
                        simulate_penalty_shootout(
                            match.team1.strength, match.team2.strength
                        )
                    )
                else:
                    match.penalties_score1 = None
                    match.penalties_score2 = None
                match.played = True
                match.save()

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
