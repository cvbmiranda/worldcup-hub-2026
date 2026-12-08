"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Trophy,
  Medal,
  Globe,
  Lock,
  ExternalLink,
  Copy,
  Check,
  Trash2,
  Loader2,
  GitBranch,
  Calendar,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  listSimulations,
  deleteSimulation,
  SavedSimulation,
} from "../../services/api";

export default function MinhasSimulacoesPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [simulations, setSimulations] = useState<SavedSimulation[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(
    null
  );
  const [deletingCode, setDeletingCode] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/entrar?next=/minhas-simulacoes");
      return;
    }

    if (!authLoading && isAuthenticated) {
      let active = true;
      listSimulations()
        .then((data) => {
          if (active) setSimulations(data);
        })
        .catch((err) => {
          console.error("Erro ao carregar simulações:", err);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }
  }, [authLoading, isAuthenticated, router]);

  const handleCopyLink = async (shareCode: string) => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/simulacao/${shareCode}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopiedCode(shareCode);
        setTimeout(() => {
          setCopiedCode((prev) => (prev === shareCode ? null : prev));
        }, 2500);
      }
    } catch {
      // Falha silenciosa de permissão
    }
  };

  const handleConfirmDelete = async (shareCode: string) => {
    setDeletingCode(shareCode);
    try {
      await deleteSimulation(shareCode);
      setSimulations((prev) => prev.filter((s) => s.share_code !== shareCode));
      setConfirmDeleteCode(null);
    } catch (err) {
      console.error("Erro ao excluir simulação:", err);
    } finally {
      setDeletingCode(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3 text-slate-300">
        <Loader2 className="w-6 h-6 animate-spin text-[#9CE600]" />
        <span className="text-sm font-medium">
          Carregando suas simulações...
        </span>
      </div>
    );
  }

  return (
    <div className="pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/15">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00AEEF] block mb-1">
            Área do Usuário
          </span>
          <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-white">
            Minhas Simulações
          </h1>
          <p className="text-sm text-slate-300 mt-1.5">
            Gerencie seus chaveamentos salvos e compartilhe links permanentes da
            Copa 2026.
          </p>
        </div>

        <Link
          href="/simulador"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#9CE600] hover:bg-[#b0f522] text-[#06113C] font-bold text-xs uppercase tracking-wider transition-colors self-start sm:self-auto"
        >
          <GitBranch className="w-4 h-4" strokeWidth={2.25} />
          <span>Ir para o Simulador</span>
        </Link>
      </div>

      {/* Empty State */}
      {simulations.length === 0 ? (
        <div className="bg-[#0C1B54] border border-white/15 rounded-xl p-10 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-xl bg-[#06113C] border border-white/15 text-[#9CE600] flex items-center justify-center mx-auto mb-4">
            <Bookmark className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg uppercase text-white mb-2">
            Nenhuma simulação salva
          </h2>
          <p className="text-sm text-slate-300 mb-6">
            Monte seu chaveamento no Simulador Mata-Mata e clique em{" "}
            <strong className="text-white">Salvar Simulação</strong> para gerar
            seu link permanente.
          </p>
          <Link
            href="/simulador"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#9CE600] hover:bg-[#b0f522] text-[#06113C] font-bold text-xs uppercase tracking-wider transition-colors"
          >
            <GitBranch className="w-4 h-4" strokeWidth={2.25} />
            <span>Começar Simulação</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {simulations.map((sim) => {
            const isCopied = copiedCode === sim.share_code;
            const isConfirming = confirmDeleteCode === sim.share_code;
            const isDeleting = deletingCode === sim.share_code;

            return (
              <article
                key={sim.share_code}
                className="bg-[#0C1B54] border border-white/15 hover:border-white/30 rounded-xl overflow-hidden flex flex-col justify-between transition-colors"
              >
                <div
                  className="h-1.5 w-full"
                  style={{
                    backgroundColor: sim.is_public ? "#00B140" : "#1D4ED8",
                  }}
                />

                <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
                  <div>
                    {/* Topo: visibilidade + data */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                          sim.is_public
                            ? "bg-[#00B140]/20 text-[#9CE600] border-[#00B140]/40"
                            : "bg-[#06113C] text-slate-300 border-white/15"
                        }`}
                      >
                        {sim.is_public ? (
                          <>
                            <Globe className="w-3 h-3" />
                            <span>Pública</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3" />
                            <span>Privada</span>
                          </>
                        )}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 tabular-nums">
                        <Calendar className="w-3 h-3" />
                        {new Date(sim.created_at).toLocaleDateString("pt-BR")}
                      </span>
                    </div>

                    {/* Título */}
                    <h2 className="font-display text-lg uppercase text-white tracking-tight truncate mb-4">
                      {sim.title}
                    </h2>

                    {/* Campeão e Vice */}
                    <div className="bg-[#06113C] border border-white/10 rounded-lg p-3.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-slate-400">
                          <Trophy className="w-3.5 h-3.5 text-[#9CE600]" />
                          <span>Campeão</span>
                        </span>
                        <span className="font-bold text-white truncate">
                          {sim.champion_name || "Em andamento"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-slate-400">
                          <Medal className="w-3.5 h-3.5 text-[#00AEEF]" />
                          <span>Vice-campeão</span>
                        </span>
                        <span className="font-semibold text-slate-200 truncate">
                          {sim.runner_up_name || "Em andamento"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ações */}
                  <div className="space-y-2 pt-3 border-t border-white/10">
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={`/simulacao/${sim.share_code}`}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#9CE600] hover:bg-[#b0f522] text-[#06113C] font-bold text-xs uppercase tracking-wider transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Abrir link</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleCopyLink(sim.share_code)}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                          isCopied
                            ? "bg-[#00B140]/20 text-[#9CE600] border-[#00B140]/50"
                            : "bg-[#06113C] hover:bg-white/10 text-white border-white/15"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#00AEEF]" />
                            <span>Copiar link</span>
                          </>
                        )}
                      </button>
                    </div>

                    {isConfirming ? (
                      <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#E30613]/15 border border-[#E30613]/40">
                        <span className="text-[11px] font-semibold text-[#ff858c] pl-1">
                          Excluir esta simulação?
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleConfirmDelete(sim.share_code)}
                            className="px-2.5 py-1 rounded bg-[#E30613] hover:bg-red-600 text-white text-[11px] font-bold uppercase cursor-pointer disabled:opacity-50"
                          >
                            {isDeleting ? "..." : "Confirmar"}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteCode(null)}
                            className="px-2.5 py-1 rounded bg-[#06113C] text-slate-200 border border-white/15 text-[11px] font-semibold uppercase cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCode(sim.share_code)}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#06113C] hover:bg-[#E30613]/15 text-slate-300 hover:text-[#ff6b74] border border-white/10 hover:border-[#E30613]/40 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Excluir</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
