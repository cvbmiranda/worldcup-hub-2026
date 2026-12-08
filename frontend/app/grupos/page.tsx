"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Dices, Trash2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { api, updateMatchResult, bulkUpdateMatches } from "../../services/api";
import MatchCard, { Match } from "../../components/MatchCard";
import { getGroupTheme } from "../../utils/groupColors";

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

  const samplePoisson = (lam: number) => {
    const limit = Math.exp(-lam);
    let k = 0;
    let p = 1;
    while (p > limit) {
      k += 1;
      p *= Math.random();
    }
    return k - 1;
  };

  const handleRandomFill = async () => {
    const updatesPayload: { id: number; score1: number; score2: number }[] = [];
    const updatedMatches = matches.map((m) => {
      if (m.stage === "GROUP" && m.team1 && m.team2) {
        const diff = ((m.team1.strength ?? 75) - (m.team2.strength ?? 75)) / 14;
        const lam1 = Math.max(0.25, Math.min(3.4, 1.25 * Math.exp(diff * 0.55)));
        const lam2 = Math.max(0.25, Math.min(3.4, 1.25 * Math.exp(-diff * 0.55)));
        const s1 = Math.min(6, samplePoisson(lam1));
        const s2 = Math.min(6, samplePoisson(lam2));
        updatesPayload.push({ id: m.id, score1: s1, score2: s2 });
        return { ...m, score1: s1, score2: s2 };
      }
      return m;
    });
    setMatches(updatedMatches);
    if (updatesPayload.length > 0) {
      await bulkUpdateMatches(updatesPayload).catch(console.error);
    }
  };

  const handleClearAll = async () => {
    const updatesPayload: { id: number; score1: null; score2: null }[] = [];
    const updatedMatches = matches.map((m) => {
      if (m.stage === "GROUP") {
        updatesPayload.push({ id: m.id, score1: null, score2: null });
        return { ...m, score1: null, score2: null };
      }
      return m;
    });
    setMatches(updatedMatches);
    if (updatesPayload.length > 0) {
      await bulkUpdateMatches(updatesPayload).catch(console.error);
    }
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
      <div className="flex flex-col justify-center items-center h-64 gap-3 text-slate-300">
        <Loader2 className="w-6 h-6 animate-spin text-[#9CE600]" />
        <span className="text-sm font-medium">
          Carregando grupos e partidas...
        </span>
      </div>
    );

  return (
    <div className="pb-12 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/15">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00AEEF] block mb-1">
            Copa do Mundo 2026
          </span>
          <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-white">
            Fase de Grupos
          </h1>
          <p className="text-sm text-slate-300 mt-1.5">
            Preencha os placares das 3 rodadas para atualizar a classificação em
            tempo real.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRandomFill}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#9CE600] hover:bg-[#b0f522] text-[#06113C] font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Dices className="w-4 h-4" strokeWidth={2.25} />
            <span>Simular Placares</span>
          </button>
          <button
            onClick={handleClearAll}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0C1B54] hover:bg-[#E30613]/15 text-slate-200 hover:text-[#ff6b74] border border-white/15 hover:border-[#E30613]/40 font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" strokeWidth={2} />
            <span>Limpar Tudo</span>
          </button>
        </div>
      </div>

      {/* Groups List */}
      <div className="flex flex-col gap-7">
        {groups.map((group) => {
          const groupMatches = matches
            .filter((m) => m.group === group.id)
            .sort((a, b) => a.id - b.id);
          const standings = calculateTable(group.teams, groupMatches);
          const theme = getGroupTheme(group.name);

          const currentRound = activeRounds[group.id] || 1;
          const roundMatches = groupMatches.filter(
            (m) => (m.round_number || 1) === currentRound
          );

          return (
            <section
              key={group.id}
              className="w-full bg-[#0C1B54] rounded-xl overflow-hidden border border-white/15"
            >
              {/* Per-Group Official 2026 Color Header Band */}
              <div
                className="px-5 py-3 flex items-center justify-between"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.textOnAccent,
                }}
              >
                <div className="flex items-baseline gap-3">
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] opacity-85">
                    Grupo
                  </span>
                  <span className="font-display text-3xl sm:text-4xl leading-none tracking-tight">
                    {group.name}
                  </span>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-black/15">
                  Top 2 classificam direto
                </span>
              </div>

              <div className="flex flex-col lg:flex-row items-stretch">
                {/* Standings Table */}
                <div className="w-full lg:w-[46%] border-b lg:border-b-0 lg:border-r border-white/15 flex flex-col">
                  <div className="w-full flex-1 overflow-x-auto flex flex-col">
                    <table className="w-full h-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-[#0B1742] text-slate-400 border-b border-white/10 text-[11px] uppercase tracking-wider">
                          <th className="pl-4 pr-2 py-2.5 font-semibold">
                            Seleção
                          </th>
                          <th
                            className="px-1.5 py-2.5 text-center font-bold text-white w-8"
                            title="Pontos"
                          >
                            P
                          </th>
                          <th
                            className="px-1.5 py-2.5 text-center font-semibold w-7"
                            title="Jogos"
                          >
                            J
                          </th>
                          <th
                            className="px-1.5 py-2.5 text-center font-semibold w-7"
                            title="Vitórias"
                          >
                            V
                          </th>
                          <th
                            className="px-1.5 py-2.5 text-center font-semibold w-7"
                            title="Empates"
                          >
                            E
                          </th>
                          <th
                            className="px-1.5 py-2.5 text-center font-semibold w-7"
                            title="Derrotas"
                          >
                            D
                          </th>
                          <th
                            className="px-1.5 py-2.5 text-center font-semibold w-8"
                            title="Saldo de Gols"
                          >
                            SG
                          </th>
                          <th
                            className="pl-1.5 pr-3 py-2.5 text-center font-semibold w-11"
                            title="Aproveitamento"
                          >
                            %
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {standings.map((team, index) => {
                          const isQualified = index < 2;
                          return (
                            <tr
                              key={team.id}
                              className="hover:bg-white/[0.04] transition-colors"
                            >
                              <td
                                className="pl-3 pr-2 py-4 font-medium text-white border-l-4 max-w-[165px]"
                                style={{
                                  borderLeftColor: isQualified
                                    ? "#00B140"
                                    : "transparent",
                                }}
                              >
                                <Link
                                  href={`/selecoes/${team.id}`}
                                  className="flex items-center gap-2.5 group/team min-w-0"
                                >
                                  <span
                                    className={`w-4 text-center text-xs font-bold tabular-nums shrink-0 ${
                                      isQualified
                                        ? "text-[#9CE600]"
                                        : "text-slate-400"
                                    }`}
                                  >
                                    {index + 1}
                                  </span>
                                  <img
                                    src={team.flag_url}
                                    alt={team.name}
                                    className="w-6 h-4 rounded-[3px] object-cover shrink-0 border border-white/20"
                                  />
                                  <span className="truncate text-sm font-semibold text-white group-hover/team:text-[#9CE600] transition-colors">
                                    {team.name}
                                  </span>
                                </Link>
                              </td>

                              <td className="px-1.5 py-4 text-center font-bold text-white tabular-nums">
                                {team.pts}
                              </td>
                              <td className="px-1.5 py-4 text-center text-slate-300 tabular-nums">
                                {team.p}
                              </td>
                              <td className="px-1.5 py-4 text-center text-slate-300 tabular-nums">
                                {team.v}
                              </td>
                              <td className="px-1.5 py-4 text-center text-slate-300 tabular-nums">
                                {team.e}
                              </td>
                              <td className="px-1.5 py-4 text-center text-slate-300 tabular-nums">
                                {team.d}
                              </td>
                              <td
                                className={`px-1.5 py-4 text-center font-semibold tabular-nums ${
                                  team.sg > 0
                                    ? "text-[#9CE600]"
                                    : team.sg < 0
                                    ? "text-[#ff6b74]"
                                    : "text-slate-300"
                                }`}
                              >
                                {team.sg > 0 ? `+${team.sg}` : team.sg}
                              </td>
                              <td className="pl-1.5 pr-3 py-4 text-center text-xs text-slate-300 tabular-nums">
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
                <div className="w-full lg:w-[54%] p-4 sm:p-5 flex flex-col justify-between bg-[#0B1742]">
                  <div className="flex items-center justify-between bg-[#06113C] rounded-lg px-2 py-1.5 mb-4 border border-white/15">
                    <button
                      onClick={() => changeRound(group.id, -1)}
                      disabled={currentRound === 1}
                      aria-label="Rodada anterior"
                      className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="font-display text-xs text-white uppercase tracking-widest tabular-nums">
                      {currentRound}ª Rodada
                    </span>
                    <button
                      onClick={() => changeRound(group.id, 1)}
                      disabled={currentRound === 3}
                      aria-label="Próxima rodada"
                      className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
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
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
