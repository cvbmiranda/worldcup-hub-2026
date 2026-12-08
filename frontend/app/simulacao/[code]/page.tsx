"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import axios from "axios";
import {
  Trophy,
  Medal,
  User,
  Calendar,
  ArrowRight,
  AlertTriangle,
  Loader2,
  Copy,
  Check,
  LayoutGrid,
} from "lucide-react";
import { getSimulationByCode, SavedSimulation } from "../../../services/api";

const STAGE_ORDER: Array<{ key: string; label: string; accent: string }> = [
  { key: "FINAL", label: "Final", accent: "#9CE600" },
  { key: "SEMI", label: "Semifinais", accent: "#00AEEF" },
  { key: "QUARTER", label: "Quartas de Final", accent: "#00B140" },
  { key: "ROUND_16", label: "Oitavas de Final", accent: "#1D4ED8" },
  { key: "ROUND_32", label: "16-avos de Final", accent: "#E30613" },
];

export default function PublicSimulationPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);

  const [simulation, setSimulation] = useState<SavedSimulation | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    getSimulationByCode(code)
      .then((data) => {
        if (active) {
          setSimulation(data);
          setNotFound(false);
        }
      })
      .catch((err) => {
        if (active) {
          if (axios.isAxiosError(err) && err.response?.status === 404) {
            setNotFound(true);
          } else {
            setNotFound(true);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [code]);

  const handleCopyUrl = async () => {
    if (typeof window === "undefined") return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // Falha silenciosa
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3 text-slate-300">
        <Loader2 className="w-6 h-6 animate-spin text-[#9CE600]" />
        <span className="text-sm font-medium">Carregando simulação...</span>
      </div>
    );
  }

  if (notFound || !simulation) {
    return (
      <div className="py-12 max-w-lg mx-auto">
        <div className="bg-[#0C1B54] border border-white/15 rounded-2xl overflow-hidden text-center">
          <div className="h-1.5 w-full bg-[#E30613]" />
          <div className="p-8 space-y-5">
            <div className="w-12 h-12 rounded-xl bg-[#E30613]/15 border border-[#E30613]/40 text-[#ff6b74] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl uppercase text-white mb-2">
                Simulação não encontrada
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                O link pode estar incorreto, a simulação foi excluída ou está
                definida como privada pelo autor.
              </p>
            </div>
            <Link
              href="/grupos"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#9CE600] hover:bg-[#b0f522] text-[#06113C] font-bold text-xs uppercase tracking-wider transition-colors"
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={2.25} />
              <span>Fazer minha própria simulação</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.25} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const savedMatches = Array.isArray(simulation.payload?.matches)
    ? simulation.payload.matches
    : [];

  const knockoutStages = STAGE_ORDER.map((stage) => ({
    ...stage,
    matches: savedMatches.filter((m) => m.stage === stage.key),
  })).filter((s) => s.matches.length > 0);

  const groupMatchesCount = savedMatches.filter(
    (m) => m.stage === "GROUP" && m.score1 !== null && m.score2 !== null
  ).length;

  return (
    <div className="pb-16 space-y-8">
      {/* Header Card */}
      <section className="bg-[#0C1B54] border border-white/15 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-5 h-1.5 w-full">
          <div className="bg-[#1D4ED8]" />
          <div className="bg-[#00AEEF]" />
          <div className="bg-[#00B140]" />
          <div className="bg-[#9CE600]" />
          <div className="bg-[#E30613]" />
        </div>

        <div className="p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#06113C] border border-white/15 font-semibold">
                <User className="w-3.5 h-3.5 text-[#00AEEF]" />
                <span>{simulation.owner_username}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-400 tabular-nums">
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {new Date(simulation.created_at).toLocaleDateString("pt-BR")}
                </span>
              </span>
              {groupMatchesCount > 0 && (
                <span className="text-slate-400 tabular-nums">
                  {groupMatchesCount} jogos de grupo preenchidos
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-white">
              {simulation.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyUrl}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                copied
                  ? "bg-[#00B140]/20 text-[#9CE600] border-[#00B140]/50"
                  : "bg-[#06113C] hover:bg-white/10 text-white border-white/15"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Link copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#00AEEF]" />
                  <span>Copiar link</span>
                </>
              )}
            </button>

            <Link
              href="/grupos"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#9CE600] hover:bg-[#b0f522] text-[#06113C] font-bold text-xs uppercase tracking-wider transition-colors"
            >
              <span>Fazer minha própria simulação</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.25} />
            </Link>
          </div>
        </div>
      </section>

      {/* Pódio: Campeão e Vice-campeão */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-[#0C1B54] border-2 border-[#9CE600] rounded-xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#9CE600] text-[#06113C] flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6" strokeWidth={2.25} />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9CE600] block">
              Campeão Projetado
            </span>
            <p className="font-display text-2xl uppercase text-white truncate mt-0.5">
              {simulation.champion_name || "Ainda não definido"}
            </p>
          </div>
        </div>

        <div className="bg-[#0C1B54] border border-white/15 rounded-xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#06113C] border border-white/15 text-[#00AEEF] flex items-center justify-center shrink-0">
            <Medal className="w-6 h-6" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00AEEF] block">
              Vice-campeão
            </span>
            <p className="font-display text-2xl uppercase text-white truncate mt-0.5">
              {simulation.runner_up_name || "Ainda não definido"}
            </p>
          </div>
        </div>
      </section>

      {/* Confrontos do Mata-Mata (Somente Leitura) */}
      {knockoutStages.length > 0 ? (
        <div className="space-y-6">
          {knockoutStages.map((stage) => (
            <section
              key={stage.key}
              className="bg-[#0C1B54] border border-white/15 rounded-xl overflow-hidden"
            >
              <div
                className="px-5 py-3 flex items-center justify-between border-b border-white/10"
                style={{ borderLeft: `4px solid ${stage.accent}` }}
              >
                <h2 className="font-display text-base uppercase text-white tracking-wide">
                  {stage.label}
                </h2>
                <span className="text-xs text-slate-400 tabular-nums">
                  {stage.matches.length}{" "}
                  {stage.matches.length === 1 ? "jogo" : "jogos"}
                </span>
              </div>

              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                {stage.matches.map((m) => {
                  const hasPenalties =
                    m.score1 !== null &&
                    m.score2 !== null &&
                    m.score1 === m.score2 &&
                    m.penalties_score1 != null &&
                    m.penalties_score2 != null;

                  return (
                    <div
                      key={m.id}
                      className="bg-[#06113C] border border-white/10 rounded-lg px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex-1 flex items-center justify-end gap-2 min-w-0">
                        <span className="text-sm font-semibold text-white truncate text-right">
                          {m.team1?.name || "A definir"}
                        </span>
                        {m.team1?.flag_url && (
                          <img
                            src={m.team1.flag_url}
                            alt={m.team1.name}
                            className="w-6 h-4 rounded-[3px] object-cover shrink-0 border border-white/20"
                          />
                        )}
                      </div>

                      <div className="flex flex-col items-center shrink-0 min-w-[68px]">
                        <div className="flex items-center gap-1.5 font-display text-sm tabular-nums text-white">
                          <span>{m.score1 ?? "-"}</span>
                          <span className="text-slate-500 text-xs">×</span>
                          <span>{m.score2 ?? "-"}</span>
                        </div>
                        {hasPenalties && (
                          <span className="text-[10px] font-bold text-[#9CE600] tabular-nums">
                            ({m.penalties_score1} - {m.penalties_score2} PEN)
                          </span>
                        )}
                      </div>

                      <div className="flex-1 flex items-center justify-start gap-2 min-w-0">
                        {m.team2?.flag_url && (
                          <img
                            src={m.team2.flag_url}
                            alt={m.team2.name}
                            className="w-6 h-4 rounded-[3px] object-cover shrink-0 border border-white/20"
                          />
                        )}
                        <span className="text-sm font-semibold text-white truncate text-left">
                          {m.team2?.name || "A definir"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="bg-[#0C1B54] border border-white/15 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-300">
            Esta simulação ainda não possui confrontos de mata-mata registrados.
          </p>
        </div>
      )}
    </div>
  );
}
