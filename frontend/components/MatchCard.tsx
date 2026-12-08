interface Team {
  id: number;
  name: string;
  flag_url: string;
  strength?: number;
}

export interface Match {
  id: number;
  official_id?: number | null;
  round_number?: number | null;
  team1: Team;
  team2: Team;
  score1: number | null;
  score2: number | null;
  penalties_score1?: number | null;
  penalties_score2?: number | null;
  group: number;
  stage?: string;
  match_date_utc?: string;
  stadium_name?: string;
  played?: boolean;
}

interface MatchCardProps {
  match: Match;
  onScoreChange: (
    matchId: number,
    team: "team1" | "team2",
    score: number | null,
    isPenalty?: boolean
  ) => void;
}

export default function MatchCard({ match, onScoreChange }: MatchCardProps) {
  const isKnockout = match.stage && match.stage !== "GROUP";
  const isTied =
    match.score1 !== null &&
    match.score2 !== null &&
    match.score1 === match.score2;
  const showPenalties = isKnockout && isTied;

  let matchInfo = "";
  if (match.official_id || match.match_date_utc || match.stadium_name) {
    const parts = [];
    if (match.official_id) parts.push(`Jogo #${match.official_id}`);
    if (match.match_date_utc) {
      const d = new Date(match.match_date_utc);
      const day = d.getDate().toString().padStart(2, "0");
      const month = (d.getMonth() + 1).toString().padStart(2, "0");
      const hours = d.getHours().toString().padStart(2, "0");
      const minutes = d.getMinutes().toString().padStart(2, "0");
      parts.push(`${day}/${month} ${hours}:${minutes}`);
    }
    if (match.stadium_name) parts.push(match.stadium_name);
    matchInfo = parts.join(" · ");
  }

  return (
    <div
      className={`w-full flex flex-col bg-[#06113C] border border-white/15 hover:border-white/30 rounded-lg transition-colors ${
        isKnockout ? "p-1.5" : "p-3"
      }`}
    >
      {matchInfo && (
        <div className="text-[11px] text-slate-400 font-medium text-center mb-2.5 pb-2 border-b border-white/10 truncate tabular-nums">
          {matchInfo}
        </div>
      )}

      {isKnockout ? (
        <div className="w-full flex flex-col">
          {/* Linha Time 1 */}
          <div className="flex justify-between items-center w-full py-1 border-b border-white/10">
            <div className="flex items-center gap-1.5 min-w-0">
              {match.team1?.flag_url ? (
                <img
                  src={match.team1.flag_url}
                  alt={match.team1.name}
                  className="w-5 h-3.5 rounded-[3px] object-cover shrink-0 border border-white/20"
                />
              ) : (
                <span className="w-5 h-3.5 rounded-[3px] bg-white/10 border border-white/15 shrink-0" />
              )}
              <span className="text-[11px] font-semibold text-slate-100 truncate w-14 leading-tight">
                {match.team1 ? match.team1.name : "A definir"}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {showPenalties && (
                <input
                  type="number"
                  min="0"
                  aria-label="Pênaltis Time 1"
                  className="w-4 text-center text-[10px] font-bold tabular-nums text-[#9CE600] bg-transparent border-none focus:ring-0 focus:outline-none p-0"
                  value={match.penalties_score1 ?? ""}
                  onChange={(e) =>
                    onScoreChange(
                      match.id,
                      "team1",
                      e.target.value ? parseInt(e.target.value) : null,
                      true
                    )
                  }
                  placeholder="-"
                />
              )}
              <input
                type="number"
                min="0"
                aria-label="Placar Time 1"
                className="w-6 h-6 text-center font-display text-xs tabular-nums text-white bg-[#0C1B54] border border-white/15 rounded focus:border-[#9CE600] focus:outline-none transition-colors placeholder-slate-500 disabled:opacity-40"
                value={match.score1 ?? ""}
                onChange={(e) =>
                  onScoreChange(
                    match.id,
                    "team1",
                    e.target.value ? parseInt(e.target.value) : null
                  )
                }
                placeholder="-"
                disabled={!match.team1 || !match.team2}
              />
            </div>
          </div>

          {/* Linha Time 2 */}
          <div className="flex justify-between items-center w-full py-1">
            <div className="flex items-center gap-1.5 min-w-0">
              {match.team2?.flag_url ? (
                <img
                  src={match.team2.flag_url}
                  alt={match.team2.name}
                  className="w-5 h-3.5 rounded-[3px] object-cover shrink-0 border border-white/20"
                />
              ) : (
                <span className="w-5 h-3.5 rounded-[3px] bg-white/10 border border-white/15 shrink-0" />
              )}
              <span className="text-[11px] font-semibold text-slate-100 truncate w-14 leading-tight">
                {match.team2 ? match.team2.name : "A definir"}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {showPenalties && (
                <input
                  type="number"
                  min="0"
                  aria-label="Pênaltis Time 2"
                  className="w-4 text-center text-[10px] font-bold tabular-nums text-[#9CE600] bg-transparent border-none focus:ring-0 focus:outline-none p-0"
                  value={match.penalties_score2 ?? ""}
                  onChange={(e) =>
                    onScoreChange(
                      match.id,
                      "team2",
                      e.target.value ? parseInt(e.target.value) : null,
                      true
                    )
                  }
                  placeholder="-"
                />
              )}
              <input
                type="number"
                min="0"
                aria-label="Placar Time 2"
                className="w-6 h-6 text-center font-display text-xs tabular-nums text-white bg-[#0C1B54] border border-white/15 rounded focus:border-[#9CE600] focus:outline-none transition-colors placeholder-slate-500 disabled:opacity-40"
                value={match.score2 ?? ""}
                onChange={(e) =>
                  onScoreChange(
                    match.id,
                    "team2",
                    e.target.value ? parseInt(e.target.value) : null
                  )
                }
                placeholder="-"
                disabled={!match.team1 || !match.team2}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full flex justify-between items-center gap-2">
          {/* Time 1 (Mandante) */}
          <div className="flex-1 flex justify-end items-center gap-2 min-w-0">
            <span className="text-xs sm:text-sm font-semibold text-white truncate text-right leading-tight">
              {match.team1 ? match.team1.name : "A definir"}
            </span>
            {match.team1?.flag_url && (
              <img
                src={match.team1.flag_url}
                alt={match.team1.name}
                className="w-6 h-4 rounded-[3px] object-cover shrink-0 border border-white/20"
              />
            )}
          </div>

          {/* Placar Central */}
          <div className="flex flex-col justify-center items-center shrink-0">
            <div className="flex items-center justify-center gap-1.5">
              <input
                type="number"
                min="0"
                aria-label={`Placar ${match.team1?.name || "Time 1"}`}
                className="w-9 h-8 text-center font-display text-sm tabular-nums text-white bg-[#0C1B54] border border-white/15 rounded-md focus:border-[#9CE600] focus:ring-1 focus:ring-[#9CE600]/40 focus:outline-none transition-colors placeholder-slate-500 disabled:opacity-40"
                value={match.score1 ?? ""}
                onChange={(e) =>
                  onScoreChange(
                    match.id,
                    "team1",
                    e.target.value ? parseInt(e.target.value) : null
                  )
                }
                placeholder="-"
                disabled={!match.team1 || !match.team2}
              />
              <span className="text-slate-500 font-bold text-xs">×</span>
              <input
                type="number"
                min="0"
                aria-label={`Placar ${match.team2?.name || "Time 2"}`}
                className="w-9 h-8 text-center font-display text-sm tabular-nums text-white bg-[#0C1B54] border border-white/15 rounded-md focus:border-[#9CE600] focus:ring-1 focus:ring-[#9CE600]/40 focus:outline-none transition-colors placeholder-slate-500 disabled:opacity-40"
                value={match.score2 ?? ""}
                onChange={(e) =>
                  onScoreChange(
                    match.id,
                    "team2",
                    e.target.value ? parseInt(e.target.value) : null
                  )
                }
                placeholder="-"
                disabled={!match.team1 || !match.team2}
              />
            </div>

            {showPenalties && (
              <div className="flex items-center justify-center gap-1 mt-1">
                <span className="text-slate-400 text-[10px]">(</span>
                <input
                  type="number"
                  min="0"
                  className="w-4 h-4 text-center text-[10px] font-bold tabular-nums text-[#9CE600] bg-transparent border-none focus:ring-0 focus:outline-none p-0"
                  value={match.penalties_score1 ?? ""}
                  onChange={(e) =>
                    onScoreChange(
                      match.id,
                      "team1",
                      e.target.value ? parseInt(e.target.value) : null,
                      true
                    )
                  }
                  placeholder="-"
                />
                <span className="text-[#9CE600] font-bold text-[9px] uppercase">
                  PEN
                </span>
                <input
                  type="number"
                  min="0"
                  className="w-4 h-4 text-center text-[10px] font-bold tabular-nums text-[#9CE600] bg-transparent border-none focus:ring-0 focus:outline-none p-0"
                  value={match.penalties_score2 ?? ""}
                  onChange={(e) =>
                    onScoreChange(
                      match.id,
                      "team2",
                      e.target.value ? parseInt(e.target.value) : null,
                      true
                    )
                  }
                  placeholder="-"
                />
                <span className="text-slate-400 text-[10px]">)</span>
              </div>
            )}
          </div>

          {/* Time 2 (Visitante) */}
          <div className="flex-1 flex justify-start items-center gap-2 min-w-0">
            {match.team2?.flag_url && (
              <img
                src={match.team2.flag_url}
                alt={match.team2.name}
                className="w-6 h-4 rounded-[3px] object-cover shrink-0 border border-white/20"
              />
            )}
            <span className="text-xs sm:text-sm font-semibold text-white truncate text-left leading-tight">
              {match.team2 ? match.team2.name : "A definir"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
