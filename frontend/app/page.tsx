import Link from "next/link";
import {
  ArrowRight,
  Globe,
  Shield,
  BarChart3,
  GitBranch,
  LayoutGrid,
} from "lucide-react";

const features = [
  {
    icon: Globe,
    stat: "48",
    title: "Seleções",
    description:
      "Cobertura completa do formato expandido em 12 grupos e 104 partidas oficiais.",
  },
  {
    icon: Shield,
    stat: "IA",
    title: "Análise Tática",
    description:
      "Dossiês por seleção com convocados, esquema base, boletim médico e leitura editorial.",
  },
  {
    icon: BarChart3,
    stat: "Tempo Real",
    title: "Motor de Tabelas",
    description:
      "Cálculo automático de pontos, saldo de gols, aproveitamento e critérios de desempate.",
  },
  {
    icon: GitBranch,
    stat: "16-avos",
    title: "Chaveamento Completo",
    description:
      "Simulação interativa de todas as fases eliminatórias, incluindo disputas por pênaltis.",
  },
];

export default function Home() {
  return (
    <div className="py-10 md:py-16 space-y-12">
      {/* Hero Section */}
      <section className="bg-[#121622] border border-white/10 rounded-2xl p-8 md:p-14">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Copa do Mundo FIFA 2026
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.08] mb-5">
            Simulador e Centro de Inteligência do Mundial
          </h1>

          <p className="text-base md:text-lg text-zinc-400 leading-relaxed mb-8 max-w-2xl">
            Simule os placares da fase de grupos, acompanhe a classificação
            atualizada em tempo real, avance pelo chaveamento do mata-mata e
            consulte dossiês táticos das 48 seleções.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Link
              href="/grupos"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors"
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={2} />
              <span>Fase de Grupos</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>

            <Link
              href="/simulador"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-sm transition-colors"
            >
              <GitBranch className="w-4 h-4" strokeWidth={2} />
              <span>Simulador Mata-Mata</span>
            </Link>

            <Link
              href="/selecoes"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#09090B] hover:bg-white/[0.04] text-zinc-200 font-semibold text-sm border border-white/10 transition-colors"
            >
              <Shield className="w-4 h-4 text-zinc-400" strokeWidth={2} />
              <span>Hub de Seleções</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Metrics / Capabilities Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map(({ icon: Icon, stat, title, description }) => (
          <div
            key={title}
            className="bg-[#121622] border border-white/10 rounded-xl p-6 flex flex-col justify-between hover:border-white/20 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-9 h-9 rounded-lg bg-[#09090B] border border-white/10 flex items-center justify-center text-emerald-500">
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider tabular-nums">
                  {stat}
                </span>
              </div>
              <h2 className="text-base font-semibold text-white mb-1.5">
                {title}
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                {description}
              </p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
