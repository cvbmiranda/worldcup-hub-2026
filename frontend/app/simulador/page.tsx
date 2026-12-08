"use client";

import { useEffect, useState, useRef } from "react";
import { AlertTriangle, Trophy, Wand2, Loader2, GitBranch } from "lucide-react";
import {
  api,
  generateKnockout,
  updateMatchResult,
  bulkUpdateMatches,
  simulateKnockout,
} from "../../services/api";
import KnockoutTree from "../../components/KnockoutTree";
import { Match } from "../../components/MatchCard";

export default function SimuladorPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const saveTimeouts = useRef<{ [key: number]: NodeJS.Timeout }>({});
  const copiedTimeout = useRef<NodeJS.Timeout | null>(null);

  const loadMatches = () => {
    setLoading(true);
    api
      .get("matches/")
      .then((res) => {
        setMatches(res.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Erro ao buscar partidas:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadMatches();
  }, []);

  const [missingGames, setMissingGames] = useState<number | null>(null);

  const handleGenerate = async () => {
    const unplayedCount = groupMatches.filter(
      (m) => m.score1 === null || m.score2 === null
    ).length;
    if (unplayedCount > 0) {
      setMissingGames(unplayedCount);
      return;
    }

    setGenerating(true);
    try {
      await generateKnockout();
      loadMatches();
    } catch {
      alert(
        "Erro ao gerar o chaveamento. Verifique se os dados estão completos."
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleScoreChange = (
    matchId: number,
    team: "team1" | "team2",
    score: number | null,
    isPenalty?: boolean
  ) => {
    setMatches((prevMatches) => {
      const updatedMatches = prevMatches.map((m) => {
        if (m.id === matchId) {
          if (isPenalty) {
            return {
              ...m,
              [team === "team1" ? "penalties_score1" : "penalties_score2"]:
                score,
            };
          }
          return { ...m, [team === "team1" ? "score1" : "score2"]: score };
        }
        return m;
      });

      const updatedMatch = updatedMatches.find((m) => m.id === matchId);

      if (updatedMatch) {
        if (saveTimeouts.current[matchId]) {
          clearTimeout(saveTimeouts.current[matchId]);
        }
        saveTimeouts.current[matchId] = setTimeout(() => {
          updateMatchResult(
            matchId,
            updatedMatch.score1,
            updatedMatch.score2,
            updatedMatch.penalties_score1,
            updatedMatch.penalties_score2
          )
            .then(() => {
              if (
                updatedMatch.stage !== "GROUP" &&
                updatedMatch.score1 !== null &&
                updatedMatch.score2 !== null
              ) {
                loadMatches();
              }
            })
            .catch((err) =>
              console.error(`Erro ao salvar partida ${matchId}:`, err)
            );
        }, 800);
      }

      return updatedMatches;
    });
  };

  const handleAutoComplete = async () => {
    const unplayed = groupMatches.filter(
      (m) => m.score1 === null || m.score2 === null
    );
    if (unplayed.length === 0) return;

    const updatesPayload: { id: number; score1: number; score2: number }[] = [];
    const updatedMatches = matches.map((m) => {
      if (m.stage === "GROUP" && (m.score1 === null || m.score2 === null)) {
        const s1 = Math.floor(Math.random() * 4);
        const s2 = Math.floor(Math.random() * 4);
        updatesPayload.push({ id: m.id, score1: s1, score2: s2 });
        return {
          ...m,
          score1: s1,
          score2: s2,
        };
      }
      return m;
    });

    setMatches(updatedMatches);

    try {
      await bulkUpdateMatches(updatesPayload);
    } catch (error) {
      console.error("Erro ao auto-completar fase de grupos:", error);
    }
  };

  const handleSimulateKnockout = async () => {
    setGenerating(true);
    try {
      await simulateKnockout();
      loadMatches();
    } catch {
      alert("Erro ao simular chaveamento.");
    } finally {
      setGenerating(false);
    }
  };

  const handleClearKnockout = async () => {
    setGenerating(true);
    try {
      await generateKnockout();
      loadMatches();
    } catch {
      alert("Erro ao reiniciar chaveamento.");
    } finally {
      setGenerating(false);
    }
  };

  const buildShareText = (url: string) => {
    const finalMatch = knockoutMatches.find((m) => m.stage === "FINAL");
    const semiMatches = knockoutMatches
      .filter((m) => m.stage === "SEMI")
      .sort((a, b) => a.id - b.id);

    const semifinalists = Array.from(
      new Set(
        semiMatches
          .flatMap((m) => [m.team1?.name, m.team2?.name])
          .filter((name): name is string => Boolean(name))
      )
    );

    let champion: string | null = null;
    let runnerUp: string | null = null;

    if (
      finalMatch &&
      finalMatch.score1 !== null &&
      finalMatch.score2 !== null &&
      finalMatch.team1 &&
      finalMatch.team2
    ) {
      if (finalMatch.score1 > finalMatch.score2) {
        champion = finalMatch.team1.name;
        runnerUp = finalMatch.team2.name;
      } else if (finalMatch.score2 > finalMatch.score1) {
        champion = finalMatch.team2.name;
        runnerUp = finalMatch.team1.name;
      } else if (
        finalMatch.penalties_score1 != null &&
        finalMatch.penalties_score2 != null
      ) {
        if (finalMatch.penalties_score1 > finalMatch.penalties_score2) {
          champion = finalMatch.team1.name;
          runnerUp = finalMatch.team2.name;
        } else if (finalMatch.penalties_score2 > finalMatch.penalties_score1) {
          champion = finalMatch.team2.name;
          runnerUp = finalMatch.team1.name;
        }
      }
    }

    if (champion && runnerUp) {
      const lines = [
        "Minha Simulação - Copa do Mundo 2026 (WorldCup Hub)",
        `Campeão: ${champion}`,
        `Vice-campeão: ${runnerUp}`,
      ];
      if (semifinalists.length > 0) {
        lines.push(`Semifinalistas: ${semifinalists.join(", ")}`);
      }
      return {
        summary: lines.join("\n"),
        fullText: `${lines.join("\n")}\nSimule também em: ${url}`,
      };
    }

    if (semifinalists.length > 0) {
      const summary = [
        "Minha Simulação - Copa do Mundo 2026 (WorldCup Hub)",
        `Semifinalistas: ${semifinalists.join(", ")}`,
      ].join("\n");
      return {
        summary,
        fullText: `${summary}\nComplete sua simulação em: ${url}`,
      };
    }

    const summary =
      "Estou simulando o chaveamento oficial da Copa do Mundo 2026 no WorldCup Hub. Monte o seu palpite:";
    return {
      summary,
      fullText: `${summary} ${url}`,
    };
  };

  const triggerCopiedFeedback = () => {
    setCopied(true);
    if (copiedTimeout.current) {
      clearTimeout(copiedTimeout.current);
    }
    copiedTimeout.current = setTimeout(() => {
      setCopied(false);
    }, 2500);
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.origin;
    const { summary, fullText } = buildShareText(url);

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Minha Simulação - WorldCup Hub 2026",
          text: summary,
          url,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullText);
        triggerCopiedFeedback();
      }
    } catch {
      // Falha silenciosa de permissão na área de transferência
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3 text-slate-300">
        <Loader2 className="w-6 h-6 animate-spin text-[#9CE600]" />
        <span className="text-sm font-medium">Carregando chaveamento...</span>
      </div>
    );
  }

  const groupMatches = matches.filter((m) => m.stage === "GROUP");
  const knockoutMatches = matches.filter((m) => m.stage !== "GROUP");

  return (
    <div className="pb-12 space-y-8">
      {/* Modal de Alerta */}
      {missingGames !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#06113C]/85 backdrop-blur-xs p-4">
          <div className="bg-[#0C1B54] border border-white/15 rounded-xl max-w-md w-full overflow-hidden">
            <div className="h-1.5 w-full bg-[#E30613]" />
            <div className="p-6 sm:p-8 text-center">
              <div className="w-11 h-11 rounded-lg bg-[#E30613]/15 border border-[#E30613]/40 text-[#ff6b74] flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-5 h-5" strokeWidth={2} />
              </div>
              <h2 className="font-display text-lg uppercase text-white mb-2">
                Fase de grupos incompleta
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                Faltam{" "}
                <strong className="text-[#9CE600] font-bold tabular-nums">
                  {missingGames}
                </strong>{" "}
                jogos para encerrar a fase de grupos. Preencha todos os placares
                antes de avançar para o mata-mata.
              </p>
              <button
                onClick={() => setMissingGames(null)}
                className="px-5 py-2.5 bg-white hover:bg-slate-200 text-[#06113C] font-bold text-xs uppercase tracking-wider rounded-lg transition-colors w-full cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/15">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00AEEF] block mb-1">
            Eliminatórias Oficiais
          </span>
          <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-white">
            Simulador Mata-Mata
          </h1>
          <p className="text-sm text-slate-300 mt-1.5">
            Chaveamento eliminatório oficial da Copa do Mundo 2026 dos 16-avos
            até a final.
          </p>
        </div>

        {knockoutMatches.length > 0 && (
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0C1B54] border border-white/15 text-xs font-bold text-white uppercase tracking-wider self-start sm:self-auto">
            <GitBranch className="w-3.5 h-3.5 text-[#9CE600]" />
            Chaveamento Oficial 26
          </span>
        )}
      </div>

      {/* Main Content */}
      <div className="bg-[#0C1B54] rounded-xl border border-white/15 overflow-hidden">
        <div className="grid grid-cols-5 h-1 w-full">
          <div className="bg-[#1D4ED8]" />
          <div className="bg-[#00AEEF]" />
          <div className="bg-[#00B140]" />
          <div className="bg-[#9CE600]" />
          <div className="bg-[#E30613]" />
        </div>

        <div className="p-5 sm:p-8 min-h-[50vh] flex flex-col items-center justify-center">
          {knockoutMatches.length > 0 ? (
            <KnockoutTree
              matches={knockoutMatches}
              onScoreChange={handleScoreChange}
              onSimulateAll={handleSimulateKnockout}
              onClearAll={handleClearKnockout}
              onShare={handleShare}
              copied={copied}
            />
          ) : (
            <div className="flex flex-col items-center text-center max-w-lg py-6">
              <div className="w-14 h-14 rounded-xl bg-[#06113C] border border-white/15 text-[#9CE600] flex items-center justify-center mb-5">
                <Trophy className="w-7 h-7" strokeWidth={2} />
              </div>
              <h2 className="font-display text-xl sm:text-2xl uppercase text-white mb-2">
                Gerar Chaveamento das Eliminatórias
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-8">
                Quando a fase de grupos for concluída, gere a árvore oficial dos
                16-avos de final com base na classificação dos 12 grupos e dos 8
                melhores terceiros colocados.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
                <button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#9CE600] hover:bg-[#b0f522] text-[#06113C] font-bold text-xs uppercase tracking-wider rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {generating && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {generating ? "Calculando..." : "Gerar Chaveamento"}
                  </span>
                </button>

                <button
                  onClick={handleAutoComplete}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#06113C] hover:bg-white/10 text-white font-semibold text-xs uppercase tracking-wider rounded-lg border border-white/15 transition-colors cursor-pointer"
                >
                  <Wand2 className="w-4 h-4 text-[#00AEEF]" strokeWidth={2} />
                  <span>Auto-Completar Grupos</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
