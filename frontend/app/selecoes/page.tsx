"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Newspaper,
  Star,
  AlertTriangle,
  ArrowRight,
  Loader2,
  SlidersHorizontal,
} from "lucide-react";
import { getTacticalHub, TeamDetail } from "../../services/api";

export default function SelecoesHubPage() {
  const [teams, setTeams] = useState<TeamDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"ranking" | "strength" | "name">(
    "ranking"
  );

  useEffect(() => {
    getTacticalHub()
      .then((data) => {
        setTeams(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro ao carregar o hub tático:", err);
        setLoading(false);
      });
  }, []);

  const groupsList = [
    "ALL",
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",
    "J",
    "K",
    "L",
  ];

  const filteredTeams = useMemo(() => {
    return teams
      .filter((team) => {
        const matchesGroup =
          selectedGroup === "ALL" || team.group_name === selectedGroup;
        const query = search.toLowerCase().trim();
        if (!query) return matchesGroup;

        const matchesName = team.name.toLowerCase().includes(query);
        const matchesCoach =
          team.intel?.coach?.toLowerCase().includes(query) || false;
        const matchesStyle =
          team.intel?.tactical_style?.toLowerCase().includes(query) || false;
        const matchesPlayer =
          team.players?.some((p) => p.name.toLowerCase().includes(query)) ||
          false;

        return (
          matchesGroup &&
          (matchesName || matchesCoach || matchesStyle || matchesPlayer)
        );
      })
      .sort((a, b) => {
        if (sortBy === "ranking") {
          const rankA = a.intel?.fifa_ranking || 999;
          const rankB = b.intel?.fifa_ranking || 999;
          return rankA - rankB;
        }
        if (sortBy === "strength") {
          return b.strength - a.strength;
        }
        return a.name.localeCompare(b.name);
      });
  }, [teams, search, selectedGroup, sortBy]);

  const stats = useMemo(() => {
    const totalPlayers = teams.reduce(
      (acc, t) => acc + (t.players?.length || 0),
      0
    );
    const injuredCount = teams.reduce((acc, t) => {
      return (
        acc +
        (t.players?.filter(
          (p) => p.injury_status === "INJURED" || p.injury_status === "DOUBT"
        ).length || 0)
      );
    }, 0);
    const avgStrength = teams.length
      ? (
          teams.reduce((acc, t) => acc + t.strength, 0) / teams.length
        ).toFixed(1)
      : "0";

    return {
      totalTeams: teams.length,
      totalPlayers,
      injuredCount,
      avgStrength,
    };
  }, [teams]);

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3 text-zinc-400">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
        <span className="text-sm font-medium">
          Carregando dossiês das 48 seleções...
        </span>
      </div>
    );
  }

  return (
    <div className="pb-16 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-white/10">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Hub de Seleções e Análise Tática
        </h1>
        <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
          Convocados, retrospecto recente, pontos fortes, vulnerabilidades
          táticas e leitura editorial de cada seleção participante.
        </p>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#121622] border border-white/10 p-4 rounded-xl">
          <span className="text-xs font-medium text-zinc-400 block">
            Seleções Monitoradas
          </span>
          <span className="text-2xl font-bold text-white mt-1 block tabular-nums">
            {stats.totalTeams}
          </span>
        </div>
        <div className="bg-[#121622] border border-white/10 p-4 rounded-xl">
          <span className="text-xs font-medium text-zinc-400 block">
            Atletas Convocados
          </span>
          <span className="text-2xl font-bold text-white mt-1 block tabular-nums">
            {stats.totalPlayers}
          </span>
        </div>
        <div className="bg-[#121622] border border-white/10 p-4 rounded-xl">
          <span className="text-xs font-medium text-zinc-400 block">
            Força Média Global
          </span>
          <span className="text-2xl font-bold text-emerald-400 mt-1 block tabular-nums">
            {stats.avgStrength} pts
          </span>
        </div>
        <div className="bg-[#121622] border border-white/10 p-4 rounded-xl">
          <span className="text-xs font-medium text-zinc-400 block">
            Atletas em DM / Dúvida
          </span>
          <span className="text-2xl font-bold text-rose-400 mt-1 block tabular-nums">
            {stats.injuredCount}
          </span>
        </div>
      </div>

      {/* Controles de Busca e Filtros */}
      <div className="bg-[#121622] border border-white/10 p-4 sm:p-5 rounded-xl space-y-4">
        <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
          {/* Campo de Busca */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por país, técnico, jogador ou estilo..."
              className="w-full bg-[#09090B] border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Ordenação */}
          <div className="flex items-center gap-2 justify-end">
            <SlidersHorizontal className="w-4 h-4 text-zinc-500 shrink-0" />
            <span className="text-xs font-medium text-zinc-400">
              Ordenar por:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#09090B] border border-white/10 text-zinc-200 text-xs font-medium rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-500"
            >
              <option value="ranking">Ranking FIFA</option>
              <option value="strength">Força Estatística</option>
              <option value="name">Nome (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Filtro por Grupo */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          <span className="text-xs font-medium text-zinc-500 mr-1 shrink-0">
            Grupo:
          </span>
          {groupsList.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGroup(g)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                selectedGroup === g
                  ? "bg-emerald-500 text-zinc-950 font-semibold"
                  : "bg-[#09090B] hover:bg-white/[0.04] text-zinc-400 hover:text-zinc-100 border border-white/10"
              }`}
            >
              {g === "ALL" ? "Todos" : g}
            </button>
          ))}
        </div>
      </div>

      {/* Grid de Cards das 48 Seleções */}
      {filteredTeams.length === 0 ? (
        <div className="text-center py-16 bg-[#121622] rounded-xl border border-white/10 max-w-md mx-auto">
          <Search className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white mb-1">
            Nenhuma seleção encontrada
          </h3>
          <p className="text-zinc-400 text-xs">
            Tente ajustar seus termos de pesquisa ou filtros de grupo.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTeams.map((team) => {
            const injuredInTeam =
              team.players?.filter(
                (p) =>
                  p.injury_status === "INJURED" || p.injury_status === "DOUBT"
              ) || [];
            const keyPlayers =
              team.players?.filter((p) => p.is_key_player) || [];

            return (
              <div
                key={team.id}
                className="bg-[#121622] border border-white/10 hover:border-white/20 rounded-xl p-5 transition-colors flex flex-col justify-between group"
              >
                <div>
                  {/* Topo do Card */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={
                          team.flag_url ||
                          "https://upload.wikimedia.org/wikipedia/commons/b/b0/No_flag.svg"
                        }
                        alt={team.name}
                        className="w-11 h-11 rounded-full object-cover shrink-0 border border-white/10"
                      />
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-white truncate group-hover:text-emerald-400 transition-colors">
                          {team.name}
                        </h2>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[11px] font-semibold bg-[#09090B] text-zinc-300 px-2 py-0.5 rounded border border-white/10">
                            Grupo {team.group_name}
                          </span>
                          <span className="text-xs text-zinc-400 tabular-nums">
                            FIFA #{team.intel?.fifa_ranking || "-"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-medium text-zinc-500 block uppercase tracking-wider">
                        Força
                      </span>
                      <span className="text-lg font-bold text-emerald-400 tabular-nums">
                        {team.strength.toFixed(0)}
                      </span>
                    </div>
                  </div>

                  {/* Informações Táticas */}
                  <div className="bg-[#09090B] rounded-lg p-3.5 border border-white/[0.06] mb-4 space-y-2 text-xs">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-zinc-500">Técnico</span>
                      <span className="text-zinc-200 font-medium truncate">
                        {team.intel?.coach || "Comissão Técnica"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-zinc-500">Esquema Base</span>
                      <span className="text-zinc-100 font-semibold tabular-nums px-2 py-0.5 bg-[#121622] rounded border border-white/10">
                        {team.intel?.formation || "4-3-3"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-zinc-500">Forma Recente</span>
                      <div className="flex gap-1">
                        {(team.intel?.recent_form || "V-V-E-V-D")
                          .split("-")
                          .map((res, idx) => (
                            <span
                              key={idx}
                              className={`w-5 h-5 rounded text-[10px] font-semibold flex items-center justify-center border ${
                                res === "V"
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                                  : res === "E"
                                  ? "bg-amber-500/10 text-amber-400 border-amber-500/25"
                                  : "bg-rose-500/10 text-rose-400 border-rose-500/25"
                              }`}
                            >
                              {res}
                            </span>
                          ))}
                      </div>
                    </div>
                  </div>

                  {/* Sentimento da Mídia */}
                  <div className="mb-4">
                    <span className="text-[11px] font-medium text-zinc-500 block mb-1.5 uppercase tracking-wider">
                      Voz da Imprensa
                    </span>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#09090B] border border-white/10 text-zinc-300 text-xs font-medium">
                      <Newspaper className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span>
                        {team.intel?.media_sentiment || "Em Observação"}
                      </span>
                    </div>
                  </div>

                  {/* Destaques / Atletas-Chave */}
                  {keyPlayers.length > 0 && (
                    <div className="mb-4">
                      <span className="text-[11px] font-medium text-zinc-500 block mb-1.5 uppercase tracking-wider">
                        Protagonistas
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {keyPlayers.slice(0, 3).map((kp) => (
                          <span
                            key={kp.id}
                            className="inline-flex items-center gap-1 bg-[#09090B] text-zinc-200 text-[11px] font-medium px-2 py-0.5 rounded border border-white/10"
                          >
                            <Star className="w-3 h-3 text-amber-400 shrink-0" />
                            <span>
                              {kp.name} ({kp.club || kp.position})
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Status de Lesões */}
                  {injuredInTeam.length > 0 && (
                    <div className="mb-4 bg-rose-500/[0.06] border border-rose-500/20 p-2.5 rounded-lg text-xs">
                      <span className="font-semibold text-rose-400 flex items-center gap-1.5 mb-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Alerta DM ({injuredInTeam.length})</span>
                      </span>
                      <p className="text-zinc-300 text-[11px] truncate">
                        {injuredInTeam.map((p) => p.name).join(", ")}
                      </p>
                    </div>
                  )}
                </div>

                {/* Botão para abrir o Panorama */}
                <Link
                  href={`/selecoes/${team.id}`}
                  className="mt-2 w-full py-2.5 px-4 bg-[#09090B] hover:bg-white text-zinc-200 hover:text-zinc-950 font-semibold text-xs rounded-lg transition-colors text-center border border-white/10 flex items-center justify-center gap-2"
                >
                  <span>Ver Análise Completa e Elenco</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
