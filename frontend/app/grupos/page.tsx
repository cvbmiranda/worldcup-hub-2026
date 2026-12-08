"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Dices, Trash2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { api, updateMatchResult } from "../../services/api";
import MatchCard, { Match } from "../../components/MatchCard";

interface Team {
  id: number;
  name: string;
  strength: number;
  flag_url: string;
}

interface Group {
  id: number;
  name: string;
  teams: Team[];
}

export default function GruposPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeRounds, setActiveRounds] = useState<{ [key: number]: number }>({});

  const saveTimeouts = useRef<{ [key: number]: NodeJS.Timeout }>({});

  useEffect(() => {
    Promise.all([api.get("groups/"), api.get("matches/")])
      .then(([groupsResponse, matchesResponse]) => {
        setGroups(groupsResponse.data);
        setMatches(matchesResponse.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Erro na API:", error);
        setLoading(false);
      });
  }, []);

  const handleScoreChange = (
    matchId: number,
    team: "team1" | "team2",
    score: number | null
  ) => {
    setMatches((prevMatches) => {
      const updatedMatches = prevMatches.map((m) =>
        m.id === matchId
          ? { ...m, [team === "team1" ? "score1" : "score2"]: score }
          : m
      );

      const updatedMatch = updatedMatches.find((m) => m.id === matchId);

      if (updatedMatch) {
        if (saveTimeouts.current[matchId]) {
          clearTimeout(saveTimeouts.current[matchId]);
        }
        saveTimeouts.current[matchId] = setTimeout(() => {
          updateMatchResult(
            matchId,
            updatedMatch.score1,
            updatedMatch.score2
          ).catch((err) =>
            console.error(`Erro ao salvar partida ${matchId}:`, err)
          );
        }, 800);
      }

      return updatedMatches;
    });
  };

  const calculateTable = (groupTeams: Team[], groupMatches: Match[]) => {
    const table = groupTeams.map((team) => ({
      ...team,
      pts: 0,
      p: 0,
      v: 0,
      e: 0,
      d: 0,
      gp: 0,
      gc: 0,
      sg: 0,
      perc: "0.0",
    }));

    groupMatches.forEach((match) => {
      if (match.score1 !== null && match.score2 !== null) {
        const t1 = table.find((t) => t.id === match.team1?.id);
        const t2 = table.find((t) => t.id === match.team2?.id);

        if (t1 && t2) {
          t1.p += 1;
          t2.p += 1;
          t1.gp += match.score1;
          t1.gc += match.score2;
          t2.gp += match.score2;
          t2.gc += match.score1;

          if (match.score1 > match.score2) {
            t1.pts += 3;
            t1.v += 1;
            t2.d += 1;
          } else if (match.score1 < match.score2) {
            t2.pts += 3;
            t2.v += 1;
            t1.d += 1;
          } else {
            t1.pts += 1;
            t2.pts += 1;
            t1.e += 1;
            t2.e += 1;
          }
          t1.sg = t1.gp - t1.gc;
          t2.sg = t2.gp - t2.gc;
        }
      }
    });

    return table
      .map((team) => {
        const perc =
          team.p > 0 ? ((team.pts / (team.p * 3)) * 100).toFixed(1) : "0.0";
        return { ...team, perc };
      })
      .sort((a, b) => b.pts - a.pts || b.sg - a.sg || b.gp - a.gp);
  };

  const handleRandomFill = () => {
    const updatedMatches = matches.map((m) => {
      if (m.stage === "GROUP" && m.team1 && m.team2) {
        const t1 = m.team1 as any;
        const t2 = m.team2 as any;
        const diff = (t1.strength - t2.strength) / 20;
        const s1 = Math.max(0, Math.round(1.5 + diff + (Math.random() * 2 - 1)));
        const s2 = Math.max(0, Math.round(1.5 - diff + (Math.random() * 2 - 1)));
        return { ...m, score1: s1, score2: s2 };
      }
      return m;
    });
    setMatches(updatedMatches);
    updatedMatches.forEach((m) => {
      if (m.stage === "GROUP") {
        updateMatchResult(m.id, m.score1, m.score2).catch(console.error);
      }
    });
  };

  const handleClearAll = () => {
    const updatedMatches = matches.map((m) => {
      if (m.stage === "GROUP") {
        return { ...m, score1: null, score2: null };
      }
      return m;
    });
    setMatches(updatedMatches);
    updatedMatches.forEach((m) => {
      if (m.stage === "GROUP") {
        updateMatchResult(m.id, null, null).catch(console.error);
      }
    });
  };

  const changeRound = (groupId: number, dir: number) => {
    setActiveRounds((prev) => {
      const current = prev[groupId] || 1;
      const next = Math.max(1, Math.min(3, current + dir));
      return { ...prev, [groupId]: next };
    });
  };

  if (loading)
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3 text-zinc-400">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
        <span className="text-sm font-medium">Carregando grupos e partidas...</span>
      </div>
    );

  return (
    <div className="pb-12 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Fase de Grupos
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Preencha os placares das 3 rodadas para atualizar a classificação em tempo real.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRandomFill}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            <Dices className="w-4 h-4" strokeWidth={2} />
            <span>Simular Placares</span>
          </button>
          <button
            onClick={handleClearAll}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121622] hover:bg-rose-500/10 text-zinc-300 hover:text-rose-400 border border-white/10 hover:border-rose-500/30 font-medium text-sm transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.75} />
            <span>Limpar Tudo</span>
          </button>
        </div>
      </div>

      {/* Groups List */}
      <div className="flex flex-col gap-6">
        {groups.map((group) => {
          const groupMatches = matches
            .filter((m) => m.group === group.id)
            .sort((a, b) => a.id - b.id);
          const standings = calculateTable(group.teams, groupMatches);

          const currentRound = activeRounds[group.id] || 1;
          const roundMatches = groupMatches.filter(
            (m) => (m.round_number || 1) === currentRound
          );

          return (
            <section
              key={group.id}
              className="w-full bg-[#121622] rounded-xl overflow-hidden border border-white/10 flex flex-col lg:flex-row"
            >
              {/* Standings Table */}
              <div className="w-full lg:w-[54%] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col">
                <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#0E121B]">
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                    Grupo {group.name}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Top 2 classificam direto
                  </span>
                </div>

                <div className="w-full overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="text-zinc-500 border-b border-white/[0.06] text-[11px] uppercase tracking-wider">
                        <th className="pl-5 pr-3 py-2.5 font-semibold">Seleção</th>
                        <th
                          className="px-2 py-2.5 text-center font-semibold text-zinc-200 w-9"
                          title="Pontos"
                        >
                          P
                        </th>
                        <th className="px-2 py-2.5 text-center font-semibold w-8" title="Jogos">
                          J
                        </th>
                        <th className="px-2 py-2.5 text-center font-semibold w-8" title="Vitórias">
                          V
                        </th>
                        <th className="px-2 py-2.5 text-center font-semibold w-8" title="Empates">
                          E
                        </th>
                        <th className="px-2 py-2.5 text-center font-semibold w-8" title="Derrotas">
                          D
                        </th>
                        <th
                          className="px-2 py-2.5 text-center font-semibold w-9"
                          title="Saldo de Gols"
                        >
                          SG
                        </th>
                        <th
                          className="pl-2 pr-4 py-2.5 text-center font-semibold w-12"
                          title="Aproveitamento"
                        >
                          %
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {standings.map((team, index) => {
                        const isQualified = index < 2;
                        return (
                          <tr
                            key={team.id}
                            className="hover:bg-white/[0.03] transition-colors"
                          >
                            <td
                              className={`pl-4 pr-3 py-3 font-medium text-zinc-100 border-l-2 ${
                                isQualified
                                  ? "border-l-emerald-500"
                                  : "border-l-transparent"
                              }`}
                            >
                              <Link
                                href={`/selecoes/${team.id}`}
                                className="flex items-center gap-3 group/team"
                              >
                                <span
                                  className={`w-4 text-center text-xs font-semibold tabular-nums ${
                                    isQualified
                                      ? "text-emerald-400"
                                      : "text-zinc-500"
                                  }`}
                                >
                                  {index + 1}
                                </span>
                                <img
                                  src={team.flag_url}
                                  alt={team.name}
                                  className="w-6 h-6 rounded-full object-cover shrink-0 border border-white/10"
                                />
                                <span className="truncate text-sm text-zinc-100 group-hover/team:text-emerald-400 transition-colors">
                                  {team.name}
                                </span>
                              </Link>
                            </td>

                            <td className="px-2 py-3 text-center font-bold text-white tabular-nums">
                              {team.pts}
                            </td>
                            <td className="px-2 py-3 text-center text-zinc-400 tabular-nums">
                              {team.p}
                            </td>
                            <td className="px-2 py-3 text-center text-zinc-400 tabular-nums">
                              {team.v}
                            </td>
                            <td className="px-2 py-3 text-center text-zinc-400 tabular-nums">
                              {team.e}
                            </td>
                            <td className="px-2 py-3 text-center text-zinc-400 tabular-nums">
                              {team.d}
                            </td>
                            <td
                              className={`px-2 py-3 text-center font-medium tabular-nums ${
                                team.sg > 0
                                  ? "text-emerald-400"
                                  : team.sg < 0
                                  ? "text-rose-400"
                                  : "text-zinc-400"
                              }`}
                            >
                              {team.sg > 0 ? `+${team.sg}` : team.sg}
                            </td>
                            <td className="pl-2 pr-4 py-3 text-center text-xs text-zinc-400 tabular-nums">
                              {team.perc}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Round Matches */}
              <div className="w-full lg:w-[46%] p-4 sm:p-5 flex flex-col justify-between bg-[#121622]">
                <div className="flex items-center justify-between bg-[#09090B] rounded-lg px-2 py-1.5 mb-4 border border-white/10">
                  <button
                    onClick={() => changeRound(group.id, -1)}
                    disabled={currentRound === 1}
                    aria-label="Rodada anterior"
                    className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-semibold text-zinc-200 uppercase tracking-wider tabular-nums">
                    {currentRound}ª Rodada
                  </span>
                  <button
                    onClick={() => changeRound(group.id, 1)}
                    disabled={currentRound === 3}
                    aria-label="Próxima rodada"
                    className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-col gap-3 flex-1 justify-center">
                  {roundMatches.map((match) => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      onScoreChange={handleScoreChange}
                    />
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
