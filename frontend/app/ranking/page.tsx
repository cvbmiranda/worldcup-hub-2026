"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Trophy } from "lucide-react";
import { api } from "../../services/api";

interface Team {
  id: number;
  name: string;
  flag_url: string;
}

interface Match {
  id: number;
  stage: string;
  score1: number | null;
  score2: number | null;
  penalties_score1?: number | null;
  penalties_score2?: number | null;
  team1: Team | null;
  team2: Team | null;
  played: boolean;
}

interface GlobalTeamStats extends Team {
  p: number;
  v: number;
  e: number;
  d: number;
  gp: number;
  gc: number;
  sg: number;
  pts: number;
  stageLevel: number;
  stageName: string;
}

export default function RankingPage() {
  const [ranking, setRanking] = useState<GlobalTeamStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("teams/"), api.get("matches/")])
      .then(([teamsRes, matchesRes]) => {
        const teams: Team[] = teamsRes.data;
        const matches: Match[] = matchesRes.data;

        const statsMap: Record<number, GlobalTeamStats> = {};
        teams.forEach((t) => {
          statsMap[t.id] = {
            ...t,
            p: 0,
            v: 0,
            e: 0,
            d: 0,
            gp: 0,
            gc: 0,
            sg: 0,
            pts: 0,
            stageLevel: 1,
            stageName: "Fase de Grupos",
          };
        });

        matches.forEach((m) => {
          if (
            !m.played ||
            m.score1 === null ||
            m.score2 === null ||
            !m.team1 ||
            !m.team2
          )
            return;

          const t1 = statsMap[m.team1.id];
          const t2 = statsMap[m.team2.id];
          if (!t1 || !t2) return;

          let winnerId = 0;
          if (m.score1 > m.score2) winnerId = t1.id;
          else if (m.score2 > m.score1) winnerId = t2.id;
          else if (m.penalties_score1 != null && m.penalties_score2 != null) {
            if (m.penalties_score1 > m.penalties_score2) winnerId = t1.id;
            else if (m.penalties_score2 > m.penalties_score1) winnerId = t2.id;
          }

          const isDraw = m.score1 === m.score2;

          const updateStats = (
            team: GlobalTeamStats,
            gf: number,
            ga: number,
            isMatchWinner: boolean
          ) => {
            team.p += 1;
            team.gp += gf;
            team.gc += ga;
            team.sg = team.gp - team.gc;

            if (isDraw) {
              team.e += 1;
              team.pts += 1;
            } else if (isMatchWinner) {
              team.v += 1;
              team.pts += 3;
            } else {
              team.d += 1;
            }
          };

          updateStats(t1, m.score1, m.score2, winnerId === t1.id);
          updateStats(t2, m.score2, m.score1, winnerId === t2.id);

          const stageVal = (stageStr: string, isMatchWinner: boolean) => {
            switch (stageStr) {
              case "FINAL":
                return isMatchWinner ? 7 : 6;
              case "SEMI":
                return 5;
              case "QUARTER":
                return 4;
              case "ROUND_16":
                return 3;
              case "ROUND_32":
                return 2;
              default:
                return 1;
            }
          };

          t1.stageLevel = Math.max(
            t1.stageLevel,
            stageVal(m.stage, winnerId === t1.id)
          );
          t2.stageLevel = Math.max(
            t2.stageLevel,
            stageVal(m.stage, winnerId === t2.id)
          );
        });

        const getStageName = (lvl: number) => {
          switch (lvl) {
            case 7:
              return "Campeão";
            case 6:
              return "Vice-Campeão";
            case 5:
              return "Semifinal";
            case 4:
              return "Quartas de Final";
            case 3:
              return "Oitavas de Final";
            case 2:
              return "16-avos de Final";
            default:
              return "Fase de Grupos";
          }
        };

        const results = Object.values(statsMap).map((t) => ({
          ...t,
          stageName: getStageName(t.stageLevel),
        }));

        results.sort((a, b) => {
          if (b.stageLevel !== a.stageLevel) return b.stageLevel - a.stageLevel;
          if (b.pts !== a.pts) return b.pts - a.pts;
          if (b.sg !== a.sg) return b.sg - a.sg;
          return b.gp - a.gp;
        });

        setRanking(results);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Erro ao buscar dados:", error);
        setLoading(false);
      });
  }, []);

  if (loading)
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3 text-slate-300">
        <Loader2 className="w-6 h-6 animate-spin text-[#9CE600]" />
        <span className="text-sm font-medium">
          Calculando classificação geral...
        </span>
      </div>
    );

  return (
    <div className="pb-12 space-y-6 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="pb-5 border-b border-white/15">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00AEEF] block mb-1">
          Classificação Consolidada
        </span>
        <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-white">
          Ranking Geral
        </h1>
        <p className="text-sm text-slate-300 mt-1.5">
          Desempenho consolidado das 48 seleções por fase alcançada, pontos e
          saldo de gols.
        </p>
      </div>

      {/* Ranking Table */}
      <div className="bg-[#0C1B54] rounded-xl overflow-hidden border border-white/15">
        <div className="grid grid-cols-5 h-1 w-full">
          <div className="bg-[#1D4ED8]" />
          <div className="bg-[#00AEEF]" />
          <div className="bg-[#00B140]" />
          <div className="bg-[#9CE600]" />
          <div className="bg-[#E30613]" />
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#0B1742] text-slate-400 border-b border-white/15 text-[11px] uppercase tracking-wider">
                <th className="px-3 py-3 font-semibold text-center w-14">
                  Pos
                </th>
                <th className="px-3 py-3 font-semibold w-56">Seleção</th>
                <th className="px-3 py-3 font-semibold text-left w-40">
                  Fase Alcançada
                </th>
                <th
                  className="px-2.5 py-3 text-center font-bold text-white w-12"
                  title="Pontos"
                >
                  Pts
                </th>
                <th className="px-2 py-3 text-center font-semibold w-10" title="Jogos">
                  J
                </th>
                <th
                  className="px-2 py-3 text-center font-semibold w-10"
                  title="Vitórias"
                >
                  V
                </th>
                <th
                  className="px-2 py-3 text-center font-semibold w-10"
                  title="Empates"
                >
                  E
                </th>
                <th
                  className="px-2 py-3 text-center font-semibold w-10"
                  title="Derrotas"
                >
                  D
                </th>
                <th
                  className="px-2 py-3 text-center font-semibold w-11"
                  title="Gols Pró"
                >
                  GP
                </th>
                <th
                  className="px-2 py-3 text-center font-semibold w-11"
                  title="Gols Contra"
                >
                  GC
                </th>
                <th
                  className="px-3 py-3 text-center font-semibold w-12"
                  title="Saldo de Gols"
                >
                  SG
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {ranking.map((team, index) => {
                const isChampion = index === 0 && team.stageLevel === 7;
                const posColor =
                  index === 0
                    ? "text-[#9CE600] font-display"
                    : index === 1
                    ? "text-[#00AEEF] font-display"
                    : index === 2
                    ? "text-white font-display"
                    : "text-slate-400 font-semibold";

                return (
                  <tr
                    key={team.id}
                    className={`hover:bg-white/[0.04] transition-colors ${
                      isChampion ? "bg-[#9CE600]/[0.06]" : ""
                    }`}
                  >
                    <td className="px-3 py-2.5 text-center tabular-nums">
                      <span className={`text-xs sm:text-sm ${posColor}`}>
                        {index + 1}º
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <Link
                        href={`/selecoes/${team.id}`}
                        className="flex items-center gap-2.5 group"
                      >
                        <img
                          src={team.flag_url}
                          alt={team.name}
                          className="w-6 h-4 rounded-[3px] object-cover shrink-0 border border-white/20"
                        />
                        <span
                          className={`text-sm font-semibold truncate group-hover:text-[#9CE600] transition-colors ${
                            isChampion ? "text-white" : "text-slate-100"
                          }`}
                        >
                          {team.name}
                        </span>
                        {isChampion && (
                          <Trophy
                            className="w-3.5 h-3.5 text-[#9CE600] shrink-0"
                            strokeWidth={2.25}
                          />
                        )}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-left">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold border whitespace-nowrap ${
                          team.stageLevel === 7
                            ? "bg-[#9CE600] text-[#06113C] border-[#9CE600]"
                            : team.stageLevel >= 2
                            ? "bg-[#00AEEF]/15 text-[#00AEEF] border-[#00AEEF]/35"
                            : "bg-[#06113C] text-slate-300 border-white/15"
                        }`}
                      >
                        {team.stageName}
                      </span>
                    </td>
                    <td className="px-2.5 py-2.5 text-center font-bold text-white tabular-nums">
                      {team.pts}
                    </td>
                    <td className="px-2 py-2.5 text-center text-slate-300 tabular-nums">
                      {team.p}
                    </td>
                    <td className="px-2 py-2.5 text-center text-slate-300 tabular-nums">
                      {team.v}
                    </td>
                    <td className="px-2 py-2.5 text-center text-slate-300 tabular-nums">
                      {team.e}
                    </td>
                    <td className="px-2 py-2.5 text-center text-slate-300 tabular-nums">
                      {team.d}
                    </td>
                    <td className="px-2 py-2.5 text-center text-slate-300 tabular-nums">
                      {team.gp}
                    </td>
                    <td className="px-2 py-2.5 text-center text-slate-300 tabular-nums">
                      {team.gc}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-center font-bold tabular-nums ${
                        team.sg > 0
                          ? "text-[#9CE600]"
                          : team.sg < 0
                          ? "text-[#ff6b74]"
                          : "text-slate-300"
                      }`}
                    >
                      {team.sg > 0 ? `+${team.sg}` : team.sg}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
