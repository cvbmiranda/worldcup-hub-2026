import json
from pathlib import Path
from django.core.management.base import BaseCommand
from django.db import transaction
from tournament.models import Team, Player, TeamIntel
from tournament.intelligence import (
    generate_or_refresh_team_intel,
    get_curated_team_metadata,
)

SQUADS_DIR = Path(__file__).resolve().parents[2] / "data" / "squads"


def load_json_squads():
    """
    Carrega automaticamente todos os arquivos JSON de convocados em
    backend/tournament/data/squads/ no formato {team_name: [player_dict, ...]}.
    """
    squads = {}
    if not SQUADS_DIR.exists():
        return squads

    for json_file in sorted(SQUADS_DIR.glob("*.json")):
        with json_file.open("r", encoding="utf-8") as fp:
            data = json.load(fp)
            if isinstance(data, dict):
                squads.update(data)
    return squads


class Command(BaseCommand):
    help = (
        'Popula o banco com elencos verificados e análises táticas pré-Copa '
        '(data de corte: 10/06/2026) para todas as 48 seleções.'
    )

    def add_arguments(self, parser):
        parser.add_argument(
            '--force',
            action='store_true',
            help='Força a sobrescrita de convocados, força geral e análises táticas mesmo que já existam dados.',
        )

    def handle(self, *args, **options):
        force = options.get('force', False)
        if not force and (Player.objects.exists() or TeamIntel.objects.exists()):
            self.stdout.write(
                self.style.WARNING(
                    "Dados táticos e convocados já populados. "
                    "Nenhuma alteração foi feita (use --force para recriar)."
                )
            )
            return

        self.stdout.write(
            "Iniciando carga de convocados e inteligência tática pré-Copa (corte: 10/06/2026)..."
        )

        # Tupla por jogador:
        # (name, position, number, club, age, is_captain, is_key_player, injury_status, injury_notes)
        # Campos number/age ficam como None quando não verificados individualmente na lista final.
        rosters = {
            # ================= GRUPO A =================
            'México': [
                ('Luis Malagón', 'GK', 1, 'América-MEX', 29, False, False, 'FIT', ''),
                ('Guillermo Ochoa', 'GK', 13, 'AVS Futebol', 40, False, False, 'FIT', ''),
                ('Johan Vásquez', 'DEF', 5, 'Genoa', 27, False, True, 'FIT', ''),
                ('César Montes', 'DEF', 3, 'Lokomotiv Moscou', 29, False, False, 'FIT', ''),
                ('Edson Álvarez', 'MID', 4, 'West Ham', 28, True, True, 'FIT', 'Capitão e pilar defensivo'),
                ('Luis Chávez', 'MID', 24, 'Dínamo Moscou', 30, False, False, 'FIT', ''),
                ('Orbelín Pineda', 'MID', 17, 'AEK Atenas', 30, False, False, 'FIT', ''),
                ('Raúl Jiménez', 'FWD', 9, 'Fulham', 35, False, True, 'FIT', 'Referência no comando de ataque'),
                ('Santiago Giménez', 'FWD', 11, 'AC Milan', 25, False, True, 'FIT', ''),
                ('Hirving Lozano', 'FWD', 22, 'San Diego FC', 30, False, False, 'FIT', ''),
            ],
            'África do Sul': [
                ('Ronwen Williams', 'GK', 1, 'Mamelodi Sundowns', 34, True, True, 'FIT', 'Capitão e referência no gol'),
                ('Teboho Mokoena', 'MID', 4, 'Mamelodi Sundowns', 29, False, True, 'FIT', 'Motor do meio-campo'),
                ('Relebohile Mofokeng', 'FWD', None, 'Orlando Pirates', 21, False, True, 'FIT', 'Principal revelação sul-africana'),
                ('Lyle Foster', 'FWD', 9, 'Burnley', 25, False, True, 'FIT', 'Referência ofensiva'),
            ],
            'Coreia do Sul': [
                ('Jo Hyeon-woo', 'GK', 21, 'Ulsan HD', 34, False, False, 'FIT', ''),
                ('Kim Min-jae', 'DEF', 4, 'Bayern de Munique', 29, False, True, 'FIT', 'Pilar defensivo'),
                ('Hwang In-beom', 'MID', 6, 'Feyenoord', 29, False, False, 'FIT', ''),
                ('Lee Kang-in', 'MID', 18, 'Paris Saint-Germain', 25, False, True, 'FIT', 'Principal armador'),
                ('Son Heung-min', 'FWD', 7, 'LAFC', 33, True, True, 'FIT', 'Capitão e artilheiro'),
                ('Hwang Hee-chan', 'FWD', 11, 'Wolverhampton', 30, False, False, 'FIT', ''),
            ],
            'Rep. Tcheca': [
                ('Ladislav Krejčí', 'DEF', None, 'Girona', 27, True, True, 'FIT', 'Capitão da equipe'),
                ('Vladimír Coufal', 'DEF', 5, 'West Ham', 33, False, True, 'FIT', ''),
                ('Tomáš Souček', 'MID', 22, 'West Ham', 31, False, True, 'FIT', 'Força aérea e bolas paradas'),
                ('Patrik Schick', 'FWD', 10, 'Bayer Leverkusen', 30, False, True, 'FIT', 'Principal finalizador'),
            ],

            # ================= GRUPO B =================
            'Canadá': [
                ('Maxime Crépeau', 'GK', 16, 'Portland Timbers', 32, False, False, 'FIT', ''),
                ('Alphonso Davies', 'DEF', 19, 'Bayern de Munique', 25, True, True, 'DOUBT', 'Controle de carga por incômodo no posterior da coxa'),
                ('Alistair Johnston', 'DEF', 2, 'Celtic', 27, False, False, 'FIT', ''),
                ('Stephen Eustáquio', 'MID', 7, 'Porto', 29, False, True, 'FIT', ''),
                ('Tajon Buchanan', 'FWD', 17, 'Inter de Milão', 27, False, True, 'FIT', ''),
                ('Jonathan David', 'FWD', 10, 'Lille', 26, False, True, 'FIT', 'Artilheiro da equipe'),
                ('Cyle Larin', 'FWD', 9, 'Mallorca', 31, False, False, 'FIT', ''),
            ],
            'Bósnia': [
                ('Sead Kolašinac', 'DEF', 5, 'Atalanta', 32, False, True, 'FIT', ''),
                ('Ermedin Demirović', 'FWD', 9, 'Stuttgart', 28, False, True, 'FIT', ''),
                ('Miralem Pjanić', 'MID', 10, 'CSKA Moscou', 36, False, True, 'FIT', ''),
                ('Edin Džeko', 'FWD', 11, 'Fenerbahçe', 40, True, True, 'FIT', 'Capitão e maior artilheiro histórico'),
            ],
            'Qatar': [
                ('Saad Al-Sheeb', 'GK', 1, 'Al-Sadd', 36, False, True, 'FIT', ''),
                ('Akram Afif', 'FWD', 11, 'Al-Sadd', 29, True, True, 'FIT', 'Principal estrela e criador'),
                ('Almoez Ali', 'FWD', 19, 'Al-Duhail', 29, False, True, 'FIT', 'Referência ofensiva'),
            ],
            'Suíça': [
                ('Yann Sommer', 'GK', 1, 'Inter de Milão', 37, False, True, 'FIT', ''),
                ('Gregor Kobel', 'GK', 21, 'Borussia Dortmund', 28, False, False, 'FIT', ''),
                ('Manuel Akanji', 'DEF', 5, 'Manchester City', 30, False, True, 'FIT', 'Líder defensivo'),
                ('Granit Xhaka', 'MID', 10, 'Bayer Leverkusen', 33, True, True, 'FIT', 'Capitão e regente do meio-campo'),
                ('Remo Freuler', 'MID', 8, 'Bologna', 34, False, False, 'FIT', ''),
                ('Breel Embolo', 'FWD', 7, 'Monaco', 29, False, True, 'FIT', ''),
                ('Dan Ndoye', 'FWD', 19, 'Bologna', 25, False, False, 'FIT', ''),
            ],

            # ================= GRUPO C =================
            # Lista oficial de 26 convocados de Carlo Ancelotti (maio/2026) — corte 10/06/2026
            # Ausências por lesão pré-Copa: Rodrygo (LCA), Éder Militão (coxa) e Estêvão (posterior).
            'Brasil': [
                ('Alisson', 'GK', 1, 'Liverpool', 33, False, True, 'FIT', ''),
                ('Ederson', 'GK', 23, 'Fenerbahçe', 32, False, False, 'FIT', ''),
                ('Weverton', 'GK', 12, 'Grêmio', 38, False, False, 'FIT', ''),
                ('Marquinhos', 'DEF', 4, 'Paris Saint-Germain', 32, True, True, 'FIT', 'Capitão da Seleção'),
                ('Gabriel Magalhães', 'DEF', 14, 'Arsenal', 28, False, True, 'FIT', ''),
                ('Bremer', 'DEF', 3, 'Juventus', 29, False, True, 'FIT', ''),
                ('Danilo', 'DEF', 2, 'Flamengo', 34, False, False, 'FIT', ''),
                ('Alex Sandro', 'DEF', 6, 'Flamengo', 35, False, False, 'FIT', ''),
                ('Léo Pereira', 'DEF', 15, 'Flamengo', 30, False, False, 'FIT', ''),
                ('Douglas Santos', 'DEF', 16, 'Zenit', 32, False, False, 'FIT', ''),
                ('Ibañez', 'DEF', 24, 'Al-Ahli', 27, False, False, 'FIT', ''),
                ('Wesley', 'DEF', 22, 'Roma', 22, False, False, 'FIT', ''),
                ('Bruno Guimarães', 'MID', 8, 'Newcastle United', 28, False, True, 'FIT', ''),
                ('Casemiro', 'MID', 5, 'Manchester United', 34, False, True, 'FIT', ''),
                ('Lucas Paquetá', 'MID', 11, 'Flamengo', 28, False, True, 'FIT', ''),
                ('Danilo (MID)', 'MID', 18, 'Botafogo', 25, False, False, 'FIT', ''),
                ('Fabinho', 'MID', 17, 'Al-Ittihad', 32, False, False, 'FIT', ''),
                ('Vinicius Junior', 'FWD', 7, 'Real Madrid', 25, False, True, 'FIT', 'Principal referência ofensiva'),
                ('Neymar', 'FWD', 10, 'Santos', 34, False, True, 'DOUBT', 'Estiramento na panturrilha; reavaliação para a fase de grupos'),
                ('Raphinha', 'FWD', 19, 'Barcelona', 29, False, True, 'FIT', ''),
                ('Endrick', 'FWD', 9, 'Lyon', 19, False, True, 'FIT', ''),
                ('Gabriel Martinelli', 'FWD', 20, 'Arsenal', 24, False, False, 'FIT', ''),
                ('Matheus Cunha', 'FWD', 21, 'Manchester United', 27, False, False, 'FIT', ''),
                ('Luiz Henrique', 'FWD', 25, 'Zenit', 25, False, False, 'FIT', ''),
                ('Igor Thiago', 'FWD', 26, 'Brentford', 24, False, False, 'FIT', ''),
                ('Rayan', 'FWD', 13, 'Bournemouth', 19, False, False, 'FIT', ''),
            ],
            'Marrocos': [
                ('Yassine Bounou', 'GK', 1, 'Al-Hilal', 35, False, True, 'FIT', ''),
                ('Achraf Hakimi', 'DEF', 2, 'Paris Saint-Germain', 27, True, True, 'FIT', 'Capitão e referência pelos flancos'),
                ('Nayef Aguerd', 'DEF', 5, 'Real Sociedad', 30, False, True, 'FIT', ''),
                ('Noussair Mazraoui', 'DEF', 3, 'Manchester United', 28, False, True, 'FIT', ''),
                ('Sofyan Amrabat', 'MID', 4, 'Fenerbahçe', 29, False, True, 'FIT', ''),
                ('Azzedine Ounahi', 'MID', 8, 'Panathinaikos', 26, False, False, 'FIT', ''),
                ('Brahim Díaz', 'MID', 10, 'Real Madrid', 26, False, True, 'FIT', ''),
                ('Youssef En-Nesyri', 'FWD', 19, 'Fenerbahçe', 29, False, True, 'FIT', ''),
            ],
            'Haiti': [
                ('Jean-Ricner Bellegarde', 'MID', None, 'Wolverhampton', 27, False, True, 'FIT', 'Principal armador'),
                ('Frantzdy Pierrot', 'FWD', 9, 'AEK Atenas', 31, False, True, 'FIT', 'Centroavante referência'),
                ('Duckens Nazon', 'FWD', 10, 'Kayserispor', 32, True, True, 'FIT', 'Capitão e artilheiro'),
            ],
            'Escócia': [
                ('Angus Gunn', 'GK', 1, 'Norwich City', 30, False, False, 'FIT', ''),
                ('Andy Robertson', 'DEF', 3, 'Liverpool', 32, True, True, 'FIT', 'Capitão'),
                ('Scott McTominay', 'MID', 4, 'Napoli', 29, False, True, 'FIT', 'Principal destaque ofensivo'),
                ('John McGinn', 'MID', 7, 'Aston Villa', 31, False, True, 'FIT', ''),
                ('Billy Gilmour', 'MID', 8, 'Napoli', 24, False, False, 'FIT', ''),
            ],

            # ================= GRUPO D =================
            'EUA': [
                ('Matt Turner', 'GK', 1, 'Crystal Palace', 31, False, False, 'FIT', ''),
                ('Antonee Robinson', 'DEF', 5, 'Fulham', 28, False, True, 'FIT', ''),
                ('Chris Richards', 'DEF', 3, 'Crystal Palace', 26, False, False, 'FIT', ''),
                ('Sergiño Dest', 'DEF', 2, 'PSV Eindhoven', 25, False, False, 'FIT', ''),
                ('Tyler Adams', 'MID', 4, 'Bournemouth', 27, False, True, 'FIT', ''),
                ('Weston McKennie', 'MID', 8, 'Juventus', 27, False, True, 'FIT', ''),
                ('Yunus Musah', 'MID', 6, 'AC Milan', 23, False, False, 'FIT', ''),
                ('Christian Pulisic', 'FWD', 10, 'AC Milan', 27, True, True, 'FIT', 'Capitão e principal estrela'),
                ('Timothy Weah', 'FWD', 21, 'Juventus', 26, False, False, 'FIT', ''),
                ('Folarin Balogun', 'FWD', 20, 'Monaco', 24, False, True, 'FIT', ''),
            ],
            'Paraguai': [
                ('Gustavo Gómez', 'DEF', 15, 'Palmeiras', 33, True, True, 'FIT', 'Capitão e líder defensivo'),
                ('Omar Alderete', 'DEF', 3, 'Getafe', 29, False, False, 'FIT', ''),
                ('Andrés Cubas', 'MID', 14, 'Vancouver Whitecaps', 30, False, False, 'FIT', ''),
                ('Miguel Almirón', 'MID', 10, 'Atlanta United', 32, False, True, 'FIT', ''),
                ('Julio Enciso', 'FWD', 19, 'Brighton', 22, False, True, 'FIT', 'Principal criador ofensivo'),
            ],
            'Austrália': [
                ('Mathew Ryan', 'GK', 1, 'Lens', 34, True, True, 'FIT', 'Capitão'),
                ('Harry Souttar', 'DEF', 19, 'Leicester City', 27, False, True, 'FIT', 'Referência defensiva e aérea'),
                ('Jackson Irvine', 'MID', 22, 'St. Pauli', 33, False, True, 'FIT', ''),
                ('Nestory Irankunda', 'FWD', None, 'Bayern de Munique', 20, False, True, 'FIT', 'Principal talento explosivo'),
            ],
            'Turquia': [
                ('Mert Günok', 'GK', 1, 'Beşiktaş', 37, False, False, 'FIT', ''),
                ('Merih Demiral', 'DEF', 3, 'Al-Ahli', 28, False, False, 'FIT', ''),
                ('Ferdi Kadıoğlu', 'DEF', 20, 'Brighton', 26, False, True, 'FIT', ''),
                ('Hakan Çalhanoğlu', 'MID', 10, 'Inter de Milão', 32, True, True, 'FIT', 'Capitão e maestro'),
                ('Orkun Kökçü', 'MID', 6, 'Benfica', 25, False, False, 'FIT', ''),
                ('Arda Güler', 'MID', 8, 'Real Madrid', 21, False, True, 'FIT', 'Joia criativa'),
                ('Kenan Yıldız', 'FWD', 19, 'Juventus', 21, False, True, 'FIT', ''),
            ],

            # ================= GRUPO E =================
            # Ausências por lesão pré-Copa: Serge Gnabry (adutor) e Lennart Karl (coxa).
            'Alemanha': [
                ('Marc-André ter Stegen', 'GK', 1, 'Barcelona', 34, False, True, 'FIT', ''),
                ('Oliver Baumann', 'GK', 12, 'Hoffenheim', 36, False, False, 'FIT', ''),
                ('Antonio Rüdiger', 'DEF', 2, 'Real Madrid', 33, False, True, 'FIT', ''),
                ('Jonathan Tah', 'DEF', 4, 'Bayer Leverkusen', 30, False, False, 'FIT', ''),
                ('Nico Schlotterbeck', 'DEF', 15, 'Borussia Dortmund', 26, False, False, 'FIT', ''),
                ('Joshua Kimmich', 'DEF', 6, 'Bayern de Munique', 31, True, True, 'FIT', 'Capitão'),
                ('David Raum', 'DEF', 3, 'RB Leipzig', 28, False, False, 'FIT', ''),
                ('Robert Andrich', 'MID', 8, 'Bayer Leverkusen', 31, False, False, 'FIT', ''),
                ('Florian Wirtz', 'MID', 17, 'Bayer Leverkusen', 23, False, True, 'FIT', ''),
                ('Jamal Musiala', 'MID', 10, 'Bayern de Munique', 23, False, True, 'FIT', ''),
                ('Kai Havertz', 'FWD', 7, 'Arsenal', 26, False, True, 'FIT', ''),
                ('Deniz Undav', 'FWD', 13, 'Stuttgart', 29, False, True, 'FIT', ''),
                ('Leroy Sané', 'FWD', 19, 'Bayern de Munique', 30, False, False, 'FIT', ''),
                ('Niclas Füllkrug', 'FWD', 9, 'West Ham', 33, False, False, 'FIT', ''),
            ],
            'Curaçao': [
                ('Leandro Bacuna', 'MID', 7, 'FC Groningen', 34, True, True, 'FIT', 'Capitão'),
                ('Juninho Bacuna', 'MID', 10, 'Al-Wehda', 28, False, True, 'FIT', 'Principal armador'),
                ('Kenji Gorré', 'FWD', 11, 'Umm Salal', 31, False, True, 'FIT', ''),
            ],
            'Costa do Marfim': [
                ('Yahia Fofana', 'GK', 1, 'Angers', 25, False, False, 'FIT', ''),
                ('Evan Ndicka', 'DEF', 21, 'Roma', 26, False, True, 'FIT', ''),
                ('Franck Kessié', 'MID', 8, 'Al-Ahli', 29, True, True, 'FIT', 'Capitão'),
                ('Seko Fofana', 'MID', 6, 'Rennes', 31, False, True, 'FIT', ''),
                ('Simon Adingra', 'FWD', 24, 'Brighton', 24, False, True, 'FIT', ''),
            ],
            'Equador': [
                ('Hernán Galíndez', 'GK', 1, 'Huracán', 39, False, False, 'FIT', ''),
                ('Piero Hincapié', 'DEF', 3, 'Bayer Leverkusen', 24, False, True, 'FIT', ''),
                ('Willian Pacho', 'DEF', 6, 'Paris Saint-Germain', 24, False, True, 'FIT', ''),
                ('Pervis Estupiñán', 'DEF', 7, 'Brighton', 28, False, False, 'FIT', ''),
                ('Moisés Caicedo', 'MID', 23, 'Chelsea', 24, False, True, 'FIT', 'Motor do meio-campo'),
                ('Kendry Páez', 'MID', 10, 'Chelsea', 19, False, False, 'FIT', ''),
                ('Enner Valencia', 'FWD', 13, 'Internacional', 36, True, True, 'FIT', 'Capitão e artilheiro histórico'),
            ],

            # ================= GRUPO F =================
            # Ausências por lesão pré-Copa: Xavi Simons (LCA), Matthijs de Ligt (costas) e Jurriën Timber (virilha, substituído por Geertruida).
            'Holanda': [
                ('Bart Verbruggen', 'GK', 1, 'Brighton', 23, False, False, 'FIT', ''),
                ('Virgil van Dijk', 'DEF', 4, 'Liverpool', 34, True, True, 'FIT', 'Capitão e pilar defensivo'),
                ('Nathan Aké', 'DEF', 5, 'Manchester City', 31, False, False, 'FIT', ''),
                ('Micky van de Ven', 'DEF', 15, 'Tottenham', 25, False, True, 'FIT', ''),
                ('Lutsharel Geertruida', 'DEF', 2, 'RB Leipzig', 25, False, False, 'FIT', 'Convocado de última hora na vaga de Jurriën Timber'),
                ('Denzel Dumfries', 'DEF', 22, 'Inter de Milão', 30, False, True, 'FIT', ''),
                ('Jeremie Frimpong', 'DEF', 12, 'Bayer Leverkusen', 25, False, True, 'FIT', ''),
                ('Frenkie de Jong', 'MID', 21, 'Barcelona', 29, False, True, 'FIT', ''),
                ('Tijjani Reijnders', 'MID', 14, 'AC Milan', 27, False, True, 'FIT', ''),
                ('Ryan Gravenberch', 'MID', 8, 'Liverpool', 24, False, True, 'FIT', ''),
                ('Cody Gakpo', 'FWD', 11, 'Liverpool', 27, False, True, 'FIT', ''),
                ('Memphis Depay', 'FWD', 10, 'Corinthians', 32, False, True, 'FIT', ''),
            ],
            # Ausência por lesão pré-Copa: Takumi Minamino (LCA).
            'Japão': [
                ('Zion Suzuki', 'GK', 1, 'Parma', 23, False, False, 'FIT', ''),
                ('Ko Itakura', 'DEF', 4, 'Borussia Mönchengladbach', 29, False, False, 'FIT', ''),
                ('Takehiro Tomiyasu', 'DEF', 16, 'Arsenal', 27, False, True, 'FIT', ''),
                ('Wataru Endo', 'MID', 6, 'Liverpool', 33, True, True, 'FIT', 'Capitão'),
                ('Hidemasa Morita', 'MID', 5, 'Sporting CP', 31, False, False, 'FIT', ''),
                ('Takefusa Kubo', 'MID', 20, 'Real Sociedad', 25, False, True, 'FIT', ''),
                ('Kaoru Mitoma', 'FWD', 7, 'Brighton', 29, False, True, 'FIT', ''),
                ('Ritsu Doan', 'FWD', 10, 'Freiburg', 27, False, False, 'FIT', ''),
                ('Ayase Ueda', 'FWD', 9, 'Feyenoord', 27, False, False, 'FIT', ''),
            ],
            'Suécia': [
                ('Victor Lindelöf', 'DEF', 3, 'Manchester United', 31, True, False, 'FIT', 'Capitão'),
                ('Dejan Kulusevski', 'MID', 21, 'Tottenham', 26, False, True, 'FIT', 'Principal armador'),
                ('Alexander Isak', 'FWD', 9, 'Newcastle United', 26, False, True, 'FIT', ''),
                ('Viktor Gyökeres', 'FWD', 17, 'Sporting CP', 28, False, True, 'FIT', 'Artilheiro de referência'),
            ],
            'Tunísia': [
                ('Ellyes Skhiri', 'MID', 17, 'Eintracht Frankfurt', 31, False, True, 'FIT', 'Pilar do meio-campo'),
                ('Aïssa Laïdouni', 'MID', 14, 'Al-Wakrah', 29, False, True, 'FIT', ''),
                ('Youssef Msakni', 'FWD', 7, 'Al-Arabi', 35, True, True, 'FIT', 'Capitão e referência técnica'),
            ],

            # ================= GRUPO G =================
            'Bélgica': [
                ('Koen Casteels', 'GK', 1, 'Al-Qadsiah', 33, False, False, 'FIT', ''),
                ('Wout Faes', 'DEF', 4, 'Leicester City', 28, False, False, 'FIT', ''),
                ('Timothy Castagne', 'DEF', 21, 'Fulham', 30, False, False, 'FIT', ''),
                ('Amadou Onana', 'MID', 6, 'Aston Villa', 24, False, True, 'FIT', ''),
                ('Youri Tielemans', 'MID', 8, 'Aston Villa', 29, False, False, 'FIT', ''),
                ('Kevin De Bruyne', 'MID', 7, 'Manchester City', 34, True, True, 'FIT', 'Capitão e maestro'),
                ('Jérémy Doku', 'FWD', 11, 'Manchester City', 24, False, True, 'FIT', ''),
                ('Leandro Trossard', 'FWD', 9, 'Arsenal', 31, False, False, 'FIT', ''),
                ('Romelu Lukaku', 'FWD', 10, 'Napoli', 33, False, True, 'FIT', 'Maior artilheiro belga'),
            ],
            'Egito': [
                ('Mohamed El-Shenawy', 'GK', 1, 'Al Ahly', 37, False, False, 'FIT', ''),
                ('Mohamed Salah', 'FWD', 10, 'Liverpool', 33, True, True, 'FIT', 'Capitão e estrela máxima'),
                ('Omar Marmoush', 'FWD', 22, 'Manchester City', 27, False, True, 'FIT', ''),
                ('Trézéguet', 'FWD', 7, 'Al-Rayyan', 31, False, True, 'FIT', ''),
            ],
            'Irã': [
                ('Alireza Beiranvand', 'GK', 1, 'Tractor', 33, False, True, 'FIT', ''),
                ('Saman Ghoddos', 'MID', 14, 'Ittihad Kalba', 32, False, True, 'FIT', ''),
                ('Mehdi Taremi', 'FWD', 9, 'Inter de Milão', 33, True, True, 'FIT', 'Capitão e artilheiro'),
            ],
            'Nova Zelândia': [
                ('Liberato Cacace', 'DEF', 13, 'Empoli', 25, False, True, 'FIT', ''),
                ('Marko Stamenić', 'MID', 6, 'Olympiacos', 24, False, True, 'FIT', ''),
                ('Chris Wood', 'FWD', 9, 'Nottingham Forest', 34, True, True, 'FIT', 'Capitão e referência ofensiva'),
            ],

            # ================= GRUPO H =================
            # Ausência por lesão pré-Copa: Fermín López (fratura 5º metatarso).
            'Espanha': [
                ('Unai Simón', 'GK', 23, 'Athletic Bilbao', 28, False, True, 'FIT', ''),
                ('David Raya', 'GK', 1, 'Arsenal', 30, False, False, 'FIT', ''),
                ('Robin Le Normand', 'DEF', 3, 'Atlético de Madrid', 29, False, False, 'FIT', ''),
                ('Aymeric Laporte', 'DEF', 14, 'Al-Nassr', 32, False, False, 'FIT', ''),
                ('Marc Cucurella', 'DEF', 24, 'Chelsea', 27, False, False, 'FIT', ''),
                ('Alejandro Grimaldo', 'DEF', 12, 'Bayer Leverkusen', 30, False, False, 'FIT', ''),
                ('Rodri', 'MID', 16, 'Manchester City', 29, True, True, 'FIT', 'Capitão e eixo do meio-campo'),
                ('Pedri', 'MID', 20, 'Barcelona', 23, False, True, 'FIT', ''),
                ('Fabián Ruiz', 'MID', 8, 'Paris Saint-Germain', 30, False, True, 'FIT', ''),
                ('Gavi', 'MID', 9, 'Barcelona', 21, False, True, 'FIT', ''),
                ('Martín Zubimendi', 'MID', 18, 'Real Sociedad', 27, False, False, 'FIT', ''),
                ('Dani Olmo', 'FWD', 10, 'Barcelona', 28, False, True, 'FIT', ''),
                ('Lamine Yamal', 'FWD', 19, 'Barcelona', 18, False, True, 'DOUBT', 'Gestão de carga muscular leve antes da estreia'),
                ('Nico Williams', 'FWD', 17, 'Athletic Bilbao', 23, False, True, 'FIT', ''),
                ('Álvaro Morata', 'FWD', 7, 'Galatasaray', 33, False, False, 'FIT', ''),
            ],
            'Cabo Verde': [
                ('Vozinha', 'GK', 1, 'AS Trenčín', 39, False, True, 'FIT', 'Líder experiente no gol'),
                ('Logan Costa', 'DEF', 5, 'Villarreal', 25, False, True, 'FIT', 'Referência defensiva'),
                ('Jamiro Monteiro', 'MID', 10, 'PEC Zwolle', 32, False, True, 'FIT', ''),
                ('Ryan Mendes', 'FWD', 20, 'Kocaelispor', 36, True, True, 'FIT', 'Capitão e recordista de jogos'),
            ],
            'Arábia Saudita': [
                ('Saud Abdulhamid', 'DEF', 12, 'Roma', 26, False, True, 'FIT', ''),
                ('Musab Al-Juwayr', 'MID', None, 'Al-Shabab', 22, False, True, 'FIT', 'Principal armador jovem'),
                ('Salem Al-Dawsari', 'FWD', 10, 'Al-Hilal', 34, True, True, 'FIT', 'Capitão e estrela da seleção'),
                ('Firas Al-Buraikan', 'FWD', 9, 'Al-Ahli', 26, False, True, 'FIT', ''),
            ],
            'Uruguai': [
                ('Sergio Rochet', 'GK', 1, 'Internacional', 33, False, False, 'FIT', ''),
                ('José María Giménez', 'DEF', 2, 'Atlético de Madrid', 31, True, True, 'FIT', 'Capitão'),
                ('Ronald Araújo', 'DEF', 4, 'Barcelona', 27, False, True, 'FIT', ''),
                ('Mathías Olivera', 'DEF', 16, 'Napoli', 28, False, False, 'FIT', ''),
                ('Federico Valverde', 'MID', 15, 'Real Madrid', 27, False, True, 'FIT', 'Motor do meio-campo'),
                ('Rodrigo Bentancur', 'MID', 6, 'Tottenham', 28, False, True, 'FIT', ''),
                ('Manuel Ugarte', 'MID', 5, 'Manchester United', 25, False, False, 'FIT', ''),
                ('Giorgian de Arrascaeta', 'MID', 10, 'Flamengo', 32, False, False, 'FIT', ''),
                ('Darwin Núñez', 'FWD', 19, 'Liverpool', 26, False, True, 'FIT', ''),
                ('Facundo Pellistri', 'FWD', 11, 'Panathinaikos', 24, False, False, 'FIT', ''),
            ],

            # ================= GRUPO I =================
            # Ausência por lesão pré-Copa: Hugo Ekitike (tendão de Aquiles).
            'França': [
                ('Mike Maignan', 'GK', 16, 'AC Milan', 30, False, True, 'FIT', ''),
                ('Brice Samba', 'GK', 1, 'Rennes', 32, False, False, 'FIT', ''),
                ('William Saliba', 'DEF', 17, 'Arsenal', 25, False, True, 'FIT', ''),
                ('Dayot Upamecano', 'DEF', 4, 'Bayern de Munique', 27, False, False, 'FIT', ''),
                ('Ibrahima Konaté', 'DEF', 24, 'Liverpool', 27, False, False, 'FIT', ''),
                ('Jules Koundé', 'DEF', 5, 'Barcelona', 27, False, True, 'FIT', ''),
                ('Théo Hernández', 'DEF', 22, 'AC Milan', 28, False, True, 'FIT', ''),
                ('Aurélien Tchouaméni', 'MID', 8, 'Real Madrid', 26, False, True, 'FIT', ''),
                ('Eduardo Camavinga', 'MID', 6, 'Real Madrid', 23, False, True, 'FIT', ''),
                ('Warren Zaïre-Emery', 'MID', 18, 'Paris Saint-Germain', 20, False, False, 'FIT', ''),
                ('Antoine Griezmann', 'MID', 7, 'Atlético de Madrid', 35, False, True, 'FIT', ''),
                ('Kylian Mbappé', 'FWD', 10, 'Real Madrid', 27, True, True, 'DOUBT', 'Gestão de carga por incômodo leve no posterior da coxa'),
                ('Ousmane Dembélé', 'FWD', 11, 'Paris Saint-Germain', 29, False, True, 'FIT', ''),
                ('Bradley Barcola', 'FWD', 20, 'Paris Saint-Germain', 23, False, False, 'FIT', ''),
                ('Marcus Thuram', 'FWD', 15, 'Inter de Milão', 28, False, False, 'FIT', ''),
                ('Michael Olise', 'FWD', 19, 'Bayern de Munique', 24, False, True, 'FIT', ''),
            ],
            'Senegal': [
                ('Édouard Mendy', 'GK', 16, 'Al-Ahli', 34, False, False, 'FIT', ''),
                ('Kalidou Koulibaly', 'DEF', 3, 'Al-Hilal', 34, True, True, 'FIT', 'Capitão e líder defensivo'),
                ('Pape Matar Sarr', 'MID', 17, 'Tottenham', 23, False, True, 'FIT', ''),
                ('Sadio Mané', 'FWD', 10, 'Al-Nassr', 34, False, True, 'FIT', 'Principal referência ofensiva'),
                ('Nicolas Jackson', 'FWD', 7, 'Chelsea', 24, False, False, 'FIT', ''),
            ],
            'Iraque': [
                ('Rebin Sulaka', 'DEF', 2, 'FC Seoul', 34, False, True, 'FIT', 'Líder da zaga'),
                ('Zidane Iqbal', 'MID', 14, 'FC Utrecht', 23, False, True, 'FIT', 'Principal talento técnico'),
                ('Ali Jasim', 'FWD', 17, 'Como', 22, False, True, 'FIT', ''),
                ('Aymen Hussein', 'FWD', 18, 'Al-Wakrah', 30, True, True, 'FIT', 'Capitão e artilheiro'),
            ],
            'Noruega': [
                ('Martin Ødegaard', 'MID', 8, 'Arsenal', 27, True, True, 'FIT', 'Capitão e motor criativo'),
                ('Sander Berge', 'MID', 6, 'Fulham', 28, False, False, 'FIT', ''),
                ('Erling Haaland', 'FWD', 9, 'Manchester City', 25, False, True, 'FIT', 'Principal goleador mundial'),
                ('Alexander Sørloth', 'FWD', 7, 'Atlético de Madrid', 30, False, True, 'FIT', ''),
            ],

            # ================= GRUPO J =================
            # Ausências por lesão pré-Copa: Juan Foyth (Aquiles) e Joaquín Panichelli (LCA).
            'Argentina': [
                ('Emiliano Martínez', 'GK', 23, 'Aston Villa', 33, False, True, 'FIT', ''),
                ('Gerónimo Rulli', 'GK', 1, 'Olympique de Marseille', 34, False, False, 'FIT', ''),
                ('Cristian Romero', 'DEF', 13, 'Tottenham', 28, False, True, 'FIT', ''),
                ('Nicolás Otamendi', 'DEF', 19, 'Benfica', 38, False, False, 'FIT', ''),
                ('Lisandro Martínez', 'DEF', 25, 'Manchester United', 28, False, True, 'FIT', ''),
                ('Nahuel Molina', 'DEF', 26, 'Atlético de Madrid', 28, False, False, 'FIT', ''),
                ('Nicolás Tagliafico', 'DEF', 3, 'Lyon', 33, False, False, 'FIT', ''),
                ('Rodrigo De Paul', 'MID', 7, 'Atlético de Madrid', 32, False, True, 'FIT', ''),
                ('Alexis Mac Allister', 'MID', 20, 'Liverpool', 27, False, True, 'FIT', ''),
                ('Enzo Fernández', 'MID', 24, 'Chelsea', 25, False, True, 'FIT', ''),
                ('Leandro Paredes', 'MID', 5, 'Roma', 31, False, False, 'FIT', ''),
                ('Lionel Messi', 'FWD', 10, 'Inter Miami', 38, True, True, 'FIT', 'Capitão e referência máxima'),
                ('Lautaro Martínez', 'FWD', 22, 'Inter de Milão', 28, False, True, 'FIT', ''),
                ('Julián Álvarez', 'FWD', 9, 'Atlético de Madrid', 26, False, True, 'FIT', ''),
                ('Alejandro Garnacho', 'FWD', 17, 'Manchester United', 21, False, False, 'FIT', ''),
                ('Nicolás González', 'FWD', 15, 'Juventus', 28, False, False, 'FIT', ''),
            ],
            'Argélia': [
                ('Rayan Aït-Nouri', 'DEF', 15, 'Wolverhampton', 25, False, True, 'FIT', ''),
                ('Ismaël Bennacer', 'MID', 22, 'Olympique de Marseille', 28, False, True, 'FIT', ''),
                ('Riyad Mahrez', 'FWD', 7, 'Al-Ahli', 35, True, True, 'FIT', 'Capitão e referência criativa'),
                ('Mohamed Amoura', 'FWD', 18, 'Wolfsburg', 26, False, False, 'FIT', ''),
            ],
            'Áustria': [
                ('David Alaba', 'DEF', 8, 'Real Madrid', 33, True, True, 'FIT', 'Capitão'),
                ('Konrad Laimer', 'MID', 20, 'Bayern de Munique', 29, False, True, 'FIT', ''),
                ('Marcel Sabitzer', 'MID', 9, 'Borussia Dortmund', 32, False, True, 'FIT', ''),
                ('Christoph Baumgartner', 'MID', 19, 'RB Leipzig', 26, False, True, 'FIT', ''),
            ],
            'Jordânia': [
                ('Yazeed Abulaila', 'GK', 1, 'Al-Hussein', 33, False, True, 'FIT', ''),
                ('Yazan Al-Arab', 'DEF', 5, 'FC Seoul', 30, False, True, 'FIT', ''),
                ('Musa Al-Taamari', 'FWD', 10, 'Stade Rennais', 28, True, True, 'FIT', 'Principal estrela da seleção'),
                ('Ali Olwan', 'FWD', 9, 'Selangor', 26, False, True, 'FIT', ''),
            ],

            # ================= GRUPO K =================
            'Portugal': [
                ('Diogo Costa', 'GK', 22, 'Porto', 26, False, True, 'FIT', ''),
                ('José Sá', 'GK', 12, 'Wolverhampton', 33, False, False, 'FIT', ''),
                ('Rúben Dias', 'DEF', 4, 'Manchester City', 29, False, True, 'FIT', ''),
                ('Gonçalo Inácio', 'DEF', 14, 'Sporting CP', 24, False, False, 'FIT', ''),
                ('António Silva', 'DEF', 24, 'Benfica', 22, False, False, 'FIT', ''),
                ('Nuno Mendes', 'DEF', 19, 'Paris Saint-Germain', 23, False, True, 'FIT', ''),
                ('João Cancelo', 'DEF', 20, 'Al-Hilal', 32, False, False, 'FIT', ''),
                ('João Palhinha', 'MID', 6, 'Bayern de Munique', 30, False, False, 'FIT', ''),
                ('Vitinha', 'MID', 23, 'Paris Saint-Germain', 26, False, True, 'FIT', ''),
                ('Bruno Fernandes', 'MID', 8, 'Manchester United', 31, False, True, 'FIT', ''),
                ('Bernardo Silva', 'MID', 10, 'Manchester City', 31, False, True, 'FIT', ''),
                ('João Neves', 'MID', 15, 'Paris Saint-Germain', 21, False, False, 'FIT', ''),
                ('Cristiano Ronaldo', 'FWD', 7, 'Al-Nassr', 41, True, True, 'FIT', 'Capitão e recordista histórico'),
                ('Rafael Leão', 'FWD', 17, 'AC Milan', 27, False, True, 'FIT', ''),
                ('Gonçalo Ramos', 'FWD', 9, 'Paris Saint-Germain', 24, False, False, 'FIT', ''),
                ('Francisco Conceição', 'FWD', 26, 'Juventus', 23, False, False, 'FIT', ''),
            ],
            'RD Congo': [
                ('Chancel Mbemba', 'DEF', 22, 'Olympique de Marseille', 31, True, True, 'FIT', 'Capitão e líder da defesa'),
                ('Aaron Wan-Bissaka', 'DEF', 2, 'West Ham', 28, False, True, 'FIT', ''),
                ('Yoane Wissa', 'FWD', 20, 'Newcastle United', 29, False, True, 'FIT', 'Principal atacante'),
                ('Cédric Bakambu', 'FWD', 17, 'Real Betis', 35, False, True, 'FIT', ''),
            ],
            'Uzbequistão': [
                ('Abdukodir Khusanov', 'DEF', 4, 'Manchester City', 22, False, True, 'FIT', 'Zagueiro em ascensão mundial'),
                ('Otabek Shukurov', 'MID', 7, 'Al-Fayha', 29, False, True, 'FIT', ''),
                ('Abbosbek Fayzullaev', 'MID', 22, 'CSKA Moscou', 22, False, True, 'FIT', ''),
                ('Eldor Shomurodov', 'FWD', 14, 'Roma', 30, True, True, 'FIT', 'Capitão e referência ofensiva'),
            ],
            'Colômbia': [
                ('Camilo Vargas', 'GK', 12, 'Atlas', 37, False, False, 'FIT', ''),
                ('Davinson Sánchez', 'DEF', 23, 'Galatasaray', 29, False, False, 'FIT', ''),
                ('Daniel Muñoz', 'DEF', 21, 'Crystal Palace', 30, False, True, 'FIT', ''),
                ('Johan Mojica', 'DEF', 17, 'Mallorca', 33, False, False, 'FIT', ''),
                ('Jefferson Lerma', 'MID', 16, 'Crystal Palace', 31, False, False, 'FIT', ''),
                ('Richard Ríos', 'MID', 6, 'Palmeiras', 26, False, True, 'FIT', ''),
                ('Jhon Arias', 'MID', 11, 'Fluminense', 28, False, True, 'FIT', ''),
                ('James Rodríguez', 'MID', 10, 'Club León', 34, True, True, 'FIT', 'Capitão e maestro'),
                ('Luis Díaz', 'FWD', 7, 'Liverpool', 29, False, True, 'FIT', ''),
                ('Jhon Durán', 'FWD', 14, 'Al-Nassr', 22, False, True, 'FIT', ''),
            ],

            # ================= GRUPO L =================
            # Ausências por lesão pré-Copa: Ben White, Jarrad Branthwaite e Jack Grealish.
            'Inglaterra': [
                ('Jordan Pickford', 'GK', 1, 'Everton', 32, False, False, 'FIT', ''),
                ('Dean Henderson', 'GK', 13, 'Crystal Palace', 29, False, False, 'FIT', ''),
                ('John Stones', 'DEF', 5, 'Manchester City', 32, False, True, 'FIT', ''),
                ('Marc Guéhi', 'DEF', 6, 'Crystal Palace', 25, False, False, 'FIT', ''),
                ('Trent Alexander-Arnold', 'DEF', 2, 'Real Madrid', 27, False, True, 'FIT', ''),
                ('Declan Rice', 'MID', 4, 'Arsenal', 27, False, True, 'FIT', ''),
                ('Jude Bellingham', 'MID', 10, 'Real Madrid', 22, False, True, 'FIT', 'Motor ofensivo'),
                ('Kobbie Mainoo', 'MID', 26, 'Manchester United', 21, False, False, 'FIT', ''),
                ('Phil Foden', 'FWD', 11, 'Manchester City', 26, False, True, 'FIT', ''),
                ('Bukayo Saka', 'FWD', 7, 'Arsenal', 24, False, True, 'FIT', ''),
                ('Harry Kane', 'FWD', 9, 'Bayern de Munique', 32, True, True, 'FIT', 'Capitão e artilheiro histórico'),
                ('Cole Palmer', 'FWD', 20, 'Chelsea', 24, False, True, 'FIT', ''),
                ('Anthony Gordon', 'FWD', 18, 'Newcastle United', 25, False, False, 'FIT', ''),
                ('Ollie Watkins', 'FWD', 19, 'Aston Villa', 30, False, False, 'FIT', ''),
            ],
            'Croácia': [
                ('Dominik Livaković', 'GK', 1, 'Fenerbahçe', 31, False, True, 'FIT', ''),
                ('Joško Gvardiol', 'DEF', 4, 'Manchester City', 24, False, True, 'FIT', ''),
                ('Josip Šutalo', 'DEF', 6, 'Ajax', 26, False, False, 'FIT', ''),
                ('Josip Stanišić', 'DEF', 2, 'Bayern de Munique', 26, False, False, 'FIT', ''),
                ('Luka Modrić', 'MID', 10, 'Real Madrid', 40, True, True, 'FIT', 'Capitão e maestro'),
                ('Mateo Kovačić', 'MID', 8, 'Manchester City', 32, False, True, 'FIT', ''),
                ('Lovro Majer', 'MID', 7, 'Wolfsburg', 28, False, False, 'FIT', ''),
                ('Andrej Kramarić', 'FWD', 9, 'Hoffenheim', 34, False, False, 'FIT', ''),
                ('Ante Budimir', 'FWD', 17, 'Osasuna', 34, False, False, 'FIT', ''),
            ],
            'Gana': [
                ('Thomas Partey', 'MID', 5, 'Arsenal', 32, False, True, 'FIT', ''),
                ('Mohammed Kudus', 'MID', 20, 'Tottenham', 25, False, True, 'DOUBT', 'Acompanhamento físico pré-estreia'),
                ('Antoine Semenyo', 'FWD', 24, 'Manchester City', 26, False, True, 'FIT', 'Principal arma ofensiva'),
                ('Jordan Ayew', 'FWD', 9, 'Leicester City', 34, True, True, 'FIT', 'Capitão'),
            ],
            'Panamá': [
                ('Michael Amir Murillo', 'DEF', 23, 'Beşiktaş', 30, False, True, 'FIT', ''),
                ('José Córdoba', 'DEF', 3, 'Norwich City', 25, False, True, 'FIT', ''),
                ('Aníbal Godoy', 'MID', 20, 'San Diego FC', 36, True, True, 'FIT', 'Capitão e referência de experiência'),
                ('Adalberto Carrasquilla', 'MID', 8, 'Pumas UNAM', 27, False, True, 'FIT', 'Principal armador'),
            ],
        }

        json_squads = load_json_squads()
        curated_meta = get_curated_team_metadata()
        all_teams = Team.objects.all()
        created_players_count = 0
        teams_processed = 0
        missing_roster_teams = []

        with transaction.atomic():
            for team in all_teams:
                # Atualiza força geral da seleção conforme o cenário de 10/06/2026
                meta = curated_meta.get(team.name)
                if meta and 'strength' in meta and team.strength != meta['strength']:
                    team.strength = meta['strength']
                    team.save(update_fields=['strength'])

                team.players.all().delete()

                if team.name in json_squads:
                    for p in json_squads[team.name]:
                        Player.objects.create(
                            team=team,
                            name=p['name'],
                            position=p['position'],
                            number=p.get('number'),
                            club=p.get('club', ''),
                            age=p.get('age'),
                            is_captain=p.get('is_captain', False),
                            is_key_player=p.get('is_key_player', False),
                            injury_status=p.get('injury_status', 'FIT'),
                            injury_notes=p.get('injury_notes', ''),
                        )
                        created_players_count += 1
                else:
                    players_data = rosters.get(team.name, [])
                    if not players_data:
                        missing_roster_teams.append(team.name)

                    for (
                        p_name,
                        pos,
                        num,
                        club,
                        age,
                        is_cap,
                        is_key,
                        inj_status,
                        inj_notes,
                    ) in players_data:
                        Player.objects.create(
                            team=team,
                            name=p_name,
                            position=pos,
                            number=num,
                            club=club,
                            age=age,
                            is_captain=is_cap,
                            is_key_player=is_key,
                            injury_status=inj_status,
                            injury_notes=inj_notes,
                        )
                        created_players_count += 1

                generate_or_refresh_team_intel(team)
                teams_processed += 1

        if missing_roster_teams:
            self.stdout.write(
                self.style.WARNING(
                    f"Seleções sem elenco mapeado: {', '.join(missing_roster_teams)}"
                )
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Sucesso! {created_players_count} atletas cadastrados e "
                f"{teams_processed} panoramas táticos pré-Copa (10/06/2026) atualizados."
            )
        )
