"use client";

import { useEffect, useState, useRef } from "react";
import { AlertTriangle, Trophy, Wand2, Loader2, GitBranch } from "lucide-react";
import {
  api,
  generateKnockout,
  updateMatchResult,
  simulateKnockout,
} from "../../services/api";
import KnockoutTree from "../../components/KnockoutTree";
import { Match } from "../../components/MatchCard";

export default function SimuladorPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const saveTimeouts = useRef<{ [key: number]: NodeJS.Timeout }>({});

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
    } catch (error) {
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

  const handleAutoComplete = () => {
    const unplayed = groupMatches.filter(
      (m) => m.score1 === null || m.score2 === null
    );
    if (unplayed.length === 0) return;

    const updatedMatches = matches.map((m) => {
      if (m.stage === "GROUP" && (m.score1 === null || m.score2 === null)) {
        return {
          ...m,
          score1: Math.floor(Math.random() * 4),
          score2: Math.floor(Math.random() * 4),
        };
      }
      return m;
    });

    setMatches(updatedMatches);

    unplayed.forEach((m) => {
      const s1 = Math.floor(Math.random() * 4);
      const s2 = Math.floor(Math.random() * 4);
      updateMatchResult(m.id, s1, s2).catch(console.error);
    });
  };

  const handleSimulateKnockout = async () => {
    setGenerating(true);
    try {
      await simulateKnockout();
      loadMatches();
    } catch (error) {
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
    } catch (error) {
      alert("Erro ao reiniciar chaveamento.");
    } finally {
      setGenerating(false);
    }
  };

  const handleShare = () => {
    alert("Funcionalidade de compartilhamento em breve!");
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3 text-zinc-400">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-[#121622] border border-white/10 p-6 sm:p-8 rounded-xl max-w-md w-full text-center">
            <div className="w-11 h-11 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-5 h-5" strokeWidth={2} />
            </div>
            <h2 className="text-lg font-bold text-white mb-2">
              Fase de grupos incompleta
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Faltam{" "}
              <strong className="text-white font-semibold tabular-nums">
                {missingGames}
              </strong>{" "}
              jogos para encerrar a fase de grupos. Preencha todos os placares
              antes de avançar para o mata-mata.
            </p>
            <button
              onClick={() => setMissingGames(null)}
              className="px-5 py-2.5 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm rounded-lg transition-colors w-full cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Simulador Mata-Mata
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Chaveamento eliminatório oficial da Copa do Mundo 2026 dos 16-avos até a final.
          </p>
        </div>

        {knockoutMatches.length > 0 && (
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#121622] border border-white/10 text-xs font-semibold text-zinc-300 uppercase tracking-wider self-start sm:self-auto">
            <GitBranch className="w-3.5 h-3.5 text-emerald-500" />
            Chaveamento Oficial 2026
          </span>
        )}
      </div>

      {/* Main Content */}
      <div className="bg-[#121622] rounded-xl border border-white/10 p-5 sm:p-8 min-h-[50vh] flex flex-col items-center justify-center">
        {knockoutMatches.length > 0 ? (
          <KnockoutTree
            matches={knockoutMatches}
            onScoreChange={handleScoreChange}
            onSimulateAll={handleSimulateKnockout}
            onClearAll={handleClearKnockout}
            onShare={handleShare}
          />
        ) : (
          <div className="flex flex-col items-center text-center max-w-lg py-6">
            <div className="w-12 h-12 rounded-xl bg-[#09090B] border border-white/10 text-emerald-500 flex items-center justify-center mb-5">
              <Trophy className="w-6 h-6" strokeWidth={1.75} />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">
              Gerar Chaveamento das Eliminatórias
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed mb-8">
              Quando a fase de grupos for concluída, gere a árvore oficial dos
              16-avos de final com base na classificação dos 12 grupos e dos 8
              melhores terceiros colocados.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
              >
                {generating && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {generating ? "Calculando..." : "Gerar Chaveamento"}
                </span>
              </button>

              <button
                onClick={handleAutoComplete}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#09090B] hover:bg-white/[0.04] text-zinc-200 font-medium text-sm rounded-lg border border-white/10 transition-colors cursor-pointer"
              >
                <Wand2 className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
                <span>Auto-Completar Grupos</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
