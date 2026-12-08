"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RefreshCw,
  Sparkles,
  Check,
  X,
  Newspaper,
  Crosshair,
  Tv,
  Stethoscope,
  Users,
  Search,
  Award,
  Star,
  Loader2,
} from "lucide-react";
import {
  getTeamDetail,
  refreshTeamIntel,
  TeamDetail,
} from "../../../services/api";

export default function SelecaoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const unwrappedParams = use(params);
  const teamId = parseInt(unwrappedParams.id, 10);

  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [positionFilter, setPositionFilter] = useState<string>("ALL");
  const [playerSearch, setPlayerSearch] = useState<string>("");

  const loadData = () => {
    getTeamDetail(teamId)
      .then((data) => {
        setTeam(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro ao buscar detalhes da seleção:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, [teamId]);

  const handleRefreshIntel = async () => {
    setRefreshing(true);
    try {
      const updated = await refreshTeamIntel(teamId);
      setTeam(updated);
    } catch (err) {
      alert("Erro ao regenerar inteligência com IA. Tente novamente.");
    } finally {
      setRefreshing(false);
    }
  };

  if (loading || !team) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3 text-zinc-400">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
        <span className="text-sm font-medium">
          Carregando dossiê da seleção...
        </span>
      </div>
    );
  }

  const { intel, players } = team;

  const filteredPlayers = players.filter((p) => {
    const matchesPos =
      positionFilter === "ALL" || p.position === positionFilter;
    const q = playerSearch.toLowerCase().trim();
    if (!q) return matchesPos;
    return (
      matchesPos &&
      (p.name.toLowerCase().includes(q) || p.club.toLowerCase().includes(q))
    );
  });

  const injuredPlayers = players.filter(
    (p) => p.injury_status === "INJURED" || p.injury_status === "DOUBT"
  );

  return (
    <div className="pb-16 space-y-8">
      {/* Botão Voltar */}
      <div>
        <Link
          href="/selecoes"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#121622] hover:bg-white/[0.06] text-zinc-300 hover:text-white border border-white/10 text-xs font-medium transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar para o Hub de Seleções</span>
        </Link>
      </div>

      {/* Header Principal da Federação */}
      <section className="bg-[#121622] border border-white/10 rounded-xl p-6 md:p-8">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <img
              src={
                team.flag_url ||
                "https://upload.wikimedia.org/wikipedia/commons/b/b0/No_flag.svg"
              }
              alt={team.name}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border border-white/15 shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="px-2.5 py-0.5 bg-[#09090B] border border-white/10 text-zinc-200 text-xs font-semibold rounded-md">
                  Grupo {team.group_name}
                </span>
                <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-md tabular-nums">
                  FIFA #{intel?.fifa_ranking || "-"}
                </span>
                <span className="px-2.5 py-0.5 bg-[#09090B] border border-white/10 text-zinc-300 text-xs font-semibold rounded-md tabular-nums">
                  Força {team.strength.toFixed(0)}
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                {team.name}
              </h1>

              <p className="text-zinc-400 text-sm mt-1.5">
                Técnico:{" "}
                <strong className="text-zinc-200 font-medium">
                  {intel?.coach || "Comissão Técnica"}
                </strong>{" "}
                · Esquema Base:{" "}
                <strong className="text-white font-semibold tabular-nums">
                  {intel?.formation || "4-3-3"}
                </strong>
              </p>
            </div>
          </div>

          {/* Botão de Regeneração IA */}
          <div className="flex flex-col items-start lg:items-end gap-1.5">
            <button
              onClick={handleRefreshIntel}
              disabled={refreshing}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                strokeWidth={2}
              />
              <span>
                {refreshing
                  ? "Processando análise..."
                  : "Atualizar Análise com IA"}
              </span>
            </button>
            <span className="text-[11px] text-zinc-500 tabular-nums">
              Última sincronização:{" "}
              {intel?.last_updated
                ? new Date(intel.last_updated).toLocaleDateString("pt-BR")
                : "Hoje"}
            </span>
          </div>
        </div>
      </section>

      {/* Grid de Conteúdo Tático e Mídia + IA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna 1 e 2: Síntese de IA e Prós/Contras */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card Síntese de Inteligência Artificial */}
          <section className="bg-[#121622] border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                <h2 className="text-base font-semibold text-white">
                  Panorama Tático
                </h2>
              </div>
              <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-md">
                WorldCup Intel 2026
              </span>
            </div>

            <div className="text-zinc-300 text-sm leading-relaxed whitespace-pre-line bg-[#09090B] p-4 rounded-lg border border-white/[0.06]">
              {intel?.ai_analysis ||
                "Análise em processamento pelo motor de IA."}
            </div>

            <div className="mt-4 pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-zinc-500 font-medium">
                  Estilo Predominante:
                </span>
                <span className="text-zinc-200 font-medium bg-[#09090B] border border-white/10 px-2.5 py-1 rounded-md">
                  {intel?.tactical_style || "Futebol Propositivo"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-zinc-500 font-medium">
                  Retrospecto Recente:
                </span>
                <div className="flex gap-1">
                  {(intel?.recent_form || "V-V-E-V-D")
                    .split("-")
                    .map((res, idx) => (
                      <span
                        key={idx}
                        className={`w-5 h-5 rounded text-[11px] font-semibold flex items-center justify-center border ${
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
          </section>

          {/* Card Prós & Contras Táticos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pontos Fortes */}
            <section className="bg-[#121622] border border-white/10 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.06]">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
                  Pontos Fortes
                </h3>
              </div>
              <ul className="space-y-2.5">
                {(intel?.strengths && intel.strengths.length > 0
                  ? intel.strengths
                  : [
                      "Qualidade técnica individual",
                      "Solidez nas transições ofensivas",
                    ]
                ).map((str, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-zinc-300 leading-relaxed"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Vulnerabilidades Táticas */}
            <section className="bg-[#121622] border border-white/10 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.06]">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
                  Vulnerabilidades Táticas
                </h3>
              </div>
              <ul className="space-y-2.5">
                {(intel?.weaknesses && intel.weaknesses.length > 0
                  ? intel.weaknesses
                  : [
                      "Exposição a contra-ataques velozes",
                      "Dificuldade na recomposição",
                    ]
                ).map((wkn, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-zinc-300 leading-relaxed"
                  >
                    <X className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{wkn}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* Coluna 3: Voz da Mídia e Boletim DM */}
        <div className="space-y-6">
          {/* Card Voz da Imprensa */}
          <section className="bg-[#121622] border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.06]">
              <Newspaper className="w-4 h-4 text-zinc-400" />
              <h2 className="text-base font-semibold text-white">
                Voz da Imprensa
              </h2>
            </div>

            <div className="mb-4">
              <span className="text-[11px] font-medium text-zinc-500 block mb-1.5 uppercase tracking-wider">
                Termômetro Editorial
              </span>
              <div className="p-3 rounded-lg bg-[#09090B] border border-white/10 text-zinc-200 text-xs font-medium flex items-center gap-2">
                <Crosshair className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>{intel?.media_sentiment || "Candidato Competitivo"}</span>
              </div>
            </div>

            <p className="text-zinc-300 text-xs leading-relaxed mb-4">
              {intel?.press_summary ||
                "Imprensa esportiva acompanha de perto a preparação e amistosos preparatórios."}
            </p>

            <div>
              <span className="text-[11px] font-medium text-zinc-500 block mb-2 uppercase tracking-wider">
                Veículos Monitorados
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(intel?.media_sources && intel.media_sources.length > 0
                  ? intel.media_sources
                  : ["GloboEsporte", "The Athletic", "Marca", "L'Équipe"]
                ).map((src, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 text-[11px] bg-[#09090B] border border-white/10 text-zinc-300 px-2.5 py-1 rounded-md font-medium"
                  >
                    <Tv className="w-3 h-3 text-zinc-500" />
                    <span>{src}</span>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Card Boletim Médico & DM */}
          <section className="bg-[#121622] border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-zinc-400" />
                <h2 className="text-base font-semibold text-white">
                  Boletim Médico
                </h2>
              </div>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border tabular-nums ${
                  injuredPlayers.length === 0
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                }`}
              >
                {injuredPlayers.length === 0
                  ? "DM Zerado"
                  : `${injuredPlayers.length} Alertas`}
              </span>
            </div>

            <p className="text-zinc-300 text-xs leading-relaxed mb-4">
              {intel?.key_injuries_summary || "Elenco 100% apto fisicamente."}
            </p>

            {injuredPlayers.length > 0 && (
              <div className="space-y-2">
                {injuredPlayers.map((ip) => (
                  <div
                    key={ip.id}
                    className="p-3 bg-[#09090B] rounded-lg border border-rose-500/20 text-xs"
                  >
                    <div className="flex justify-between items-center gap-2 mb-1">
                      <span className="font-semibold text-white">
                        {ip.name}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          ip.injury_status === "INJURED"
                            ? "bg-rose-500/15 text-rose-400"
                            : "bg-amber-500/15 text-amber-400"
                        }`}
                      >
                        {ip.injury_status_display}
                      </span>
                    </div>
                    {ip.injury_notes && (
                      <p className="text-zinc-400 text-[11px]">
                        {ip.injury_notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Seção de Convocados */}
      <section className="bg-[#121622] border border-white/10 rounded-xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-white/[0.06]">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-500" />
              <h2 className="text-xl font-bold text-white tracking-tight tabular-nums">
                Lista de Convocados ({players.length})
              </h2>
            </div>
            <p className="text-zinc-400 text-xs mt-1">
              Mapeamento de atletas, clubes atuais, posições, numerações e
              condição física.
            </p>
          </div>

          {/* Campo de Busca de Jogadores */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={playerSearch}
              onChange={(e) => setPlayerSearch(e.target.value)}
              placeholder="Filtrar por nome ou clube..."
              className="w-full bg-[#09090B] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>

        {/* Filtros de Posição */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { key: "ALL", label: "Todos os Setores" },
            { key: "GK", label: "Goleiros (GK)" },
            { key: "DEF", label: "Defensores (DEF)" },
            { key: "MID", label: "Meio-Campistas (MID)" },
            { key: "FWD", label: "Atacantes (FWD)" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setPositionFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                positionFilter === tab.key
                  ? "bg-emerald-500 text-zinc-950 font-semibold"
                  : "bg-[#09090B] hover:bg-white/[0.04] text-zinc-400 hover:text-white border border-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Grid de Atletas */}
        {filteredPlayers.length === 0 ? (
          <div className="text-center py-12 bg-[#09090B] rounded-lg border border-white/[0.06]">
            <p className="text-zinc-400 text-xs">
              Nenhum jogador encontrado com os filtros selecionados.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredPlayers.map((player) => {
              const isInjured = player.injury_status === "INJURED";
              const isDoubt = player.injury_status === "DOUBT";

              return (
                <div
                  key={player.id}
                  className="bg-[#09090B] border border-white/10 hover:border-white/20 rounded-xl p-4 flex flex-col justify-between transition-colors"
                >
                  <div>
                    {/* Topo do Atleta */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="w-8 h-8 rounded-md bg-[#121622] border border-white/10 text-zinc-100 font-bold text-xs tabular-nums flex items-center justify-center">
                        #{player.number || "-"}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#121622] text-zinc-300 border border-white/10">
                        {player.position_display}
                      </span>
                    </div>

                    {/* Nome e Clube */}
                    <h3 className="text-sm font-semibold text-white truncate">
                      {player.name}
                    </h3>
                    <p className="text-zinc-400 text-xs truncate mt-0.5 tabular-nums">
                      {player.club || "Clube não informado"}
                      {player.age ? ` · ${player.age} anos` : ""}
                    </p>

                    {/* Badges de Destaque */}
                    {(player.is_captain || player.is_key_player) && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {player.is_captain && (
                          <span className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-400 border border-amber-500/25 text-[10px] font-semibold px-2 py-0.5 rounded">
                            <Award className="w-3 h-3" />
                            Capitão
                          </span>
                        )}
                        {player.is_key_player && (
                          <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-[10px] font-semibold px-2 py-0.5 rounded">
                            <Star className="w-3 h-3" />
                            Destaque
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Status Físico / DM */}
                  <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
                    <span className="text-zinc-500">Condição</span>
                    <span
                      className={`font-medium flex items-center gap-1.5 ${
                        isInjured
                          ? "text-rose-400"
                          : isDoubt
                          ? "text-amber-400"
                          : "text-emerald-400"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {player.injury_status_display}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
