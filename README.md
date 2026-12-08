# WorldCup Hub 2026

> **Demo ao vivo:** [worldcup-hub-2026.vercel.app](https://worldcup-hub-2026.vercel.app) 

Simulador **Full-Stack interativo** e **Hub de Inteligência Tática** (projeto independente, sem vínculo com a FIFA) para a **Copa do Mundo 2026**, com suporte completo ao formato de **48 seleções divididas em 12 grupos (A ao L)**, chaveamento eliminatório a partir dos 16-avos de final e dossiês pré-Copa das seleções (data de corte: **10 de junho de 2026**).

---

## Preview

| Home | Fase de Grupos | Hub de Seleções |
| :---: | :---: | :---: |
| ![Home](docs/screenshots/home.png) | ![Fase de Grupos](docs/screenshots/grupos.png) | ![Hub de Seleções](docs/screenshots/selecoes.png) |



---

## Funcionalidades

- **Identidade Visual Inspirada na Copa 2026**
  - Interface limpa em azul-marinho profundo (`#06113C`), faixas cromáticas por grupo, tipografia display geométrica (`Archivo Black` + `Inter` com `tabular-nums`), ícones `lucide-react` e emblema `<WorldCupLogo />` customizado.

- **Fase de Grupos Completa (`/grupos`)**
  - Visualização dos 12 grupos (A ao L) com os 72 jogos da fase de grupos organizados por rodada.
  - Cálculo dinâmico em tempo real de pontos, jogos, vitórias, empates, derrotas, saldo de gols e aproveitamento.
  - Simulação aleatória ponderada pela força das seleções e limpeza em lote via endpoint atômico (`PATCH /api/matches/bulk-update/`).

- **Simulador de Mata-Mata (`/simulador`)**
  - Geração automática da árvore de 31 partidas (16-avos, Oitavas, Quartas, Semifinal e Final) com datas, horários e estádios reais do calendário de 2026 (28/06 a 19/07), considerando os 2 primeiros de cada grupo e os 8 melhores terceiros colocados.
  - Simulação probabilística ponderada pela força das seleções (distribuição de Poisson + disputa de pênaltis realista), auto-preenchimento da fase de grupos, salvamento de chaveamentos e **compartilhamento real** (Web Share API no mobile + área de transferência no desktop).

- **Contas de Usuário (JWT) & Simulações Salvas (`/entrar`, `/minhas-simulacoes` e `/simulacao/[code]`)**
  - Autenticação completa via JWT (`djangorestframework-simplejwt`) com renovação automática de token no Axios e preservação do modo visitante em todas as rotas públicas.
  - Persistência de simulações por usuário com geração de link permanente (`/simulacao/<share_code>`), controle de visibilidade (`Pública` ou `Privada`), painel **Minhas Simulações** e visualização pública somente-leitura.

- **Ranking Geral (`/ranking`)**
  - Classificação consolidada das 48 seleções por fase alcançada, pontos, saldo de gols e gols pró.

- **Hub de Seleções & Inteligência Tática (`/selecoes` e `/selecoes/[id]`)**
  - Base atualizada para a véspera da abertura (**10/06/2026**) com os 48 técnicos, Ranking FIFA pré-Copa, esquemas táticos, retrospecto, pontos fortes, vulnerabilidades, termômetro da imprensa e boletim médico.
  - Base de **1.241 atletas reais verificados** distribuídos em arquivos JSON por grupo (`group_a.json` a `group_l.json`), cobrindo todos os 4 setores (`GK`, `DEF`, `MID`, `FWD`) nas **48 seleções** (com elencos de 26 convocados completos em 45 delas), busca por jogador/clube, filtro por setor e atualização do panorama tático.

- **Infraestrutura Pronta para Produção (Render + Supabase + Vercel)**
  - Endpoint leve de healthcheck em `GET /api/health/` (HTTP 200 sem consulta ao banco).
  - Comandos de seed idempotentes (`seed_db` e `seed_tactical_data`) com suporte à flag `--force` para atualização controlada sem risco de sobrescrita acidental em deploys.

---

## Tecnologias Utilizadas

### Frontend
- Next.js 16 (App Router + Turbopack)
- React 19 + TypeScript
- Tailwind CSS v4
- `lucide-react`
- Axios

### Backend
- Python 3 + Django 6
- Django REST Framework + SimpleJWT (`djangorestframework-simplejwt`)
- PostgreSQL (Supabase em produção / SQLite ou Docker em desenvolvimento)
- WhiteNoise + Gunicorn

---

## Como Rodar o Projeto Localmente

### Pré-requisitos
- Node.js (v18+)
- Python (v3.10+)
- Docker e Docker Compose (opcional, caso prefira PostgreSQL local)

### 1. Clonar o repositório

```bash
git clone https://github.com/cvbmiranda/worldcup-hub-2026.git
cd worldcup-hub-2026
```

### 2. Configurar e iniciar o Backend (Django)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_db
python manage.py seed_tactical_data
python manage.py runserver
```

> **Dica:** os comandos `seed_db` e `seed_tactical_data` são idempotentes por padrão. Para forçar a recriação/atualização dos dados (localmente ou no Supabase), passe a flag `--force`:
>
> ```bash
> python manage.py seed_tactical_data --force
> ```

O backend ficará disponível em `http://localhost:8000` (healthcheck em `http://localhost:8000/api/health/`).

Para rodar a suíte de testes do backend:

```bash
python manage.py test
```

### 3. Configurar e iniciar o Frontend (Next.js)

Em um novo terminal:

```bash
cd frontend
npm install
npm run dev
```

O frontend ficará disponível em `http://localhost:3000`.

#### Variáveis de Ambiente (Frontend)
Por padrão, o cliente da API em `frontend/services/api.ts` já utiliza `http://localhost:8000` como fallback em desenvolvimento — não é obrigatório criar `.env.local` para rodar localmente. Para apontar para um backend remoto (ex: Render em produção), defina em `frontend/.env.local` (ou nas variáveis de ambiente da Vercel):

```env
NEXT_PUBLIC_API_URL=https://sua-api.onrender.com
```

---

## Principais Endpoints da API

| Método | Endpoint | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/health/` | Healthcheck leve (`{"status": "ok"}`, sem acesso ao banco) |
| `POST` | `/api/auth/register/` | Cria conta de usuário e retorna tokens JWT (`access` e `refresh`) |
| `POST` | `/api/auth/login/` | Autentica por usuário ou e-mail e retorna tokens JWT |
| `POST` | `/api/auth/refresh/` | Renova o token de acesso JWT |
| `GET` | `/api/auth/me/` | Retorna os dados do usuário autenticado |
| `GET` / `POST` | `/api/simulations/` | Lista ou salva simulações do usuário autenticado (com snapshot automático) |
| `GET` / `DELETE` | `/api/simulations/<share_code>/` | Visualiza simulação pública (ou própria) / exclui simulação do dono |
| `GET` | `/api/groups/` | Lista os 12 grupos com suas seleções |
| `GET` | `/api/matches/` | Lista todas as partidas (grupos e mata-mata) |
| `PATCH` | `/api/matches/<id>/` | Atualiza placar/pênaltis de uma partida e recalcula classificação |
| `PATCH` | `/api/matches/bulk-update/` | Atualiza múltiplas partidas em uma única transação atômica |
| `POST` | `/api/generate-knockout/` | Gera o chaveamento dos 16-avos até a Final |
| `POST` | `/api/simulate-knockout/` | Simula todas as fases do mata-mata até o campeão |
| `GET` | `/api/tactical-hub/` | Retorna o hub tático das 48 seleções |
| `GET` | `/api/teams/<id>/` | Detalhes completos, convocados e dossiê tático da seleção |
| `POST` | `/api/teams/<id>/generate-intel/` | Atualiza o panorama tático da seleção |

---

## Roadmap

- [x] Modelagem relacional de Torneio, Grupos, Seleções, Partidas, Classificação, Convocados, Inteligência Tática e Simulações Salvas
- [x] Fase de grupos completa com 12 grupos, 72 partidas e cálculo em tempo real
- [x] Chaveamento automático com datas/horários reais (28/06–19/07/2026) e árvore visual do mata-mata (*Knockout Tree*)
- [x] Motor probabilístico de Poisson ponderado pela força (`strength`) nos grupos e mata-mata
- [x] Autenticação JWT (SimpleJWT + Axios refresh interceptor), painel Minhas Simulações e links públicos (`/simulacao/[code]`)
- [x] Compartilhamento real do resumo do chaveamento (Web Share API + área de transferência)
- [x] Atualização em lote atômica de placares (`PATCH /api/matches/bulk-update/`)
- [x] Identidade visual inspirada na Copa 2026 com `Archivo Black` + `Inter` e `lucide-react`
- [x] Núcleo de Inteligência Tática e convocados pré-Copa (corte: 10/06/2026) para todas as 48 seleções
- [x] Infraestrutura de produção (Render + Supabase + Vercel), healthcheck `/api/health/`, seeds idempotentes e CI (17 testes backend)
- [ ] Ranking de artilheiros e estatísticas avançadas por partida
- [ ] Sistema de bolão entre usuários com histórico de pontuação

---

## Autor

Desenvolvido por **Caio Vilas Boas Miranda**  
Estudante de Engenharia de Software na Universidade de Brasília (**UnB**).

- LinkedIn: https://www.linkedin.com/in/caio-vilas-boas-miranda-637439271
- GitHub: https://github.com/cvbmiranda
