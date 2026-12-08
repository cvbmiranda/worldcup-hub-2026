from django.core.management.base import BaseCommand
from tournament.models import Team, Player, TeamIntel
from tournament.intelligence import generate_or_refresh_team_intel

class Command(BaseCommand):
    help = 'Popula o banco com elencos detalhados de convocados e análises táticas híbridas (Mídia + IA) para as 48 seleções.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--force',
            action='store_true',
            help='Força a limpeza e recriação dos convocados e análises táticas mesmo que já existam dados.',
        )

    def handle(self, *args, **options):
        force = options.get('force', False)
        if not force and (Player.objects.exists() or TeamIntel.objects.exists()):
            self.stdout.write(self.style.WARNING(
                "Dados táticos e convocados já populados. Nenhuma alteração foi feita (use --force para recriar)."
            ))
            return

        self.stdout.write("⚽ Iniciando carga de convocados e inteligência tática para as 48 seleções...")

        # Base de convocados detalhada para as principais e todas as seleções
        rosters = {
            'Brasil': [
                ('Alisson', 'GK', 1, 'Liverpool', 33, False, True, 'FIT', ''),
                ('Ederson', 'GK', 23, 'Manchester City', 32, False, False, 'FIT', ''),
                ('Bento', 'GK', 12, 'Al-Nassr', 26, False, False, 'FIT', ''),
                ('Marquinhos', 'DEF', 4, 'Paris Saint-Germain', 32, False, True, 'FIT', ''),
                ('Gabriel Magalhães', 'DEF', 14, 'Arsenal', 28, False, False, 'FIT', ''),
                ('Éder Militão', 'DEF', 3, 'Real Madrid', 28, False, True, 'DOUBT', 'Retornando de controle de carga muscular'),
                ('Danilo', 'DEF', 2, 'Juventus', 34, True, False, 'FIT', 'Capitão da Seleção'),
                ('Guilherme Arana', 'DEF', 6, 'Atlético-MG', 29, False, False, 'FIT', ''),
                ('Lucas Beraldo', 'DEF', 15, 'Paris Saint-Germain', 22, False, False, 'FIT', ''),
                ('Casemiro', 'MID', 5, 'Manchester United', 34, False, False, 'FIT', ''),
                ('Bruno Guimarães', 'MID', 8, 'Newcastle', 28, False, True, 'FIT', ''),
                ('Lucas Paquetá', 'MID', 10, 'West Ham', 28, False, True, 'FIT', ''),
                ('André', 'MID', 18, 'Wolverhampton', 24, False, False, 'FIT', ''),
                ('João Gomes', 'MID', 17, 'Wolverhampton', 25, False, False, 'FIT', ''),
                ('Vinicius Junior', 'FWD', 7, 'Real Madrid', 25, False, True, 'FIT', 'Principal esperança de gol e drible'),
                ('Rodrygo', 'FWD', 11, 'Real Madrid', 25, False, True, 'FIT', ''),
                ('Raphinha', 'FWD', 19, 'Barcelona', 29, False, True, 'FIT', ''),
                ('Endrick', 'FWD', 9, 'Real Madrid', 19, False, True, 'FIT', ''),
                ('Savinho', 'FWD', 20, 'Manchester City', 22, False, False, 'FIT', ''),
                ('Gabriel Martinelli', 'FWD', 22, 'Arsenal', 25, False, False, 'FIT', ''),
                ('Estêvão', 'FWD', 21, 'Chelsea', 19, False, True, 'FIT', 'Joia da nova geração'),
                ('Neymar Jr', 'FWD', 16, 'Santos', 34, False, True, 'DOUBT', 'Acompanhamento médico especial pós-lesão de LCA')
            ],
            'Argentina': [
                ('Emiliano Martínez', 'GK', 23, 'Aston Villa', 33, False, True, 'FIT', ''),
                ('Gerónimo Rulli', 'GK', 1, 'Marseille', 34, False, False, 'FIT', ''),
                ('Cristian Romero', 'DEF', 13, 'Tottenham', 28, False, True, 'FIT', ''),
                ('Nicolás Otamendi', 'DEF', 19, 'Benfica', 38, False, False, 'FIT', ''),
                ('Lisandro Martínez', 'DEF', 25, 'Manchester United', 28, False, True, 'FIT', ''),
                ('Nahuel Molina', 'DEF', 26, 'Atlético de Madrid', 28, False, False, 'FIT', ''),
                ('Nicolás Tagliafico', 'DEF', 3, 'Lyon', 33, False, False, 'FIT', ''),
                ('Rodrigo De Paul', 'MID', 7, 'Atlético de Madrid', 32, False, True, 'FIT', ''),
                ('Alexis Mac Allister', 'MID', 20, 'Liverpool', 27, False, True, 'FIT', ''),
                ('Enzo Fernández', 'MID', 24, 'Chelsea', 25, False, True, 'FIT', ''),
                ('Giovani Lo Celso', 'MID', 16, 'Real Betis', 30, False, False, 'FIT', ''),
                ('Leandro Paredes', 'MID', 5, 'Roma', 31, False, False, 'FIT', ''),
                ('Lionel Messi', 'FWD', 10, 'Inter Miami', 38, True, True, 'FIT', 'Capitão e astro máximo'),
                ('Lautaro Martínez', 'FWD', 22, 'Inter de Milão', 28, False, True, 'FIT', ''),
                ('Julián Álvarez', 'FWD', 9, 'Atlético de Madrid', 26, False, True, 'FIT', ''),
                ('Alejandro Garnacho', 'FWD', 17, 'Manchester United', 21, False, False, 'FIT', ''),
                ('Nicolás González', 'FWD', 15, 'Juventus', 28, False, False, 'FIT', '')
            ],
            'França': [
                ('Mike Maignan', 'GK', 16, 'AC Milan', 30, False, True, 'FIT', ''),
                ('Brice Samba', 'GK', 1, 'Rennes', 32, False, False, 'FIT', ''),
                ('William Saliba', 'DEF', 17, 'Arsenal', 25, False, True, 'FIT', ''),
                ('Dayot Upamecano', 'DEF', 4, 'Bayern de Munique', 27, False, False, 'FIT', ''),
                ('Ibrahima Konaté', 'DEF', 24, 'Liverpool', 27, False, False, 'FIT', ''),
                ('Jules Koundé', 'DEF', 5, 'Barcelona', 27, False, True, 'FIT', ''),
                ('Théo Hernández', 'DEF', 22, 'AC Milan', 28, False, True, 'FIT', ''),
                ('Aurélien Tchouaméni', 'MID', 8, 'Real Madrid', 26, False, True, 'FIT', ''),
                ('Eduardo Camavinga', 'MID', 6, 'Real Madrid', 23, False, True, 'DOUBT', 'Desconforto no ligamento colateral medial'),
                ('Warren Zaïre-Emery', 'MID', 18, 'Paris Saint-Germain', 20, False, False, 'FIT', ''),
                ('Youssouf Fofana', 'MID', 19, 'AC Milan', 27, False, False, 'FIT', ''),
                ('Kylian Mbappé', 'FWD', 10, 'Real Madrid', 27, True, True, 'FIT', 'Capitão e referência técnica'),
                ('Ousmane Dembélé', 'FWD', 7, 'Paris Saint-Germain', 29, False, True, 'FIT', ''),
                ('Bradley Barcola', 'FWD', 20, 'Paris Saint-Germain', 23, False, False, 'FIT', ''),
                ('Marcus Thuram', 'FWD', 15, 'Inter de Milão', 28, False, False, 'FIT', ''),
                ('Michael Olise', 'FWD', 11, 'Bayern de Munique', 24, False, True, 'FIT', '')
            ],
            'Espanha': [
                ('Unai Simón', 'GK', 23, 'Athletic Bilbao', 29, False, True, 'FIT', ''),
                ('David Raya', 'GK', 1, 'Arsenal', 30, False, False, 'FIT', ''),
                ('Robin Le Normand', 'DEF', 3, 'Atlético de Madrid', 29, False, False, 'FIT', ''),
                ('Aymeric Laporte', 'DEF', 14, 'Al-Nassr', 32, False, False, 'FIT', ''),
                ('Dani Carvajal', 'DEF', 2, 'Real Madrid', 34, False, True, 'DOUBT', 'Fase final de recuperação de cirurgia no joelho'),
                ('Marc Cucurella', 'DEF', 24, 'Chelsea', 27, False, False, 'FIT', ''),
                ('Alejandro Grimaldo', 'DEF', 12, 'Bayer Leverkusen', 30, False, False, 'FIT', ''),
                ('Rodri', 'MID', 16, 'Manchester City', 29, False, True, 'DOUBT', 'Melhor do Mundo 2024 / Recondicionamento físico'),
                ('Pedri', 'MID', 20, 'Barcelona', 23, False, True, 'FIT', ''),
                ('Fabián Ruiz', 'MID', 8, 'Paris Saint-Germain', 30, False, False, 'FIT', ''),
                ('Gavi', 'MID', 9, 'Barcelona', 21, False, True, 'FIT', ''),
                ('Martín Zubimendi', 'MID', 18, 'Real Sociedad', 27, False, False, 'FIT', ''),
                ('Lamine Yamal', 'FWD', 19, 'Barcelona', 18, False, True, 'FIT', 'Craque prodígio do futebol mundial'),
                ('Nico Williams', 'FWD', 17, 'Athletic Bilbao', 23, False, True, 'FIT', ''),
                ('Álvaro Morata', 'FWD', 7, 'AC Milan', 33, True, False, 'FIT', 'Capitão da Roja'),
                ('Dani Olmo', 'FWD', 10, 'Barcelona', 28, False, True, 'FIT', '')
            ],
            'Inglaterra': [
                ('Jordan Pickford', 'GK', 1, 'Everton', 32, False, False, 'FIT', ''),
                ('Aaron Ramsdale', 'GK', 13, 'Southampton', 28, False, False, 'FIT', ''),
                ('John Stones', 'DEF', 5, 'Manchester City', 32, False, True, 'FIT', ''),
                ('Marc Guéhi', 'DEF', 6, 'Crystal Palace', 25, False, False, 'FIT', ''),
                ('Trent Alexander-Arnold', 'DEF', 2, 'Liverpool', 27, False, True, 'FIT', ''),
                ('Kyle Walker', 'DEF', 12, 'Manchester City', 36, False, False, 'FIT', ''),
                ('Declan Rice', 'MID', 4, 'Arsenal', 27, False, True, 'FIT', ''),
                ('Jude Bellingham', 'MID', 10, 'Real Madrid', 22, False, True, 'FIT', 'Estrela central do esquema tático'),
                ('Kobbie Mainoo', 'MID', 26, 'Manchester United', 21, False, False, 'FIT', ''),
                ('Phil Foden', 'FWD', 11, 'Manchester City', 26, False, True, 'FIT', ''),
                ('Bukayo Saka', 'FWD', 7, 'Arsenal', 24, False, True, 'FIT', ''),
                ('Harry Kane', 'FWD', 9, 'Bayern de Munique', 32, True, True, 'FIT', 'Capitão e artilheiro histórico'),
                ('Cole Palmer', 'FWD', 20, 'Chelsea', 24, False, True, 'FIT', ''),
                ('Anthony Gordon', 'FWD', 18, 'Newcastle', 25, False, False, 'FIT', ''),
                ('Ollie Watkins', 'FWD', 19, 'Aston Villa', 30, False, False, 'FIT', '')
            ],
            'Alemanha': [
                ('Marc-André ter Stegen', 'GK', 1, 'Barcelona', 34, False, True, 'DOUBT', 'Retorno pós-cirurgia no tendão patelar'),
                ('Alexander Nübel', 'GK', 12, 'Stuttgart', 29, False, False, 'FIT', ''),
                ('Antonio Rüdiger', 'DEF', 2, 'Real Madrid', 33, False, True, 'FIT', ''),
                ('Jonathan Tah', 'DEF', 4, 'Bayer Leverkusen', 30, False, False, 'FIT', ''),
                ('Nico Schlotterbeck', 'DEF', 15, 'Borussia Dortmund', 26, False, False, 'FIT', ''),
                ('Joshua Kimmich', 'DEF', 6, 'Bayern de Munique', 31, True, True, 'FIT', 'Capitão da Nationalmannschaft'),
                ('David Raum', 'DEF', 3, 'RB Leipzig', 28, False, False, 'FIT', ''),
                ('Robert Andrich', 'MID', 23, 'Bayer Leverkusen', 31, False, False, 'FIT', ''),
                ('Pascal Groß', 'MID', 5, 'Borussia Dortmund', 35, False, False, 'FIT', ''),
                ('Florian Wirtz', 'MID', 17, 'Bayer Leverkusen', 23, False, True, 'FIT', 'Motor criativo e velocista'),
                ('Jamal Musiala', 'MID', 10, 'Bayern de Munique', 23, False, True, 'FIT', 'Mágico dos dribles curtos'),
                ('Kai Havertz', 'FWD', 7, 'Arsenal', 27, False, True, 'FIT', ''),
                ('Leroy Sané', 'FWD', 19, 'Bayern de Munique', 30, False, False, 'FIT', ''),
                ('Serge Gnabry', 'FWD', 20, 'Bayern de Munique', 30, False, False, 'FIT', ''),
                ('Niclas Füllkrug', 'FWD', 9, 'West Ham', 33, False, False, 'FIT', '')
            ],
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
                ('Bruno Fernandes', 'MID', 8, 'Manchester United', 31, False, True, 'FIT', 'Cérebro das jogadas ofensivas'),
                ('Bernardo Silva', 'MID', 10, 'Manchester City', 31, False, True, 'FIT', ''),
                ('João Neves', 'MID', 15, 'Paris Saint-Germain', 21, False, False, 'FIT', ''),
                ('Cristiano Ronaldo', 'FWD', 7, 'Al-Nassr', 41, True, True, 'FIT', 'Capitão e lenda viva do futebol'),
                ('Rafael Leão', 'FWD', 17, 'AC Milan', 27, False, True, 'FIT', ''),
                ('Diogo Jota', 'FWD', 21, 'Liverpool', 29, False, False, 'FIT', ''),
                ('Francisco Conceição', 'FWD', 26, 'Juventus', 23, False, False, 'FIT', ''),
                ('Gonçalo Ramos', 'FWD', 9, 'Paris Saint-Germain', 25, False, False, 'FIT', '')
            ],
            'Holanda': [
                ('Bart Verbruggen', 'GK', 1, 'Brighton', 23, False, False, 'FIT', ''),
                ('Virgil van Dijk', 'DEF', 4, 'Liverpool', 34, True, True, 'FIT', 'Capitão e pilar defensivo'),
                ('Nathan Aké', 'DEF', 5, 'Manchester City', 31, False, False, 'FIT', ''),
                ('Matthijs de Ligt', 'DEF', 3, 'Manchester United', 26, False, False, 'FIT', ''),
                ('Micky van de Ven', 'DEF', 15, 'Tottenham', 25, False, True, 'FIT', ''),
                ('Denzel Dumfries', 'DEF', 22, 'Inter de Milão', 30, False, True, 'FIT', ''),
                ('Jeremie Frimpong', 'DEF', 12, 'Bayer Leverkusen', 25, False, True, 'FIT', ''),
                ('Frenkie de Jong', 'MID', 21, 'Barcelona', 29, False, True, 'FIT', ''),
                ('Tijjani Reijnders', 'MID', 14, 'AC Milan', 27, False, True, 'FIT', ''),
                ('Ryan Gravenberch', 'MID', 8, 'Liverpool', 24, False, True, 'FIT', ''),
                ('Xavi Simons', 'FWD', 7, 'RB Leipzig', 23, False, True, 'FIT', ''),
                ('Cody Gakpo', 'FWD', 11, 'Liverpool', 27, False, True, 'FIT', ''),
                ('Memphis Depay', 'FWD', 10, 'Corinthians', 32, False, True, 'FIT', '')
            ],
            'Uruguai': [
                ('Sergio Rochet', 'GK', 1, 'Internacional', 33, False, False, 'FIT', ''),
                ('José María Giménez', 'DEF', 2, 'Atlético de Madrid', 31, True, True, 'FIT', 'Capitão'),
                ('Ronald Araújo', 'DEF', 4, 'Barcelona', 27, False, True, 'FIT', ''),
                ('Mathías Olivera', 'DEF', 16, 'Napoli', 28, False, False, 'FIT', ''),
                ('Federico Valverde', 'MID', 15, 'Real Madrid', 27, False, True, 'FIT', 'Craque e motor do meio-campo'),
                ('Rodrigo Bentancur', 'MID', 6, 'Tottenham', 28, False, True, 'FIT', ''),
                ('Manuel Ugarte', 'MID', 5, 'Manchester United', 25, False, False, 'FIT', ''),
                ('Nicolás de la Cruz', 'MID', 7, 'Flamengo', 29, False, False, 'FIT', ''),
                ('Giorgian de Arrascaeta', 'MID', 10, 'Flamengo', 32, False, False, 'FIT', ''),
                ('Darwin Núñez', 'FWD', 19, 'Liverpool', 26, False, True, 'FIT', 'Referência goleadora'),
                ('Facundo Pellistri', 'FWD', 11, 'Panathinaikos', 24, False, False, 'FIT', '')
            ],
            'Colômbia': [
                ('Camilo Vargas', 'GK', 12, 'Atlas', 37, False, False, 'FIT', ''),
                ('Davinson Sánchez', 'DEF', 23, 'Galatasaray', 30, False, False, 'FIT', ''),
                ('Daniel Muñoz', 'DEF', 21, 'Crystal Palace', 30, False, True, 'FIT', ''),
                ('Johan Mojica', 'DEF', 17, 'Mallorca', 33, False, False, 'FIT', ''),
                ('Jefferson Lerma', 'MID', 16, 'Crystal Palace', 31, False, False, 'FIT', ''),
                ('Richard Ríos', 'MID', 6, 'Palmeiras', 26, False, True, 'FIT', ''),
                ('Jhon Arias', 'MID', 11, 'Fluminense', 28, False, True, 'FIT', ''),
                ('James Rodríguez', 'MID', 10, 'Rayo Vallecano', 34, True, True, 'FIT', 'Capitão e maestro da criação'),
                ('Luis Díaz', 'FWD', 7, 'Liverpool', 29, False, True, 'FIT', 'Craque e maior artilheiro do ciclo'),
                ('Jhon Durán', 'FWD', 14, 'Aston Villa', 22, False, True, 'FIT', ''),
                ('Rafael Santos Borré', 'FWD', 19, 'Internacional', 30, False, False, 'FIT', '')
            ],
            'México': [
                ('Guillermo Ochoa', 'GK', 13, 'AVS Futebol', 40, True, True, 'FIT', 'Lenda das Copas'),
                ('Luis Malagón', 'GK', 1, 'América-MEX', 29, False, False, 'FIT', ''),
                ('César Montes', 'DEF', 3, 'Lokomotiv Moscou', 29, False, False, 'FIT', ''),
                ('Johan Vásquez', 'DEF', 5, 'Genoa', 27, False, False, 'FIT', ''),
                ('Edson Álvarez', 'MID', 4, 'West Ham', 28, False, True, 'FIT', 'Pilar defensivo'),
                ('Luis Chávez', 'MID', 24, 'Dínamo Moscou', 30, False, False, 'FIT', ''),
                ('Orbelín Pineda', 'MID', 17, 'AEK Atenas', 30, False, False, 'FIT', ''),
                ('Santiago Giménez', 'FWD', 11, 'Feyenoord', 25, False, True, 'FIT', 'Goleador titular'),
                ('Hirving Lozano', 'FWD', 22, 'San Diego FC', 30, False, True, 'FIT', ''),
                ('Raúl Jiménez', 'FWD', 9, 'Fulham', 35, False, False, 'FIT', '')
            ],
            'EUA': [
                ('Matt Turner', 'GK', 1, 'Crystal Palace', 32, False, False, 'FIT', ''),
                ('Chris Richards', 'DEF', 3, 'Crystal Palace', 26, False, False, 'FIT', ''),
                ('Antonee Robinson', 'DEF', 5, 'Fulham', 28, False, True, 'FIT', ''),
                ('Sergiño Dest', 'DEF', 2, 'PSV Eindhoven', 25, False, False, 'FIT', ''),
                ('Tyler Adams', 'MID', 4, 'Bournemouth', 27, True, True, 'FIT', 'Capitão'),
                ('Weston McKennie', 'MID', 8, 'Juventus', 27, False, True, 'FIT', ''),
                ('Yunus Musah', 'MID', 6, 'AC Milan', 23, False, False, 'FIT', ''),
                ('Christian Pulisic', 'FWD', 10, 'AC Milan', 27, False, True, 'FIT', 'Capitão América / Craque'),
                ('Timothy Weah', 'FWD', 21, 'Juventus', 26, False, False, 'FIT', ''),
                ('Folarin Balogun', 'FWD', 20, 'Monaco', 24, False, True, 'FIT', '')
            ],
            'Marrocos': [
                ('Yassine Bounou', 'GK', 1, 'Al-Hilal', 35, False, True, 'FIT', 'Goleiro de elite'),
                ('Achraf Hakimi', 'DEF', 2, 'Paris Saint-Germain', 27, False, True, 'FIT', 'Melhor lateral direito do mundo'),
                ('Nayef Aguerd', 'DEF', 5, 'Real Sociedad', 30, False, False, 'FIT', ''),
                ('Noussair Mazraoui', 'DEF', 3, 'Manchester United', 28, False, True, 'FIT', ''),
                ('Sofyan Amrabat', 'MID', 4, 'Fenerbahçe', 29, False, True, 'FIT', ''),
                ('Azzedine Ounahi', 'MID', 8, 'Panathinaikos', 26, False, False, 'FIT', ''),
                ('Brahim Díaz', 'MID', 10, 'Real Madrid', 26, False, True, 'FIT', 'Reforço estelar'),
                ('Hakim Ziyech', 'FWD', 7, 'Galatasaray', 33, True, False, 'FIT', 'Capitão'),
                ('Youssef En-Nesyri', 'FWD', 19, 'Fenerbahçe', 29, False, True, 'FIT', '')
            ],
            'Japão': [
                ('Zion Suzuki', 'GK', 1, 'Parma', 23, False, False, 'FIT', ''),
                ('Ko Itakura', 'DEF', 4, 'Borussia Mönchengladbach', 29, False, False, 'FIT', ''),
                ('Takehiro Tomiyasu', 'DEF', 16, 'Arsenal', 27, False, True, 'DOUBT', 'Trabalho de fortalecimento no joelho'),
                ('Wataru Endo', 'MID', 6, 'Liverpool', 33, True, True, 'FIT', 'Capitão dos Samurais'),
                ('Hidemasa Morita', 'MID', 5, 'Sporting CP', 31, False, False, 'FIT', ''),
                ('Takefusa Kubo', 'MID', 20, 'Real Sociedad', 25, False, True, 'FIT', 'Mago criativo'),
                ('Kaoru Mitoma', 'FWD', 7, 'Brighton', 29, False, True, 'FIT', 'Drible devastador'),
                ('Takumi Minamino', 'FWD', 8, 'Monaco', 31, False, False, 'FIT', ''),
                ('Ritsu Doan', 'FWD', 10, 'Freiburg', 28, False, False, 'FIT', ''),
                ('Ayase Ueda', 'FWD', 9, 'Feyenoord', 27, False, False, 'FIT', '')
            ],
            'Bélgica': [
                ('Koen Casteels', 'GK', 1, 'Al-Qadsiah', 34, False, False, 'FIT', ''),
                ('Wout Faes', 'DEF', 4, 'Leicester City', 28, False, False, 'FIT', ''),
                ('Timothy Castagne', 'DEF', 21, 'Fulham', 30, False, False, 'FIT', ''),
                ('Amadou Onana', 'MID', 6, 'Aston Villa', 24, False, True, 'FIT', ''),
                ('Youri Tielemans', 'MID', 8, 'Aston Villa', 29, False, False, 'FIT', ''),
                ('Kevin De Bruyne', 'MID', 7, 'Manchester City', 34, True, True, 'FIT', 'Capitão e maestro histórico'),
                ('Jérémy Doku', 'FWD', 11, 'Manchester City', 24, False, True, 'FIT', 'Velocidade e 1v1'),
                ('Leandro Trossard', 'FWD', 9, 'Arsenal', 31, False, False, 'FIT', ''),
                ('Romelu Lukaku', 'FWD', 10, 'Napoli', 33, False, True, 'FIT', 'Maior artilheiro belga')
            ],
            'Croácia': [
                ('Dominik Livaković', 'GK', 1, 'Fenerbahçe', 31, False, True, 'FIT', ''),
                ('Joško Gvardiol', 'DEF', 4, 'Manchester City', 24, False, True, 'FIT', 'Defensor de classe mundial'),
                ('Josip Šutalo', 'DEF', 6, 'Ajax', 26, False, False, 'FIT', ''),
                ('Josip Stanišić', 'DEF', 2, 'Bayern de Munique', 26, False, False, 'FIT', ''),
                ('Luka Modrić', 'MID', 10, 'Real Madrid', 40, True, True, 'FIT', 'Capitão eterno e lenda da Croácia'),
                ('Mateo Kovačić', 'MID', 8, 'Manchester City', 32, False, True, 'FIT', ''),
                ('Lovro Majer', 'MID', 7, 'Wolfsburg', 28, False, False, 'FIT', ''),
                ('Andrej Kramarić', 'FWD', 9, 'Hoffenheim', 35, False, False, 'FIT', ''),
                ('Ante Budimir', 'FWD', 17, 'Osasuna', 34, False, False, 'FIT', '')
            ]
        }

        # Modelos base genéricos para as outras seleções completarem os 48 países
        def generate_squad_for_team(team_obj):
            t_name = team_obj.name
            t_str = team_obj.strength
            return [
                (f"Goleiro Titular ({t_name})", 'GK', 1, f"Clube Principal {t_name}", 28, False, False, 'FIT', ''),
                (f"Goleiro Reserva ({t_name})", 'GK', 12, f"Liga Nacional {t_name}", 25, False, False, 'FIT', ''),
                (f"Zagueiro Central ({t_name})", 'DEF', 3, f"FC {t_name}", 29, True, True, 'FIT', 'Líder defensivo e capitão'),
                (f"Zagueiro ({t_name})", 'DEF', 4, f"Sporting {t_name}", 26, False, False, 'FIT', ''),
                (f"Lateral Direito ({t_name})", 'DEF', 2, f"Atlético {t_name}", 27, False, False, 'FIT', ''),
                (f"Lateral Esquerdo ({t_name})", 'DEF', 6, f"Real {t_name}", 24, False, False, 'FIT', ''),
                (f"Volante de Marcação ({t_name})", 'MID', 5, f"United {t_name}", 27, False, False, 'FIT', ''),
                (f"Meio-Campista Criador ({t_name})", 'MID', 8, f"Internacional {t_name}", 26, False, True, 'FIT', 'Principal armador'),
                (f"Camisa 10 ({t_name})", 'MID', 10, f"Premier {t_name}", 25, False, True, 'FIT', 'Craque e maestro'),
                (f"Ponta Veloz ({t_name})", 'FWD', 7, f"Olympique {t_name}", 23, False, False, 'FIT', ''),
                (f"Ponta Esquerdo ({t_name})", 'FWD', 11, f"City {t_name}", 24, False, False, 'FIT', ''),
                (f"Centroavante ({t_name})", 'FWD', 9, f"Bayer {t_name}", 28, False, True, 'FIT', 'Goleador da equipe')
            ]

        all_teams = Team.objects.all()
        created_players_count = 0
        teams_processed = 0

        for team in all_teams:
            # Limpar jogadores antigos se houver para atualizar com dados novos
            team.players.all().delete()

            players_data = rosters.get(team.name, generate_squad_for_team(team))

            for p_name, pos, num, club, age, is_cap, is_key, inj_status, inj_notes in players_data:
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
                    injury_notes=inj_notes
                )
                created_players_count += 1

            # Executa o motor híbrido de IA para gerar/atualizar o panorama tático
            generate_or_refresh_team_intel(team)
            teams_processed += 1

        self.stdout.write(self.style.SUCCESS(
            f"✅ Sucesso! {created_players_count} convocados cadastrados e {teams_processed} panoramas táticos de IA criados para as 48 seleções."
        ))
