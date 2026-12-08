import React from "react";
import { Dices, RotateCcw, Share2, Trophy } from "lucide-react";
import MatchCard, { Match } from "./MatchCard";

interface KnockoutTreeProps {
  matches: Match[];
  onScoreChange: (
    matchId: number,
    team: "team1" | "team2",
    score: number | null,
    isPenalty?: boolean
  ) => void;
  onSimulateAll?: () => void;
  onClearAll?: () => void;
  onShare?: () => void;
}

export default function KnockoutTree({
  matches,
  onScoreChange,
  onSimulateAll,
  onClearAll,
  onShare,
}: KnockoutTreeProps) {
  const r32 = matches
    .filter((m) => m.stage === "ROUND_32")
    .sort((a, b) => a.id - b.id);
  const r16 = matches
    .filter((m) => m.stage === "ROUND_16")
    .sort((a, b) => a.id - b.id);
  const qf = matches
    .filter((m) => m.stage === "QUARTER")
    .sort((a, b) => a.id - b.id);
  const sf = matches
    .filter((m) => m.stage === "SEMI")
    .sort((a, b) => a.id - b.id);
  const final = matches
    .filter((m) => m.stage === "FINAL")
    .sort((a, b) => a.id - b.id);

  if (r32.length === 0) {
    return (
      <div className="flex justify-center items-center h-64 text-zinc-400 text-sm font-medium">
        Nenhum jogo do mata-mata gerado ainda.
      </div>
    );
  }

  let finalWinner: (typeof final)[0]["team1"] | null = null;
  const finalMatch = final.length > 0 ? final[0] : null;

  if (
    finalMatch &&
    finalMatch.score1 !== null &&
    finalMatch.score2 !== null &&
    finalMatch.team1 &&
    finalMatch.team2
  ) {
    if (finalMatch.score1 > finalMatch.score2) {
      finalWinner = finalMatch.team1;
    } else if (finalMatch.score2 > finalMatch.score1) {
      finalWinner = finalMatch.team2;
    } else if (
      finalMatch.penalties_score1 != null &&
      finalMatch.penalties_score2 != null
    ) {
      if (finalMatch.penalties_score1 > finalMatch.penalties_score2) {
        finalWinner = finalMatch.team1;
      } else if (finalMatch.penalties_score2 > finalMatch.penalties_score1) {
        finalWinner = finalMatch.team2;
      }
    }
  }

  const leftR32 = r32.slice(0, 8);
  const rightR32 = r32.slice(8, 16);

  const leftR16 = r16.slice(0, 4);
  const rightR16 = r16.slice(4, 8);

  const leftQF = qf.slice(0, 2);
  const rightQF = qf.slice(2, 4);

  const leftSF = sf.slice(0, 1);
  const rightSF = sf.slice(1, 2);

  const renderConnectorsLeft = (count: number) => (
    <div className="flex flex-col justify-around w-2 py-2">
      {Array.from({ length: Math.max(1, Math.ceil(count)) }).map((_, i) => (
        <div key={i} className="flex-1 flex items-center w-full">
          <svg
            className="w-full h-1/2 text-white/15 overflow-visible"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
          >
            <path
              d="M 0,0 L 50,0 L 50,100 L 0,100 M 50,50 L 100,50"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      ))}
    </div>
  );

  const renderConnectorsRight = (count: number) => (
    <div className="flex flex-col justify-around w-2 py-2">
      {Array.from({ length: Math.max(1, Math.ceil(count)) }).map((_, i) => (
        <div key={i} className="flex-1 flex items-center w-full">
          <svg
            className="w-full h-1/2 text-white/15 overflow-visible"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
          >
            <path
              d="M 100,0 L 50,0 L 50,100 L 100,100 M 50,50 L 0,50"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      ))}
    </div>
  );

  const renderColumn = (
    columnMatches: Match[],
    width: string,
    gap: string,
    title?: string
  ) => (
    <div className={`flex flex-col justify-around ${width} ${gap} py-4 relative z-10`}>
      {title && (
        <h3 className="text-center text-zinc-400 font-semibold text-[10px] tracking-widest mb-2 uppercase">
          {title}
        </h3>
      )}
      {columnMatches.map((match) => (
        <div key={match.id} className="relative w-full">
          <MatchCard match={match} onScoreChange={onScoreChange} />
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full flex flex-col items-center space-y-6">
      <div className="w-full overflow-x-auto custom-scrollbar pb-2">
        <div className="mx-auto flex flex-row w-max justify-center items-stretch gap-0 px-3 py-2 bg-[#09090B] rounded-xl border border-white/10">
          {/* Esquerda */}
          {renderColumn(leftR32, "w-32", "gap-1.5", "16-avos")}
          {renderConnectorsLeft(4)}
          {renderColumn(leftR16, "w-32", "gap-2", "Oitavas")}
          {renderConnectorsLeft(2)}
          {renderColumn(leftQF, "w-32", "gap-6", "Quartas")}
          {renderConnectorsLeft(1)}
          {renderColumn(leftSF, "w-32", "gap-0", "Semifinal")}
          {renderConnectorsLeft(0.5)}

          {/* FINAL CENTRAL */}
          <div className="flex flex-col justify-center items-center w-40 relative px-2 shrink-0">
            {finalWinner ? (
              <div className="flex flex-col items-center justify-center w-full mb-4 bg-[#121622] border border-amber-500/30 rounded-xl p-3">
                <div className="relative mb-2">
                  <img
                    src={finalWinner.flag_url}
                    alt={finalWinner.name}
                    className="w-16 h-16 rounded-full border-2 border-amber-400/70 object-cover"
                  />
                  <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center">
                    <Trophy className="w-3.5 h-3.5" strokeWidth={2.25} />
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-widest">
                  Campeão
                </span>
                <h3 className="text-sm font-bold text-white text-center truncate w-full mt-0.5">
                  {finalWinner.name}
                </h3>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 mb-3 text-emerald-400">
                <Trophy className="w-4 h-4" strokeWidth={2} />
                <h2 className="text-xs font-bold tracking-widest uppercase">
                  Final
                </h2>
              </div>
            )}

            {finalMatch && (
              <div className="w-full">
                <MatchCard match={finalMatch} onScoreChange={onScoreChange} />
              </div>
            )}
          </div>

          {/* Direita */}
          {renderConnectorsRight(0.5)}
          {renderColumn(rightSF, "w-32", "gap-0", "Semifinal")}
          {renderConnectorsRight(1)}
          {renderColumn(rightQF, "w-32", "gap-6", "Quartas")}
          {renderConnectorsRight(2)}
          {renderColumn(rightR16, "w-32", "gap-2", "Oitavas")}
          {renderConnectorsRight(4)}
          {renderColumn(rightR32, "w-32", "gap-1.5", "16-avos")}
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap gap-3 justify-center">
        {onSimulateAll && (
          <button
            onClick={onSimulateAll}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            <Dices className="w-4 h-4" strokeWidth={2} />
            <span>Simular Mata-Mata</span>
          </button>
        )}
        {onClearAll && (
          <button
            onClick={onClearAll}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#09090B] hover:bg-rose-500/10 text-zinc-300 hover:text-rose-400 border border-white/10 hover:border-rose-500/30 font-medium text-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
            <span>Reiniciar</span>
          </button>
        )}
        {onShare && (
          <button
            onClick={onShare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#09090B] hover:bg-white/[0.04] text-zinc-200 border border-white/10 font-medium text-sm transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
            <span>Compartilhar</span>
          </button>
        )}
      </div>
    </div>
  );
}
