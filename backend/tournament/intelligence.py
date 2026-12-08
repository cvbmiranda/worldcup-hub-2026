"""
Módulo de Inteligência Tática e Análise Híbrida (Mídia + IA)
WorldCup Hub 2026 — Data de corte: 10 de junho de 2026 (véspera da abertura).

Consolida técnicos oficiais, Ranking FIFA pré-Copa (junho/2026), esquemas táticos,
força estimada e panoramas editoriais para todas as 48 seleções dos grupos A ao L.
"""

from .models import Team, Player, TeamIntel


def get_curated_team_metadata():
    """
    Metadados verificados das 48 seleções participantes da Copa do Mundo FIFA 2026
    na data de corte de 10 de junho de 2026 (pré-abertura).
    """
    return {
        # ================= GRUPO A =================
        'México': {
            'coach': 'Javier Aguirre',
            'formation': '4-3-3',
            'fifa_ranking': 14,
            'strength': 83.0,
            'recent_form': 'V-E-V-D-V',
            'tactical_style': 'Pressão intensa em casa, marcação agressiva e jogo pelos corredores',
            'strengths': [
                'Fator casa no Estádio Azteca e apoio massivo da torcida',
                'Liderança de Edson Álvarez no meio-campo e experiência de Raúl Jiménez',
                'Solidez defensiva com Johan Vásquez',
            ],
            'weaknesses': [
                'Pressão histórica por campanha longa como anfitrião',
                'Oscilação na criação contra blocos baixos',
            ],
            'media_sentiment': 'Anfitrião sob Alta Expectativa',
            'media_sources': ['TUDN', 'Record MX', 'ESPN Deportes'],
            'press_summary': 'Na véspera da abertura no Azteca, a imprensa mexicana destaca o trabalho pragmático de Javier Aguirre e a necessidade de transformar o mando de campo em classificação segura.',
            'ai_analysis_template': 'O México de Javier Aguirre chega à abertura apostando em um 4-3-3 combativo, explorando o ritmo elevado nos primeiros minutos e a presença de área de Raúl Jiménez.',
        },
        'África do Sul': {
            'coach': 'Hugo Broos',
            'formation': '4-2-3-1',
            'fifa_ranking': 60,
            'strength': 71.0,
            'recent_form': 'V-E-V-E-D',
            'tactical_style': 'Organização coletiva, saída apoiada e transições rápidas pelos lados',
            'strengths': [
                'Segurança e liderança do capitão Ronwen Williams no gol',
                'Intensidade de Teboho Mokoena no meio-campo',
                'Velocidade de Lyle Foster e Relebohile Mofokeng no ataque',
            ],
            'weaknesses': [
                'Menor rodagem em jogos de Copa contra potências europeias',
                'Vulnerabilidade em bolas aéreas defensivas',
            ],
            'media_sentiment': 'Equipe Organizada / Potencial Surpresa',
            'media_sources': ['SuperSport', 'CAF Online', 'FIFA Media Hub'],
            'press_summary': 'Sob comando de Hugo Broos, os Bafana Bafana chegam com base entrosada e confiança elevada para a estreia diante do anfitrião México.',
            'ai_analysis_template': 'A África do Sul estrutura-se em um 4-2-3-1 disciplinado, priorizando a compactação central e saídas velozes pelas pontas.',
        },
        'Coreia do Sul': {
            'coach': 'Hong Myung-bo',
            'formation': '4-2-3-1',
            'fifa_ranking': 25,
            'strength': 79.0,
            'recent_form': 'V-V-E-V-E',
            'tactical_style': 'Alta intensidade sem bola, disciplina tática e ataques verticais',
            'strengths': [
                'Liderança e finalização de Son Heung-min',
                'Imposição física de Kim Min-jae na zaga',
                'Criatividade de Lee Kang-in entre linhas',
            ],
            'weaknesses': [
                'Dependência da inspiração do trio principal em jogos fechados',
                'Espaços concedidos nas transições defensivas',
            ],
            'media_sentiment': 'Candidata Firme ao Mata-Mata',
            'media_sources': ['Korea JoongAng Daily', 'Yonhap', 'ESPN'],
            'press_summary': 'A mídia sul-coreana deposita confiança na combinação de experiência de Son Heung-min e qualidade técnica de Lee Kang-in sob Hong Myung-bo.',
            'ai_analysis_template': 'A Coreia do Sul combina pressão coordenada com verticalidade imediata para acionar Son Heung-min em velocidade.',
        },
        'Rep. Tcheca': {
            'coach': 'Miroslav Koubek',
            'formation': '3-4-2-1',
            'fifa_ranking': 40,
            'strength': 76.0,
            'recent_form': 'V-E-V-D-V',
            'tactical_style': 'Jogo físico, bolas paradas fortes e ataque direto',
            'strengths': [
                'Força aérea e bolas paradas com Tomáš Souček e Ladislav Krejčí',
                'Poder de finalização de Patrik Schick na área',
                'Disciplina tática em jogos truncados',
            ],
            'weaknesses': [
                'Menor velocidade de recomposição contra pontas ágeis',
                'Dificuldade para propor posse prolongada',
            ],
            'media_sentiment': 'Adversário Físico e Perigoso',
            'media_sources': ['iDNES', 'UEFA.com', 'ESPN'],
            'press_summary': 'Sob o experiente Miroslav Koubek, a seleção tcheca aposta em solidez defensiva e força nas bolas paradas para avançar no Grupo A.',
            'ai_analysis_template': 'A República Tcheca atua com três zagueiros e forte presença física no meio, buscando cruzamentos e segundas bolas para Patrik Schick.',
        },

        # ================= GRUPO B =================
        'Canadá': {
            'coach': 'Jesse Marsch',
            'formation': '4-2-3-1',
            'fifa_ranking': 30,
            'strength': 78.0,
            'recent_form': 'V-E-V-D-V',
            'tactical_style': 'Pressão alta agressiva, intensidade física e transições verticais',
            'strengths': [
                'Fator casa e intensidade tática implementada por Jesse Marsch',
                'Faro de gol de Jonathan David no comando de ataque',
                'Velocidade pelos lados com Alphonso Davies e Tajon Buchanan',
            ],
            'weaknesses': [
                'Preocupação física com Alphonso Davies às vésperas da estreia',
                'Exposição nas costas da linha alta',
            ],
            'media_sentiment': 'Anfitrião Agressivo / Atenção ao DM de Davies',
            'media_sources': ['TSN', 'The Athletic', 'Sportsnet'],
            'press_summary': 'A imprensa canadense destaca a evolução competitiva sob Jesse Marsch e acompanha de perto o condicionamento físico de Alphonso Davies para a estreia.',
            'ai_analysis_template': 'O Canadá de Jesse Marsch pratica pressão alta contínua e transições verticais velozes para abastecer Jonathan David.',
        },
        'Bósnia': {
            'coach': 'Sergej Barbarez',
            'formation': '3-5-2',
            'fifa_ranking': 64,
            'strength': 71.0,
            'recent_form': 'E-V-D-E-V',
            'tactical_style': 'Bloco médio compacto, jogo apoiado no pivô e experiência em bolas paradas',
            'strengths': [
                'Liderança e faro de gol do veterano Edin Džeko',
                'Força física de Sead Kolašinac pelo lado esquerdo',
                'Espírito competitivo em confrontos eliminatórios',
            ],
            'weaknesses': [
                'Ritmo defensivo contra ataques de alta velocidade',
                'Profundidade reduzida no banco de reservas',
            ],
            'media_sentiment': 'Retorno Histórico ao Mundial',
            'media_sources': ['Klix.ba', 'UEFA.com', 'FIFA Media Hub'],
            'press_summary': 'Comandada por Sergej Barbarez e liderada em campo por Edin Džeko, a Bósnia busca surpreender no competitivo Grupo B.',
            'ai_analysis_template': 'A Bósnia aposta em um 3-5-2 compacto para proteger o corredor central e explorar o pivô de Edin Džeko no último terço.',
        },
        'Qatar': {
            'coach': 'Julen Lopetegui',
            'formation': '4-3-3',
            'fifa_ranking': 56,
            'strength': 70.0,
            'recent_form': 'V-D-E-V-D',
            'tactical_style': 'Posse organizada sob Lopetegui e ataques rápidos com Akram Afif',
            'strengths': [
                'Criatividade e poder decisivo de Akram Afif',
                'Entrosamento ofensivo com Almoez Ali',
                'Organização tática trazida por Julen Lopetegui',
            ],
            'weaknesses': [
                'Intensidade física inferior diante de seleções europeias',
                'Fragilidade defensiva sob pressão alta contínua',
            ],
            'media_sentiment': 'Em Busca de Redenção em Copas',
            'media_sources': ['beIN Sports', 'Al Kass', 'AFC Media'],
            'press_summary': 'Agora sob o comando de Julen Lopetegui, o Qatar busca mostrar evolução competitiva apoiado na dupla Akram Afif e Almoez Ali.',
            'ai_analysis_template': 'Lopetegui busca dar maior controle de posse ao Qatar, acionando Akram Afif em zonas de desequilíbrio individual.',
        },
        'Suíça': {
            'coach': 'Murat Yakin',
            'formation': '3-4-2-1',
            'fifa_ranking': 19,
            'strength': 82.0,
            'recent_form': 'V-V-E-V-E',
            'tactical_style': 'Consistência tática, posse segura e solidez defensiva',
            'strengths': [
                'Comando de ritmo e liderança de Granit Xhaka',
                'Segurança defensiva com Manuel Akanji e Yann Sommer',
                'Regularidade histórica em fases de grupos de Copas',
            ],
            'weaknesses': [
                'Oscilação na eficiência de finalização contra defesas fechadas',
                'Dependência do equilíbrio de Xhaka na saída de bola',
            ],
            'media_sentiment': 'Seleção Sólida / Favorita à Vaga no Grupo B',
            'media_sources': ['Blick', 'SRF Sport', 'UEFA.com'],
            'press_summary': 'A imprensa europeia vê a Suíça de Murat Yakin como a equipe mais estável e taticamente madura do Grupo B.',
            'ai_analysis_template': 'A Suíça opera em um 3-4-2-1 muito disciplinado, com Granit Xhaka ditando a progressão e excelente proteção da área.',
        },

        # ================= GRUPO C =================
        'Brasil': {
            'coach': 'Carlo Ancelotti',
            'formation': '4-2-3-1',
            'fifa_ranking': 6,
            'strength': 90.0,
            'recent_form': 'V-V-E-V-V',
            'tactical_style': 'Equilíbrio posicional de Ancelotti, liberdade criativa e transições agudas pelos lados',
            'strengths': [
                'Protagonismo absoluto de Vinicius Junior e Raphinha no ataque',
                'Experiência vencedora de Carlo Ancelotti em jogos grandes',
                'Espinha dorsal experiente com Alisson, Marquinhos, Gabriel Magalhães, Casemiro e Bruno Guimarães',
            ],
            'weaknesses': [
                'Baixas pesadas no DM pré-Copa: Rodrygo (LCA), Éder Militão (coxa) e Estêvão (posterior)',
                'Dúvida sobre o ritmo físico de Neymar (estiramento na panturrilha)',
            ],
            'media_sentiment': 'Favorito ao Hexa sob Ancelotti / Atenção ao DM',
            'media_sources': ['GloboEsporte', 'ESPN Brasil', 'Marca', 'The Athletic'],
            'press_summary': 'Na véspera da Copa, a estreia de Carlo Ancelotti em Mundiais e o retorno de Neymar na lista de 26 dominam o noticiário, equilibrados pela preocupação com os cortes por lesão de Rodrygo, Militão e Estêvão.',
            'ai_analysis_template': 'O Brasil de Carlo Ancelotti chega estruturado em um 4-2-3-1 pragmático e adaptável, dando liberdade a Vinicius Junior e Raphinha enquanto administra a carga física de Neymar na fase de grupos.',
        },
        'Marrocos': {
            'coach': 'Mohamed Ouahbi',
            'formation': '4-3-3',
            'fifa_ranking': 7,
            'strength': 87.0,
            'recent_form': 'V-V-V-E-V',
            'tactical_style': 'Compactação defensiva de elite e saídas velozes pelos flancos',
            'strengths': [
                'Top 7 do Ranking FIFA pré-Copa com defesa liderada por Bounou e Aguerd',
                'Força ofensiva pelos lados com Achraf Hakimi e Brahim Díaz',
                'Transição geracional bem conduzida por Mohamed Ouahbi',
            ],
            'weaknesses': [
                'Pressão por repetir a campanha histórica de 2022',
                'Eficiência ofensiva contra blocos muito baixos',
            ],
            'media_sentiment': 'Potência Global / Principal Rival do Brasil no Grupo C',
            'media_sources': ['Le360 Sport', 'L\'Équipe', 'CAF Online'],
            'press_summary': 'Sétimo colocado no Ranking FIFA de junho de 2026, Marrocos chega sob comando de Mohamed Ouahbi tratado como candidato real às fases decisivas.',
            'ai_analysis_template': 'Marrocos mantém a solidez defensiva característica e ganha agressividade criativa com Brahim Díaz e as projeções de Achraf Hakimi.',
        },
        'Haiti': {
            'coach': 'Sébastien Migné',
            'formation': '4-4-2',
            'fifa_ranking': 83,
            'strength': 64.0,
            'recent_form': 'E-D-V-D-E',
            'tactical_style': 'Bloco baixo compacto e contra-ataques diretos',
            'strengths': [
                'Presença física de Frantzdy Pierrot no ataque',
                'Qualidade técnica de Jean-Ricner Bellegarde no meio-campo',
                'Velocidade de Duckens Nazon em transição',
            ],
            'weaknesses': [
                'Forte desnível técnico diante de Brasil e Marrocos no Grupo C',
                'Fragilidade defensiva sob pressão sustentada',
            ],
            'media_sentiment': 'Zebra Histórica em Retorno ao Mundial',
            'media_sources': ['CONCACAF', 'FIFA Media Hub', 'ESPN'],
            'press_summary': 'De volta à Copa do Mundo após décadas, o Haiti de Sébastien Migné entra sem pressão no Grupo C apostando em transições rápidas.',
            'ai_analysis_template': 'O Haiti prioriza duas linhas compactas de quatro jogadores para fechar o centro e acionar Pierrot e Nazon em campo aberto.',
        },
        'Escócia': {
            'coach': 'Steve Clarke',
            'formation': '3-4-2-1',
            'fifa_ranking': 42,
            'strength': 75.0,
            'recent_form': 'V-E-D-V-E',
            'tactical_style': 'Intensidade física, chegadas de meio-campistas e força nas bolas paradas',
            'strengths': [
                'Chegada artilheira de Scott McTominay na área',
                'Liderança e intensidade de Andy Robertson e John McGinn',
                'Trabalho longevo e coeso sob Steve Clarke',
            ],
            'weaknesses': [
                'Falta de um centroavante de elite mundial',
                'Dificuldade diante de ataques muito técnicos no 1v1',
            ],
            'media_sentiment': 'Competitiva / Luta Direta pela Classificação',
            'media_sources': ['BBC Scotland', 'The Scotsman', 'Sky Sports'],
            'press_summary': 'Com McTominay em grande fase no Napoli e o entrosamento construído por Steve Clarke, a Escócia sonha com sua primeira classificação ao mata-mata.',
            'ai_analysis_template': 'A Escócia aposta em duelos físicos intensos no meio-campo e infiltrações surpresa de McTominay e McGinn.',
        },

        # ================= GRUPO D =================
        'EUA': {
            'coach': 'Mauricio Pochettino',
            'formation': '4-2-3-1',
            'fifa_ranking': 17,
            'strength': 82.0,
            'recent_form': 'V-V-E-D-V',
            'tactical_style': 'Pressão alta moderna, intensidade atlética e jogo vertical',
            'strengths': [
                'Fator casa e ambição máxima sob Mauricio Pochettino',
                'Liderança técnica de Christian Pulisic',
                'Amplitude e vigor físico com Antonee Robinson e Weston McKennie',
            ],
            'weaknesses': [
                'Cobrança intensa da mídia local por campanha histórica',
                'Oscilações defensivas quando a pressão alta é superada',
            ],
            'media_sentiment': 'Anfitrião Ambicioso na Era Pochettino',
            'media_sources': ['The Athletic US', 'ESPN FC', 'Fox Sports'],
            'press_summary': 'Jogando em casa sob comando de Mauricio Pochettino, os EUA encaram o Mundial de 2026 como o maior teste da história de sua seleção masculina.',
            'ai_analysis_template': 'Pochettino busca um time agressivo sem a bola, com Pulisic flutuando por dentro para abrir o corredor esquerdo a Antonee Robinson.',
        },
        'Paraguai': {
            'coach': 'Gustavo Alfaro',
            'formation': '4-4-2',
            'fifa_ranking': 41,
            'strength': 76.0,
            'recent_form': 'V-E-V-V-E',
            'tactical_style': 'Solidez defensiva sul-americana, bola parada forte e transições velozes',
            'strengths': [
                'Revitalização tática e defensiva sob Gustavo Alfaro',
                'Liderança de Gustavo Gómez na zaga',
                'Desequilíbrio individual de Julio Enciso e Miguel Almirón',
            ],
            'weaknesses': [
                'Baixa média de gols quando precisa propor o jogo',
                'Dependência das arrancadas de Enciso e Almirón',
            ],
            'media_sentiment': 'Albirroja Revitalizada / Osso Duro no Grupo D',
            'media_sources': ['ABC Color', 'ESPN Sur', 'CONMEBOL'],
            'press_summary': 'A chegada de Gustavo Alfaro devolveu competitividade à Albirroja, que chega à Copa como um adversário extremamente difícil de ser vazado.',
            'ai_analysis_template': 'O Paraguai fecha os espaços internos com rigor e aposta na velocidade de Almirón e na criatividade de Enciso em contra-ataques.',
        },
        'Austrália': {
            'coach': 'Tony Popovic',
            'formation': '3-4-2-1',
            'fifa_ranking': 27,
            'strength': 77.0,
            'recent_form': 'V-E-V-E-V',
            'tactical_style': 'Solidez estrutural, força aérea e transições diretas',
            'strengths': [
                'Domínio aéreo e bolas paradas com Harry Souttar',
                'Experiência de Mathew Ryan e motor de Jackson Irvine',
                'Fator surpresa e velocidade de Nestory Irankunda',
            ],
            'weaknesses': [
                'Criação limitada diante de defesas bem postadas',
                'Transição defensiva quando os alas sobem',
            ],
            'media_sentiment': 'Socceroos Disciplinados / Briga Aberta no Grupo D',
            'media_sources': ['Optus Sport', 'Fox Sports Australia', 'AFC Media'],
            'press_summary': 'Sob Tony Popovic, a Austrália combina sua tradicional força física e aérea com o talento explosivo do jovem Nestory Irankunda.',
            'ai_analysis_template': 'A Austrália prioriza uma linha defensiva robusta e busca acelerar pelos flancos com Irankunda e bolas paradas para Souttar.',
        },
        'Turquia': {
            'coach': 'Vincenzo Montella',
            'formation': '4-2-3-1',
            'fifa_ranking': 22,
            'strength': 81.0,
            'recent_form': 'V-V-E-V-D',
            'tactical_style': 'Posse técnica, talento jovem entre linhas e bolas paradas precisas',
            'strengths': [
                'Regência de Hakan Çalhanoğlu no meio-campo',
                'Talento geracional de Arda Güler e Kenan Yıldız',
                'Trabalho ofensivo consolidado de Vincenzo Montella',
            ],
            'weaknesses': [
                'Oscilações emocionais e defensivas em jogos abertos',
                'Exposição contra contra-ataques rápidos',
            ],
            'media_sentiment': 'Geração Talentosa / Candidata a Surpresa',
            'media_sources': ['Fanatik', 'TRT Spor', 'UEFA.com'],
            'press_summary': 'Empolgada pela dupla Arda Güler e Kenan Yıldız sob comando de Montella, a Turquia chega como forte postulante à liderança do Grupo D.',
            'ai_analysis_template': 'Montella explora a mobilidade de Arda Güler e Kenan Yıldız nos meio-espaços, municiados pelos passes longos de Çalhanoğlu.',
        },

        # ================= GRUPO E =================
        'Alemanha': {
            'coach': 'Julian Nagelsmann',
            'formation': '4-2-3-1',
            'fifa_ranking': 10,
            'strength': 88.0,
            'recent_form': 'V-V-E-V-V',
            'tactical_style': 'Gegenpressing coordenado, posse vertical e ocupação dos meio-espaços',
            'strengths': [
                'Dupla criativa de elite mundial com Jamal Musiala e Florian Wirtz',
                'Liderança de Joshua Kimmich e imposição de Antonio Rüdiger',
                'Intensidade coletiva implementada por Julian Nagelsmann',
            ],
            'weaknesses': [
                'Desfalques por lesão pré-Copa: Serge Gnabry (adutor) e Lennart Karl (coxa)',
                'Vulnerabilidade a bolas longas nas costas da defesa',
            ],
            'media_sentiment': 'Candidata de Peso / Renovada sob Nagelsmann',
            'media_sources': ['Kicker', 'Bild', 'ZDF Sport'],
            'press_summary': 'A imprensa alemã vê a equipe de Nagelsmann pronta para voltar às fases finais, apesar das baixas musculares de Gnabry e do jovem Lennart Karl.',
            'ai_analysis_template': 'Nagelsmann estrutura a Alemanha em um 4-2-3-1 fluido com Musiala e Wirtz trocando de posição constantemente para desmontar blocos compactos.',
        },
        'Curaçao': {
            'coach': 'Dick Advocaat',
            'formation': '4-2-3-1',
            'fifa_ranking': 82,
            'strength': 65.0,
            'recent_form': 'V-E-D-V-D',
            'tactical_style': 'Organização pragmática de escola holandesa e transições rápidas',
            'strengths': [
                'Experiência internacional do veterano técnico Dick Advocaat',
                'Qualidade técnica dos irmãos Juninho e Leandro Bacuna',
                'Velocidade de Kenji Gorré pelos flancos',
            ],
            'weaknesses': [
                'Estreia absoluta em Copas diante de Alemanha, Equador e Costa do Marfim',
                'Menor profundidade de elenco',
            ],
            'media_sentiment': 'Estreante Caribenha / Projeto Sólido de Advocaat',
            'media_sources': ['CONCACAF', 'NOS Sport', 'FIFA Media Hub'],
            'press_summary': 'Sob a batuta do experiente Dick Advocaat, Curaçao celebra sua histórica participação no Mundial apostando em organização e contra-ataques.',
            'ai_analysis_template': 'Curaçao busca fechar os espaços centrais com disciplina e acionar os irmãos Bacuna e Kenji Gorré nas transições.',
        },
        'Costa do Marfim': {
            'coach': 'Emerse Faé',
            'formation': '4-3-3',
            'fifa_ranking': 33,
            'strength': 78.0,
            'recent_form': 'V-V-E-D-V',
            'tactical_style': 'Força física no meio-campo, velocidade nas pontas e jogo vertical',
            'strengths': [
                'Poderio físico e chegada ao ataque com Franck Kessié e Seko Fofana',
                'Drible e velocidade de Simon Adingra pelos lados',
                'Confiança adquirida no ciclo vitorioso sob Emerse Faé',
            ],
            'weaknesses': [
                'Irregularidade defensiva em transições adversárias',
                'Oscilação na definição em jogos equilibrados',
            ],
            'media_sentiment': 'Elefantes Competitivos / Briga Direta no Grupo E',
            'media_sources': ['L\'Équipe', 'CAF Online', 'RFI'],
            'press_summary': 'Os campeões africanos de 2024 chegam sob Emerse Faé com meio-campo físico dominante para disputar vaga no equilibrado Grupo E.',
            'ai_analysis_template': 'A Costa do Marfim impõe força nos duelos centrais com Kessié e Fofana para liberar Simon Adingra no 1v1.',
        },
        'Equador': {
            'coach': 'Sebastián Beccacece',
            'formation': '3-4-2-1',
            'fifa_ranking': 23,
            'strength': 80.0,
            'recent_form': 'V-E-V-V-E',
            'tactical_style': 'Pressão intensa, solidez defensiva e vigor atlético',
            'strengths': [
                'Domínio de meio-campo com Moisés Caicedo',
                'Linha defensiva jovem e técnica liderada por Piero Hincapié',
                'Experiência goleadora do capitão Enner Valencia',
            ],
            'weaknesses': [
                'Dependência de Enner Valencia na definição das jogadas',
                'Menor volume criativo contra defesas muito recuadas',
            ],
            'media_sentiment': 'Defesa Sólida / Forte Candidato ao Mata-Mata',
            'media_sources': ['El Universo', 'ESPN Ecuador', 'CONMEBOL'],
            'press_summary': 'Com uma das defesas mais consistentes das Eliminatórias Sul-Americanas sob Beccacece, o Equador chega com status de candidato firme no Grupo E.',
            'ai_analysis_template': 'Beccacece combina intensidade sem bola e saída limpa com Hincapié e Caicedo, sufocando a construção rival.',
        },

        # ================= GRUPO F =================
        'Holanda': {
            'coach': 'Ronald Koeman',
            'formation': '4-2-3-1',
            'fifa_ranking': 8,
            'strength': 86.0,
            'recent_form': 'V-E-V-V-D',
            'tactical_style': 'Estrutura defensiva sólida, posse progressiva e alas ofensivos',
            'strengths': [
                'Liderança de Virgil van Dijk e controle de ritmo de Frenkie de Jong',
                'Eficiência de Cody Gakpo em grandes torneios',
                'Força pelos corredores com Dumfries e Frimpong',
            ],
            'weaknesses': [
                'Baixas pesadas no DM pré-Copa: Xavi Simons (LCA), Matthijs de Ligt (costas) e Jurriën Timber (virilha)',
                'Redução na criatividade entre linhas sem Xavi Simons',
            ],
            'media_sentiment': 'Tradição Forte / Abalada por Lesões Pré-Copa',
            'media_sources': ['De Telegraaf', 'Voetbal International', 'NOS Sport'],
            'press_summary': 'A imprensa holandesa destaca o impacto das baixas de última hora de Xavi Simons, De Ligt e Jurriën Timber (substituído por Geertruida), exigindo protagonismo de Van Dijk, De Jong e Gakpo.',
            'ai_analysis_template': 'Ronald Koeman ajusta a Holanda com base na segurança de Van Dijk e na saída de Frenkie de Jong, explorando a velocidade de Gakpo e Frimpong.',
        },
        'Japão': {
            'coach': 'Hajime Moriyasu',
            'formation': '3-4-2-1',
            'fifa_ranking': 18,
            'strength': 82.0,
            'recent_form': 'V-V-V-E-V',
            'tactical_style': 'Disciplina coletiva, pressão coordenada e velocidade técnica',
            'strengths': [
                'Desequilíbrio individual com Kaoru Mitoma e Takefusa Kubo',
                'Liderança e equilíbrio do capitão Wataru Endo',
                'Continuidade tática consolidada sob Hajime Moriyasu',
            ],
            'weaknesses': [
                'Desfalque de Takumi Minamino (ruptura de LCA)',
                'Desvantagem física em bolas aéreas defensivas',
            ],
            'media_sentiment': 'Maior Potência Asiática / Ameaça Real no Grupo F',
            'media_sources': ['Nikkan Sports', 'Kyodo News', 'Japan Times'],
            'press_summary': 'Mesmo sem o lesionado Minamino, os Samurais Azuis chegam com a geração tecnicamente mais qualificada de sua história.',
            'ai_analysis_template': 'O Japão alterna pressão alta organizada com ataques verticais fulminantes conduzidos por Mitoma e Kubo.',
        },
        'Suécia': {
            'coach': 'Graham Potter',
            'formation': '4-4-2',
            'fifa_ranking': 38,
            'strength': 79.0,
            'recent_form': 'V-V-E-D-V',
            'tactical_style': 'Ataque vertical letal com dupla de centroavantes e organização moderna',
            'strengths': [
                'Dupla ofensiva temível com Viktor Gyökeres e Alexander Isak',
                'Criatividade de Dejan Kulusevski pelo lado direito',
                'Organização tática moderna sob Graham Potter',
            ],
            'weaknesses': [
                'Equilíbrio defensivo ao jogar com três atacantes agressivos',
                'Transição defensiva quando perde a posse no ataque',
            ],
            'media_sentiment': 'Ataque de Elite / Grande Ameaça no Grupo F',
            'media_sources': ['Aftonbladet', 'SVT Sport', 'The Athletic'],
            'press_summary': 'Sob o comando de Graham Potter e com o poder de fogo de Gyökeres, Isak e Kulusevski, a Suécia é vista como uma das equipes mais perigosas do pote inferior.',
            'ai_analysis_template': 'Graham Potter estrutura a Suécia para potencializar a força física de Gyökeres e a mobilidade de Isak em ataques diretos.',
        },
        'Tunísia': {
            'coach': 'Sabri Lamouchi',
            'formation': '4-3-3',
            'fifa_ranking': 45,
            'strength': 73.0,
            'recent_form': 'E-V-D-E-V',
            'tactical_style': 'Bloco compacto, combatividade no meio-campo e transições curtas',
            'strengths': [
                'Meio-campo combativo com Ellyes Skhiri e Aïssa Laïdouni',
                'Experiência técnica de Youssef Msakni',
                'Disciplina defensiva em jogos de poucos gols',
            ],
            'weaknesses': [
                'Baixo volume ofensivo contra seleções de primeira linha',
                'Grupo F extremamente exigente (Holanda, Japão e Suécia)',
            ],
            'media_sentiment': 'Defesa Organizada / Desafio Difícil no Grupo F',
            'media_sources': ['CAF Online', 'beIN Sports', 'L\'Équipe'],
            'press_summary': 'Comandada por Sabri Lamouchi na abertura do torneio, a Tunísia aposta na combatividade do seu meio-campo para tentar surpreender.',
            'ai_analysis_template': 'A Tunísia prioriza a proteção da zona central com Skhiri e Laïdouni para travar o ritmo de adversários mais técnicos.',
        },

        # ================= GRUPO G =================
        'Bélgica': {
            'coach': 'Rudi Garcia',
            'formation': '4-3-3',
            'fifa_ranking': 9,
            'strength': 85.0,
            'recent_form': 'V-E-V-V-D',
            'tactical_style': 'Posse vertical, amplitude com pontas velozes e foco na experiência dos líderes',
            'strengths': [
                'Visão de jogo de Kevin De Bruyne e poder de fogo de Romelu Lukaku',
                'Drible explosivo de Jérémy Doku no 1v1',
                'Reorganização competitiva sob Rudi Garcia',
            ],
            'weaknesses': [
                'Renovação ainda em curso no sistema defensivo',
                'Oscilações em jogos eliminatórios de alta pressão',
            ],
            'media_sentiment': 'Favorita do Grupo G / Novo Ciclo com Rudi Garcia',
            'media_sources': ['Le Soir', 'Het Laatste Nieuws', 'RTBF'],
            'press_summary': 'Sob o comando de Rudi Garcia, a Bélgica busca aproveitar a última grande Copa de De Bruyne e Lukaku combinada à velocidade de Doku.',
            'ai_analysis_template': 'Rudi Garcia aposta na ligação rápida entre De Bruyne, Doku e Lukaku para punir espaços deixados nas costas das defesas.',
        },
        'Egito': {
            'coach': 'Hossam Hassan',
            'formation': '4-2-3-1',
            'fifa_ranking': 29,
            'strength': 78.0,
            'recent_form': 'V-V-E-V-E',
            'tactical_style': 'Solidez coletiva e ataques rápidos acionando Salah e Marmoush',
            'strengths': [
                'Protagonismo mundial do capitão Mohamed Salah',
                'Velocidade e fase goleadora de Omar Marmoush',
                'Entrega competitiva sob o ídolo Hossam Hassan',
            ],
            'weaknesses': [
                'Construção de jogo dependente das estrelas do ataque',
                'Vulnerabilidade sob pressão alta sustentada',
            ],
            'media_sentiment': 'Faraós Confiantes com Dupla Salah-Marmoush',
            'media_sources': ['KingFut', 'CAF Online', 'beIN Sports'],
            'press_summary': 'Com Salah e Marmoush em alta na Europa e Hossam Hassan no banco, o Egito chega com forte expectativa de avançar no Grupo G.',
            'ai_analysis_template': 'O Egito compacta seu bloco médio para disparar em velocidade com Salah pela direita e Marmoush atacando a profundidade.',
        },
        'Irã': {
            'coach': 'Amir Ghalenoei',
            'formation': '4-2-3-1',
            'fifa_ranking': 20,
            'strength': 79.0,
            'recent_form': 'V-V-E-V-V',
            'tactical_style': 'Organização defensiva rígida, experiência e ataques verticais',
            'strengths': [
                'Qualidade e experiência europeia de Mehdi Taremi',
                'Regularidade no Top 20 do Ranking FIFA',
                'Experiência de Alireza Beiranvand e Saman Ghoddos',
            ],
            'weaknesses': [
                'Média de idade elevada em setores-chave',
                'Menor intensidade física em jogos de trocação aberta',
            ],
            'media_sentiment': 'Equipe Experiente / Briga Direta pela Vaga',
            'media_sources': ['AFC Media', 'Squawka', 'ESPN'],
            'press_summary': 'Vigésimo colocado no Ranking FIFA pré-Copa, o Irã de Amir Ghalenoei busca sua primeira classificação histórica ao mata-mata.',
            'ai_analysis_template': 'O Irã aposta na disciplina posicional e na eficiência de Mehdi Taremi para capitalizar transições e bolas paradas.',
        },
        'Nova Zelândia': {
            'coach': 'Darren Bazeley',
            'formation': '4-2-3-1',
            'fifa_ranking': 85,
            'strength': 66.0,
            'recent_form': 'V-V-D-E-V',
            'tactical_style': 'Jogo direto, organização defensiva e bolas paradas para Chris Wood',
            'strengths': [
                'Fase goleadora e liderança do capitão Chris Wood',
                'Dinamismo de Marko Stamenić e Liberato Cacace',
                'Força aérea em escanteios e faltas laterais',
            ],
            'weaknesses': [
                'Diferença técnica frente às demais seleções do Grupo G',
                'Dificuldade para sustentar posse sob pressão',
            ],
            'media_sentiment': 'Representante da Oceania / Aposta em Chris Wood',
            'media_sources': ['NZ Football', 'OFC Media', 'ESPN'],
            'press_summary': 'Classificada diretamente pela Oceania, a Nova Zelândia de Darren Bazeley deposita suas fichas no faro de gol de Chris Wood.',
            'ai_analysis_template': 'Os All Whites jogam de forma compacta e buscam cruzamentos e bolas longas para explorar o jogo aéreo de Chris Wood.',
        },

        # ================= GRUPO H =================
        'Espanha': {
            'coach': 'Luis de la Fuente',
            'formation': '4-3-3',
            'fifa_ranking': 2,
            'strength': 94.0,
            'recent_form': 'V-V-V-V-E',
            'tactical_style': 'Posse dominante modernizada com pontas incisivos no 1v1 e pressão alta',
            'strengths': [
                'Regência de Rodri e Pedri no meio-campo',
                'Desequilíbrio explosivo de Lamine Yamal e Nico Williams',
                'Coletivo maduro e campeão europeu sob Luis de la Fuente',
            ],
            'weaknesses': [
                'Desfalque de Fermín López (fratura no pé) e gestão de carga de Lamine Yamal',
                'Espaços às costas da linha defensiva adiantada',
            ],
            'media_sentiment': 'Grande Favorita ao Título / Vice-Líder do Ranking FIFA',
            'media_sources': ['Marca', 'AS', 'El País', 'The Athletic'],
            'press_summary': 'Vice-líder do Ranking FIFA de junho de 2026, a Espanha de Luis de la Fuente chega como a seleção de futebol mais fluido da Europa, monitorando apenas o controle de carga de Lamine Yamal.',
            'ai_analysis_template': 'A Espanha combina domínio territorial com agressividade pelos lados, usando Rodri como pivô para liberar Pedri, Olmo, Nico Williams e Lamine Yamal.',
        },
        'Cabo Verde': {
            'coach': 'Pedro Leitão Brito (Bubista)',
            'formation': '4-3-3',
            'fifa_ranking': 67,
            'strength': 69.0,
            'recent_form': 'V-E-V-D-E',
            'tactical_style': 'Solidez defensiva, entrega coletiva e transições rápidas',
            'strengths': [
                'Liderança de Vozinha no gol e do capitão Ryan Mendes',
                'Segurança de Logan Costa na zaga (nível La Liga)',
                'Trabalho contínuo e organizado de Bubista',
            ],
            'weaknesses': [
                'Estreia histórica em grupo pesadíssimo com Espanha e Uruguai',
                'Menor poder de fogo diante de defesas de elite',
            ],
            'media_sentiment': 'Estreante Histórica / Orgulho Africano',
            'media_sources': ['CAF Online', 'A Bola', 'FIFA Media Hub'],
            'press_summary': 'Os Tubarões Azuis chegam à sua primeira Copa do Mundo sob comando de Bubista com um grupo disciplinado e forte espírito coletivo.',
            'ai_analysis_template': 'Cabo Verde fecha bem a entrada da área com Logan Costa e busca acionar Ryan Mendes nas transições rápidas.',
        },
        'Arábia Saudita': {
            'coach': 'Georgios Donis',
            'formation': '4-2-3-1',
            'fifa_ranking': 61,
            'strength': 71.0,
            'recent_form': 'E-V-D-V-E',
            'tactical_style': 'Organização compacta, intensidade e transições técnicas pelos lados',
            'strengths': [
                'Liderança e talento de Salem Al-Dawsari',
                'Velocidade de Saud Abdulhamid e criatividade de Musab Al-Juwayr',
                'Experiência de Georgios Donis no futebol saudita',
            ],
            'weaknesses': [
                'Troca recente de treinador em abril de 2026 (Donis no lugar de Renard)',
                'Grupo H muito exigente com Espanha e Uruguai',
            ],
            'media_sentiment': 'Ajuste de Última Hora sob Donis',
            'media_sources': ['Arab News', 'AFC Media', 'FIFA Media Hub'],
            'press_summary': 'Com Georgios Donis assumindo em abril de 2026, a Arábia Saudita aposta na experiência de Al-Dawsari para repetir façanhas de Copas anteriores.',
            'ai_analysis_template': 'Donis busca simplificar a organização defensiva saudita e explorar a qualidade técnica de Al-Dawsari e Al-Buraikan em campo aberto.',
        },
        'Uruguai': {
            'coach': 'Marcelo Bielsa',
            'formation': '4-2-3-1',
            'fifa_ranking': 16,
            'strength': 84.0,
            'recent_form': 'V-E-V-D-V',
            'tactical_style': 'Pressão sufocante, intensidade máxima e ataques verticais',
            'strengths': [
                'Motor de meio-campo com Federico Valverde e Rodrigo Bentancur',
                'Força física e defesa firme com Ronald Araújo e Giménez',
                'Agressividade ofensiva com Darwin Núñez',
            ],
            'weaknesses': [
                'Alto desgaste físico imposto pelo modelo de Bielsa',
                'Espaços concedidos quando a primeira linha de pressão é batida',
            ],
            'media_sentiment': 'Celeste Intensa / Confronto Pesado com a Espanha',
            'media_sources': ['El País (Uruguay)', 'Ovación', 'ESPN Sur'],
            'press_summary': 'Sob Marcelo Bielsa, o Uruguai chega pronto para jogos de altíssima intensidade física, tendo o duelo com a Espanha como destaque do Grupo H.',
            'ai_analysis_template': 'O Uruguai de Bielsa pressiona homem a homem em campo ofensivo e acelera verticalmente para Darwin Núñez e Valverde.',
        },

        # ================= GRUPO I =================
        'França': {
            'coach': 'Didier Deschamps',
            'formation': '4-3-3',
            'fifa_ranking': 3,
            'strength': 93.0,
            'recent_form': 'V-V-E-V-V',
            'tactical_style': 'Solidez física, profundidade de elenco e letalidade em transições',
            'strengths': [
                'Poder decisivo de Kylian Mbappé e profundidade inigualável no elenco',
                'Solidez de William Saliba e Aurélien Tchouaméni',
                'Experiência de Didier Deschamps em seu último Mundial pelos Bleus',
            ],
            'weaknesses': [
                'Desfalque de Hugo Ekitike (tendão de Aquiles) e gestão de carga de Mbappé',
                'Momentos de lentidão ao propor jogo contra defesas muito fechadas',
            ],
            'media_sentiment': 'Superfavorita / Despedida de Deschamps',
            'media_sources': ['L\'Équipe', 'RMC Sport', 'France Football'],
            'press_summary': 'Terceira no Ranking FIFA pré-Copa, a França encara a despedida de Didier Deschamps com status de favorita, cuidando do gerenciamento físico de Kylian Mbappé.',
            'ai_analysis_template': 'Deschamps mantém o equilíbrio defensivo como base para liberar a aceleração de Mbappé, Dembélé e Olise em campo aberto.',
        },
        'Senegal': {
            'coach': 'Pape Thiaw',
            'formation': '4-3-3',
            'fifa_ranking': 15,
            'strength': 83.0,
            'recent_form': 'V-V-E-V-V',
            'tactical_style': 'Intensidade atlética, pressão coordenada e verticalidade',
            'strengths': [
                'Top 15 do Ranking FIFA com base experiente (Mané e Koulibaly)',
                'Energia de Pape Matar Sarr no meio-campo',
                'Consistência coletiva construída por Pape Thiaw',
            ],
            'weaknesses': [
                'Grupo I duríssimo com França e Noruega',
                'Oscilação na definição em jogos truncados',
            ],
            'media_sentiment': 'Potência Africana / Grupo da Morte com França e Noruega',
            'media_sources': ['CAF Online', 'L\'Équipe', 'BBC Africa'],
            'press_summary': 'No Top 15 da FIFA sob Pape Thiaw, Senegal promete duelos memoráveis contra França e Noruega no Grupo I.',
            'ai_analysis_template': 'Senegal alia imposição física na defesa com ataques diretos liderados por Sadio Mané e chegadas de Pape Matar Sarr.',
        },
        'Iraque': {
            'coach': 'Graham Arnold',
            'formation': '4-2-3-1',
            'fifa_ranking': 57,
            'strength': 70.0,
            'recent_form': 'V-E-V-D-E',
            'tactical_style': 'Disciplina defensiva de Graham Arnold e jogo direto para Aymen Hussein',
            'strengths': [
                'Experiência de Copa do Mundo do técnico Graham Arnold',
                'Presença de área do artilheiro Aymen Hussein',
                'Qualidade técnica de Zidane Iqbal e velocidade de Ali Jasim',
            ],
            'weaknesses': [
                'Chaveamento muito difícil contra França, Senegal e Noruega',
                'Dificuldade sob pressão física intensa',
            ],
            'media_sentiment': 'Retorno Histórico / Organização sob Graham Arnold',
            'media_sources': ['AFC Media', 'beIN Sports', 'FIFA Media Hub'],
            'press_summary': 'Conduzido por Graham Arnold de volta à Copa após 40 anos, o Iraque aposta em solidez defensiva e no poder aéreo de Aymen Hussein.',
            'ai_analysis_template': 'Graham Arnold organiza o Iraque em bloco médio disciplinado, explorando a técnica de Zidane Iqbal e a referência de Aymen Hussein.',
        },
        'Noruega': {
            'coach': 'Ståle Solbakken',
            'formation': '4-4-2',
            'fifa_ranking': 31,
            'strength': 81.0,
            'recent_form': 'V-V-V-E-V',
            'tactical_style': 'Ataque vertical avassalador em torno de Haaland e Ødegaard',
            'strengths': [
                'Dupla de classe mundial: Erling Haaland e Martin Ødegaard',
                'Força física adicional no ataque com Alexander Sørloth',
                'Bolas paradas ofensivas extremamente perigosas',
            ],
            'weaknesses': [
                'Vulnerabilidade defensiva contra seleções muito rápidas',
                'Estreia da geração em Copas no exigente Grupo I',
            ],
            'media_sentiment': 'Estreia de Haaland em Copas / Sensação do Grupo I',
            'media_sources': ['VG Sport', 'NRK', 'The Guardian'],
            'press_summary': 'Finalmente em uma Copa do Mundo, a Noruega de Haaland, Ødegaard e Sørloth é uma das grandes atrações da primeira fase.',
            'ai_analysis_template': 'Ståle Solbakken organiza a equipe para maximizar os passes filtrados de Ødegaard para a explosão de Haaland e Sørloth.',
        },

        # ================= GRUPO J =================
        'Argentina': {
            'coach': 'Lionel Scaloni',
            'formation': '4-3-3',
            'fifa_ranking': 1,
            'strength': 94.0,
            'recent_form': 'V-V-V-E-V',
            'tactical_style': 'Jogo associativo, posse controlada, compactação e mentalidade competitiva',
            'strengths': [
                'Líder do Ranking FIFA pré-Copa e atual campeã mundial',
                'Meio-campo de elite com Mac Allister, Enzo Fernández e De Paul',
                'Decisão de Lionel Messi, Lautaro Martínez, Julián Álvarez e Dibu Martínez',
            ],
            'weaknesses': [
                'Baixas por lesão no ciclo pré-Copa: Juan Foyth (Aquiles) e Joaquín Panichelli (LCA)',
                'Gestão física de veteranos em torneio mais longo (8 jogos até o título)',
            ],
            'media_sentiment': 'Líder da FIFA / Defensora do Título',
            'media_sources': ['Olé', 'TyC Sports', 'ESPN', 'The Guardian'],
            'press_summary': 'Número 1 do Ranking FIFA na véspera da abertura, a Argentina de Scaloni chega consolidada para defender o título na última Copa de Lionel Messi.',
            'ai_analysis_template': 'A Argentina mantém a sinergia entre posse curta e agressividade sem bola, variando entre 4-3-3 e 4-4-2 móvel para potencializar Messi e Julián Álvarez.',
        },
        'Argélia': {
            'coach': 'Vladimir Petković',
            'formation': '4-3-3',
            'fifa_ranking': 28,
            'strength': 78.0,
            'recent_form': 'V-V-E-V-E',
            'tactical_style': 'Técnica refinada, posse progressiva e apoio ofensivo pelos lados',
            'strengths': [
                'Experiência e qualidade de Riyad Mahrez e Ismaël Bennacer',
                'Apoio ofensivo de Rayan Aït-Nouri pela esquerda',
                'Experiência em Copas do técnico Vladimir Petković',
            ],
            'weaknesses': [
                'Vulnerabilidade defensiva em transições adversárias rápidas',
                'Consistência contra pressão alta europeia',
            ],
            'media_sentiment': 'Raposas do Deserto em Alta sob Petković',
            'media_sources': ['DZFoot', 'L\'Équipe', 'CAF Online'],
            'press_summary': 'De volta ao Mundial sob Vladimir Petković, a Argélia combina talento técnico e ambição na briga pela classificação no Grupo J.',
            'ai_analysis_template': 'Petković estrutura a Argélia com saída limpa por Bennacer e desequilíbrio pelos corredores com Mahrez e Aït-Nouri.',
        },
        'Áustria': {
            'coach': 'Ralf Rangnick',
            'formation': '4-2-3-1',
            'fifa_ranking': 24,
            'strength': 81.0,
            'recent_form': 'V-V-E-V-D',
            'tactical_style': 'Pressão alta implacável (Gegenpressing) e verticalidade constante',
            'strengths': [
                'Identidade coletiva ultra-intensa moldada por Ralf Rangnick',
                'Qualidade e liderança de David Alaba, Marcel Sabitzer e Christoph Baumgartner',
                'Capacidade de sufocar a saída de bola adversária',
            ],
            'weaknesses': [
                'Risco de desgaste físico e espaços nas costas da defesa',
                'Dependência da eficácia nas recuperações altas',
            ],
            'media_sentiment': 'Máquina de Pressão / Forte Rival no Grupo J',
            'media_sources': ['Kicker', 'ORF Sport', 'UEFA.com'],
            'press_summary': 'A Áustria de Ralf Rangnick chega à Copa como uma das seleções taticamente mais intensas e temidas da Europa.',
            'ai_analysis_template': 'Rangnick exige pressão imediata após a perda e ataques verticais em poucos segundos com Sabitzer e Baumgartner.',
        },
        'Jordânia': {
            'coach': 'Jamal Sellami',
            'formation': '3-4-2-1',
            'fifa_ranking': 63,
            'strength': 69.0,
            'recent_form': 'V-E-V-D-E',
            'tactical_style': 'Bloco defensivo compacto e contra-ataques rápidos com Al-Taamari',
            'strengths': [
                'Talento individual e velocidade de Musa Al-Taamari',
                'Segurança de Yazeed Abulaila no gol e garra de Yazan Al-Arab',
                'Confiança após grande ciclo asiático sob Jamal Sellami',
            ],
            'weaknesses': [
                'Estreia em Copas contra Argentina, Áustria e Argélia',
                'Dificuldade para controlar a posse contra pressão alta',
            ],
            'media_sentiment': 'Estreante Asiática / Aposta em Al-Taamari',
            'media_sources': ['AFC Media', 'beIN Sports', 'The Guardian'],
            'press_summary': 'Classificada pela primeira vez à Copa do Mundo, a Jordânia de Jamal Sellami confia no brilho de Musa Al-Taamari para surpreender.',
            'ai_analysis_template': 'A Jordânia fecha os espaços com linha de cinco sem bola e busca acelerar imediatamente em direção a Musa Al-Taamari.',
        },

        # ================= GRUPO K =================
        'Portugal': {
            'coach': 'Roberto Martínez',
            'formation': '4-3-3',
            'fifa_ranking': 5,
            'strength': 90.0,
            'recent_form': 'V-V-V-E-V',
            'tactical_style': 'Posse ofensiva dominante, amplitude e grande repertório técnico',
            'strengths': [
                'Top 5 do Ranking FIFA com elenco de altíssimo nível técnico',
                'Meio-campo criativo com Bruno Fernandes, Vitinha, Bernardo Silva e João Neves',
                'Solidez de Rúben Dias e Nuno Mendes junto à liderança de Cristiano Ronaldo',
            ],
            'weaknesses': [
                'Transição defensiva quando atua com linhas muito adiantadas',
                'Equilíbrio entre posse e verticalidade em jogos fechados',
            ],
            'media_sentiment': 'Top 5 Mundial / Forte Candidata ao Título',
            'media_sources': ['A Bola', 'Record', 'O Jogo'],
            'press_summary': 'Quinto colocado no Ranking FIFA pré-Copa, Portugal chega com uma das gerações mais completas do torneio na histórica participação de Cristiano Ronaldo.',
            'ai_analysis_template': 'Roberto Martínez explora a superioridade técnica do meio-campo português para cercar a área adversária e acionar Rafael Leão e Cristiano Ronaldo.',
        },
        'RD Congo': {
            'coach': 'Sébastien Desabre',
            'formation': '4-2-3-1',
            'fifa_ranking': 46,
            'strength': 74.0,
            'recent_form': 'V-E-V-V-D',
            'tactical_style': 'Solidez atlética, organização defensiva e transições velozes',
            'strengths': [
                'Força ofensiva de Yoane Wissa e experiência de Cédric Bakambu',
                'Liderança defensiva de Chancel Mbemba e Aaron Wan-Bissaka',
                'Organização tática sólida sob Sébastien Desabre',
            ],
            'weaknesses': [
                'Grupo K duro diante de Portugal e Colômbia',
                'Oscilação na criação de jogo em posse apoiada',
            ],
            'media_sentiment': 'Leopardos Sólidos / Retorno Histórico',
            'media_sources': ['CAF Online', 'RFI', 'The Guardian'],
            'press_summary': 'Com reforços de Premier League como Wissa e Wan-Bissaka sob o comando de Desabre, a RD Congo retorna à Copa pronta para competir.',
            'ai_analysis_template': 'A RD Congo aposta na força defensiva de Mbemba e Wan-Bissaka para lançar Yoane Wissa em velocidade.',
        },
        'Uzbequistão': {
            'coach': 'Fabio Cannavaro',
            'formation': '3-4-2-1',
            'fifa_ranking': 50,
            'strength': 73.0,
            'recent_form': 'V-V-E-V-E',
            'tactical_style': 'Rigidez defensiva de escola italiana e ataques rápidos',
            'strengths': [
                'Zagueiro de elite em ascensão: Abdukodir Khusanov',
                'Experiência do capitão Eldor Shomurodov e talento de Abbosbek Fayzullaev',
                'Organização defensiva trazida pelo campeão mundial Fabio Cannavaro',
            ],
            'weaknesses': [
                'Estreia absoluta em Copas do Mundo',
                'Menor experiência contra seleções sul-americanas e europeias de topo',
            ],
            'media_sentiment': 'Estreante Promissora sob Fabio Cannavaro',
            'media_sources': ['AFC Media', 'Squawka', 'FIFA Media Hub'],
            'press_summary': 'Em sua primeira Copa do Mundo e dirigida por Fabio Cannavaro, a seleção do Uzbequistão chama atenção pela solidez de Khusanov e criatividade de Fayzullaev.',
            'ai_analysis_template': 'Cannavaro organiza o Uzbequistão a partir de uma linha de três firme com Khusanov, buscando ligações rápidas para Fayzullaev e Shomurodov.',
        },
        'Colômbia': {
            'coach': 'Néstor Lorenzo',
            'formation': '4-2-3-1',
            'fifa_ranking': 13,
            'strength': 85.0,
            'recent_form': 'V-V-E-V-V',
            'tactical_style': 'Intensidade ofensiva, bola parada letal e desequilíbrio pelas pontas',
            'strengths': [
                'Desequilíbrio individual de Luis Díaz e precisão de James Rodríguez',
                'Forte aproveitamento aéreo e físico em bolas paradas',
                'Equilíbrio tático consolidado sob Néstor Lorenzo',
            ],
            'weaknesses': [
                'Gestão física de James Rodríguez em sequência curta de jogos',
                'Espaços cedidos quando os laterais sobem juntos',
            ],
            'media_sentiment': 'Cafeteros em Grande Fase / Ameaça Real',
            'media_sources': ['El Tiempo', 'Caracol Radio', 'ESPN Colombia'],
            'press_summary': 'Mantendo o alto nível do ciclo sob Néstor Lorenzo, a Colômbia chega ao Grupo K pronta para disputar a liderança diretamente com Portugal.',
            'ai_analysis_template': 'A Colômbia alia volantes intensos à liberdade criativa de James Rodríguez e à explosão de Luis Díaz e Jhon Durán.',
        },

        # ================= GRUPO L =================
        'Inglaterra': {
            'coach': 'Thomas Tuchel',
            'formation': '4-2-3-1',
            'fifa_ranking': 4,
            'strength': 92.0,
            'recent_form': 'V-V-V-E-V',
            'tactical_style': 'Organização pragmática de Tuchel, pressão coordenada e altíssimo talento ofensivo',
            'strengths': [
                'Quarteto ofensivo de elite: Harry Kane, Jude Bellingham, Bukayo Saka e Phil Foden',
                'Controle defensivo e bolas paradas com Declan Rice e John Stones',
                'Experiência em mata-matas do técnico Thomas Tuchel',
            ],
            'weaknesses': [
                'Ausências defensivas/banco por lesão pré-Copa (Ben White, Branthwaite, Grealish)',
                'Pressão secular da imprensa britânica pelo título',
            ],
            'media_sentiment': 'Top 4 da FIFA / Era Tuchel em Alta',
            'media_sources': ['BBC Sport', 'Sky Sports', 'The Guardian'],
            'press_summary': 'Quarta colocada no Ranking FIFA pré-Copa, a Inglaterra de Thomas Tuchel chega cercada de confiança na maturidade de Bellingham, Kane e Saka.',
            'ai_analysis_template': 'Tuchel equilibra a equipe com Declan Rice protegendo a zaga enquanto Bellingham ataca a área em apoio a Harry Kane e Saka.',
        },
        'Croácia': {
            'coach': 'Zlatko Dalić',
            'formation': '4-3-3',
            'fifa_ranking': 11,
            'strength': 84.0,
            'recent_form': 'V-E-V-V-D',
            'tactical_style': 'Controle técnico do meio-campo, paciência com a bola e resiliência copeira',
            'strengths': [
                'Experiência eterna de Luka Modrić e controle de Mateo Kovačić',
                'Versatilidade defensiva de Joško Gvardiol',
                'Histórico recente de pódios consecutivos em Copas sob Dalić',
            ],
            'weaknesses': [
                'Menor velocidade de ponta em transições longas',
                'Renovação gradual de peças experientes',
            ],
            'media_sentiment': 'Mestres de Copas / Duelo Clássico com a Inglaterra',
            'media_sources': ['Sportske Novosti', 'Index.hr', 'UEFA.com'],
            'press_summary': 'Em mais uma Copa sob Zlatko Dalić e Luka Modrić, a Croácia chega em 11º no Ranking FIFA respeitada por sua frieza competitiva.',
            'ai_analysis_template': 'A Croácia cadencia o ritmo através da posse no meio-campo com Modrić e Kovačić, protegida pela solidez de Gvardiol.',
        },
        'Gana': {
            'coach': 'Carlos Queiroz',
            'formation': '4-2-3-1',
            'fifa_ranking': 73,
            'strength': 73.0,
            'recent_form': 'E-V-D-V-E',
            'tactical_style': 'Organização defensiva rigorosa de Queiroz e transições velozes',
            'strengths': [
                'Fase goleadora e força física de Antoine Semenyo',
                'Experiência de Thomas Partey e Jordan Ayew',
                'Experiência de Copas do técnico Carlos Queiroz',
            ],
            'weaknesses': [
                'Atenção à condição física de Mohammed Kudus pré-torneio',
                'Troca recente de comando técnico antes da Copa',
            ],
            'media_sentiment': 'Estrelas Negras Reorganizadas sob Queiroz',
            'media_sources': ['CAF Online', 'GhanaSoccernet', 'BBC Africa'],
            'press_summary': 'Com Carlos Queiroz assumindo pouco antes do Mundial, Gana aposta em organização defensiva e na potência de Semenyo e Kudus.',
            'ai_analysis_template': 'Carlos Queiroz monta um bloco defensivo compacto para liberar Semenyo e Kudus em ataques verticais rápidos.',
        },
        'Panamá': {
            'coach': 'Thomas Christiansen',
            'formation': '3-4-2-1',
            'fifa_ranking': 34,
            'strength': 74.0,
            'recent_form': 'V-E-V-D-V',
            'tactical_style': 'Jogo coletivo disciplinado, saída estruturada e intensidade',
            'strengths': [
                'Qualidade de passe e controle de ritmo de Adalberto Carrasquilla',
                'Liderança histórica do capitão Aníbal Godoy',
                'Trabalho consolidado de longo prazo de Thomas Christiansen',
            ],
            'weaknesses': [
                'Grupo L difícil contra Inglaterra e Croácia',
                'Eficácia na conclusão diante de grandes goleiros',
            ],
            'media_sentiment': 'Evolução Consolidada na CONCACAF',
            'media_sources': ['CONCACAF', 'RPC Deportes', 'ESPN Deportes'],
            'press_summary': 'Em 34º no Ranking FIFA pré-Copa, o Panamá de Thomas Christiansen chega muito mais maduro do que em 2018 para desafiar gigantes no Grupo L.',
            'ai_analysis_template': 'O Panamá valoriza a organização tática com linha de três zagueiros e a condução de bola de Carrasquilla no meio-campo.',
        },
    }


def get_default_tactical_meta(team_name, strength):
    """
    Fallback seguro caso alguma seleção não esteja no dicionário curado.
    """
    return {
        'coach': f'Comissão Técnica de {team_name}',
        'formation': '4-2-3-1',
        'fifa_ranking': max(1, min(120, int(105 - (strength - 60) * 2.2))),
        'strength': strength,
        'recent_form': 'V-E-V-E-D',
        'tactical_style': 'Equilíbrio tático e transições coordenadas',
        'strengths': ['Organização coletiva', 'Disciplina tática'],
        'weaknesses': ['Oscilação contra blocos compactos'],
        'media_sentiment': 'Em Observação',
        'media_sources': ['FIFA Media Hub', 'ESPN'],
        'press_summary': f'Cobertura editorial pré-Copa analisa a preparação tática de {team_name}.',
        'ai_analysis_template': f'A seleção de {team_name} prioriza a organização defensiva e transições objetivas.',
    }


def generate_or_refresh_team_intel(team: Team):
    """
    Motor Híbrido de Inteligência Artificial (Corte: 10/06/2026):
    Consolida o status dos convocados, boletins de lesões de atletas-chave,
    sentimento de mídia e gera o panorama tático completo e atualizado.
    """
    curated = get_curated_team_metadata()
    meta = curated.get(team.name, get_default_tactical_meta(team.name, team.strength))

    players = team.players.all()
    injured_players = players.filter(
        injury_status__in=[Player.InjuryStatus.INJURED, Player.InjuryStatus.DOUBT]
    )
    key_players = players.filter(is_key_player=True)
    captain = players.filter(is_captain=True).first()

    if injured_players.exists():
        injuries_list = [
            f"{p.name} ({p.get_injury_status_display()}{': ' + p.injury_notes if p.injury_notes else ''})"
            for p in injured_players
        ]
        injuries_summary = "Boletim Médico (10/06/2026): " + ", ".join(injuries_list) + "."
    else:
        injuries_summary = (
            "Boletim Médico (10/06/2026): Sem baixas ou dúvidas registradas entre os principais convocados."
        )

    key_names = (
        ", ".join([p.name for p in key_players[:6]])
        if key_players.exists()
        else "o coletivo da equipe"
    )
    cap_info = f" Liderança em campo sob a braçadeira de {captain.name}." if captain else ""

    ai_generated_report = (
        f"Panorama Tático Pré-Copa (Corte: 10/06/2026):\n"
        f"{meta['ai_analysis_template']}\n\n"
        f"Atletas-Chave e Influência Tática: Os holofotes estão voltados para {key_names}, "
        f"peças centrais na execução do plano de jogo.{cap_info}\n\n"
        f"Situação Médica e Desfalques: {injuries_summary}"
    )

    intel, _ = TeamIntel.objects.update_or_create(
        team=team,
        defaults={
            'coach': meta['coach'],
            'formation': meta['formation'],
            'fifa_ranking': meta['fifa_ranking'],
            'recent_form': meta['recent_form'],
            'tactical_style': meta['tactical_style'],
            'strengths': meta['strengths'],
            'weaknesses': meta['weaknesses'],
            'key_injuries_summary': injuries_summary,
            'media_sentiment': meta['media_sentiment'],
            'media_sources': meta['media_sources'],
            'press_summary': meta['press_summary'],
            'ai_analysis': ai_generated_report,
        },
    )
    return intel
