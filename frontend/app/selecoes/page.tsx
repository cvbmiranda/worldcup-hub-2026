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
import { getGroupTheme } from "../../utils/groupColors";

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
      <div className="flex flex-col justify-center items-center h-64 gap-3 text-slate-300">
        <Loader2 className="w-6 h-6 animate-spin text-[#9CE600]" />
        <span className="text-sm font-medium">
          Carregando dossiês das 48 seleções...
        </span>
      </div>
    );
  }

  return (
    <div className="pb-16 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-white/15">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00AEEF] block mb-1">
          Inteligência Tática 2026
        </span>
        <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-white">
          Hub de Seleções
        </h1>
        <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
          Convocados, retrospecto recente, pontos fortes, vulnerabilidades
          táticas e leitura editorial de cada seleção participante.
        </p>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0C1B54] border border-white/15 rounded-xl overflow-hidden">
          <div className="h-1 bg-[#1D4ED8]" />
          <div className="p-4">
            <span className="text-xs font-medium text-slate-300 block">
              Seleções Monitoradas
            </span>
            <span className="font-display text-2xl text-white mt-1 block tabular-nums">
              {stats.totalTeams}
            </span>
          </div>
        </div>
        <div className="bg-[#0C1B54] border border-white/15 rounded-xl overflow-hidden">
          <div className="h-1 bg-[#00AEEF]" />
          <div className="p-4">
            <span className="text-xs font-medium text-slate-300 block">
              Atletas Convocados
            </span>
            <span className="font-display text-2xl text-white mt-1 block tabular-nums">
              {stats.totalPlayers}
            </span>
          </div>
        </div>
        <div className="bg-[#0C1B54] border border-white/15 rounded-xl overflow-hidden">
          <div className="h-1 bg-[#9CE600]" />
          <div className="p-4">
            <span className="text-xs font-medium text-slate-300 block">
              Força Média Global
            </span>
            <span className="font-display text-2xl text-[#9CE600] mt-1 block tabular-nums">
              {stats.avgStrength}
            </span>
          </div>
        </div>
        <div className="bg-[#0C1B54] border border-white/15 rounded-xl overflow-hidden">
          <div className="h-1 bg-[#E30613]" />
          <div className="p-4">
            <span className="text-xs font-medium text-slate-300 block">
              Atletas em DM / Dúvida
            </span>
            <span className="font-display text-2xl text-[#ff6b74] mt-1 block tabular-nums">
              {stats.injuredCount}
            </span>
          </div>
        </div>
      </div>

      {/* Controles de Busca e Filtros */}
      <div className="bg-[#0C1B54] border border-white/15 p-4 sm:p-5 rounded-xl space-y-4">
        <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
          {/* Campo de Busca */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por país, técnico, jogador ou estilo..."
              className="w-full bg-[#06113C] border border-white/15 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#9CE600] transition-colors"
            />
          </div>

          {/* Ordenação */}
          <div className="flex items-center gap-2 justify-end">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-300">
              Ordenar por:
            </span>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "ranking" | "strength" | "name")
              }
              className="bg-[#06113C] border border-white/15 text-white text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none focus:border-[#9CE600]"
            >
              <option value="ranking">Ranking FIFA</option>
              <option value="strength">Força Estatística</option>
              <option value="name">Nome (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Filtro por Grupo */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          <span className="text-xs font-semibold text-slate-400 mr-1 shrink-0">
            Grupo:
          </span>
          {groupsList.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGroup(g)}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-colors shrink-0 cursor-pointer ${
                selectedGroup === g
                  ? "bg-[#9CE600] text-[#06113C]"
                  : "bg-[#06113C] hover:bg-white/10 text-slate-300 hover:text-white border border-white/15"
              }`}
            >
              {g === "ALL" ? "Todos" : g}
            </button>
          ))}
        </div>
      </div>

      {/* Grid de Cards das 48 Seleções */}
      {filteredTeams.length === 0 ? (
        <div className="text-center py-16 bg-[#0C1B54] rounded-xl border border-white/15 max-w-md mx-auto">
          <Search className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display text-base uppercase text-white mb-1">
            Nenhuma seleção encontrada
          </h3>
          <p className="text-slate-300 text-xs">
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
            const groupTheme = getGroupTheme(team.group_name);

            return (
              <div
                key={team.id}
                className="bg-[#0C1B54] border border-white/15 hover:border-white/30 rounded-xl overflow-hidden transition-colors flex flex-col justify-between group"
              >
                <div
                  className="h-1.5 w-full"
                  style={{ backgroundColor: groupTheme.accent }}
                />

                <div className="p-5 flex-1 flex flex-col justify-between">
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
                          className="w-11 h-8 rounded-[4px] object-cover shrink-0 border border-white/20"
                        />
                        <div className="min-w-0">
                          <h2 className="font-display text-base uppercase text-white truncate group-hover:text-[#9CE600] transition-colors">
                            {team.name}
                          </h2>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                              style={{
                                backgroundColor: groupTheme.accent,
                                color: groupTheme.textOnAccent,
                              }}
                            >
                              Grupo {team.group_name}
                            </span>
                            <span className="text-xs text-slate-300 font-medium tabular-nums">
                              FIFA #{team.intel?.fifa_ranking || "-"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">
                          Força
                        </span>
                        <span className="font-display text-xl text-[#9CE600] tabular-nums">
                          {team.strength.toFixed(0)}
                        </span>
                      </div>
                    </div>

                    {/* Informações Táticas */}
                    <div className="bg-[#06113C] rounded-lg p-3.5 border border-white/10 mb-4 space-y-2 text-xs">
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-slate-400">Técnico</span>
                        <span className="text-white font-semibold truncate">
                          {team.intel?.coach || "Comissão Técnica"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-slate-400">Esquema Base</span>
                        <span className="text-[#00AEEF] font-bold tabular-nums px-2 py-0.5 bg-[#0C1B54] rounded border border-white/15">
                          {team.intel?.formation || "4-3-3"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-slate-400">Forma Recente</span>
                        <div className="flex gap-1">
                          {(team.intel?.recent_form || "V-V-E-V-D")
                            .split("-")
                            .map((res, idx) => (
                              <span
                                key={idx}
                                className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center border ${
                                  res === "V"
                                    ? "bg-[#00B140]/20 text-[#9CE600] border-[#00B140]/40"
                                    : res === "E"
                                    ? "bg-amber-500/15 text-amber-300 border-amber-500/35"
                                    : "bg-[#E30613]/20 text-[#ff6b74] border-[#E30613]/40"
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
                      <span className="text-[11px] font-semibold text-slate-400 block mb-1.5 uppercase tracking-wider">
                        Voz da Imprensa
                      </span>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#06113C] border border-white/15 text-slate-200 text-xs font-medium">
                        <Newspaper className="w-3.5 h-3.5 text-[#00AEEF] shrink-0" />
                        <span>
                          {team.intel?.media_sentiment || "Em Observação"}
                        </span>
                      </div>
                    </div>

                    {/* Destaques / Atletas-Chave */}
                    {keyPlayers.length > 0 && (
                      <div className="mb-4">
                        <span className="text-[11px] font-semibold text-slate-400 block mb-1.5 uppercase tracking-wider">
                          Protagonistas
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {keyPlayers.slice(0, 3).map((kp) => (
                            <span
                              key={kp.id}
                              className="inline-flex items-center gap-1 bg-[#06113C] text-slate-100 text-[11px] font-medium px-2 py-0.5 rounded border border-white/15"
                            >
                              <Star className="w-3 h-3 text-[#9CE600] shrink-0" />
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
                      <div className="mb-4 bg-[#E30613]/10 border border-[#E30613]/30 p-2.5 rounded-lg text-xs">
                        <span className="font-bold text-[#ff6b74] flex items-center gap-1.5 mb-1">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>Alerta DM ({injuredInTeam.length})</span>
                        </span>
                        <p className="text-slate-200 text-[11px] truncate">
                          {injuredInTeam.map((p) => p.name).join(", ")}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Botão para abrir o Panorama */}
                  <Link
                    href={`/selecoes/${team.id}`}
                    className="mt-2 w-full py-2.5 px-4 bg-[#06113C] hover:bg-[#9CE600] text-white hover:text-[#06113C] font-bold text-xs uppercase tracking-wider rounded-lg transition-colors text-center border border-white/15 hover:border-[#9CE600] flex items-center justify-center gap-2"
                  >
                    <span>Ver Análise e Elenco</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
