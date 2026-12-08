import Link from "next/link";
import {
  ArrowRight,
  Globe,
  Shield,
  BarChart3,
  GitBranch,
  LayoutGrid,
} from "lucide-react";
import WorldCupLogo from "../components/WorldCupLogo";

const features = [
  {
    icon: Globe,
    stat: "48",
    title: "Seleções",
    accent: "#00AEEF",
    description:
      "Cobertura completa do formato expandido em 12 grupos e 104 partidas oficiais.",
  },
  {
    icon: Shield,
    stat: "IA",
    title: "Análise Tática",
    accent: "#00B140",
    description:
      "Dossiês por seleção com convocados, esquema base, boletim médico e leitura editorial.",
  },
  {
    icon: BarChart3,
    stat: "TEMPO REAL",
    title: "Motor de Tabelas",
    accent: "#9CE600",
    description:
      "Cálculo automático de pontos, saldo de gols, aproveitamento e critérios de desempate.",
  },
  {
    icon: GitBranch,
    stat: "16-AVOS",
    title: "Chaveamento Completo",
    accent: "#E30613",
    description:
      "Simulação interativa de todas as fases eliminatórias, incluindo disputas por pênaltis.",
  },
];

export default function Home() {
  return (
    <div className="py-6 md:py-12 space-y-10">
      {/* Hero Section — FIFA 2026 Broadcast Identity */}
      <section className="relative bg-[#0C1B54] border border-white/15 rounded-2xl overflow-hidden">
        {/* Top solid geometric accent bar */}
        <div className="grid grid-cols-5 h-1.5 w-full">
          <div className="bg-[#1D4ED8]" />
          <div className="bg-[#00AEEF]" />
          <div className="bg-[#00B140]" />
          <div className="bg-[#9CE600]" />
          <div className="bg-[#E30613]" />
        </div>

        {/* Geometric Broadcast SVG Artwork (Right Side, Flat & Crisp, Zero Blur) */}
        <div
          aria-hidden="true"
          className="hidden lg:flex items-center justify-center absolute inset-y-0 right-0 w-[44%] pointer-events-none select-none overflow-hidden"
        >
          {/* Solid diagonal geometric ribbons behind rings */}
          <svg
            viewBox="0 0 560 480"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="xMidYMid slice"
          >
            <polygon points="110,0 200,0 30,480 -60,480" fill="#1D4ED8" opacity="0.35" />
            <polygon points="200,0 260,0 90,480 30,480" fill="#00AEEF" opacity="0.22" />
          </svg>

          {/* Concentric flat rings + centered official WorldCupLogo emblem */}
          <div className="relative w-[440px] h-[440px] flex items-center justify-center translate-x-6">
            <svg
              viewBox="0 0 440 440"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-full"
            >
              <circle cx="220" cy="220" r="202" stroke="#1D4ED8" strokeWidth="28" />
              <circle cx="220" cy="220" r="170" stroke="#00AEEF" strokeWidth="24" />
              <circle cx="220" cy="220" r="142" stroke="#00B140" strokeWidth="22" />
              <circle cx="220" cy="220" r="116" stroke="#9CE600" strokeWidth="20" />
              <circle cx="220" cy="220" r="92" stroke="#E30613" strokeWidth="18" />
              <circle cx="220" cy="220" r="76" fill="#06113C" />
            </svg>

            <div className="absolute inset-0 flex items-center justify-center">
              <WorldCupLogo className="w-24 h-28" />
            </div>
          </div>
        </div>

        {/* Left Content Column */}
        <div className="relative z-10 p-8 md:p-14 max-w-2xl lg:max-w-[58%]">
          <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-md bg-[#06113C] border border-white/15 text-xs font-bold uppercase tracking-[0.16em] text-white mb-6">
            <span className="w-2 h-2 rounded-xs bg-[#9CE600]" />
            <span>WE ARE 26</span>
            <span className="text-slate-500">/</span>
            <span className="text-[#00AEEF]">FIFA WORLD CUP 2026</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight text-white leading-[1.03] mb-5">
            Simulador Oficial{" "}
            <span className="text-[#9CE600]">Copa 26</span>
          </h1>

          <p className="text-base md:text-lg text-slate-300 leading-relaxed mb-8 max-w-xl">
            Simule os placares da fase de grupos, acompanhe a classificação em
            tempo real, avance pelo chaveamento do mata-mata e explore o hub
            tático das 48 seleções.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Link
              href="/grupos"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#9CE600] hover:bg-[#b0f522] text-[#06113C] font-bold text-sm uppercase tracking-wider transition-colors"
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={2.25} />
              <span>Fase de Grupos</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.25} />
            </Link>

            <Link
              href="/simulador"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white hover:bg-slate-200 text-[#06113C] font-bold text-sm uppercase tracking-wider transition-colors"
            >
              <GitBranch className="w-4 h-4" strokeWidth={2.25} />
              <span>Mata-Mata</span>
            </Link>

            <Link
              href="/selecoes"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#06113C] hover:bg-[#0B1742] text-white font-bold text-sm uppercase tracking-wider border border-white/15 transition-colors"
            >
              <Shield className="w-4 h-4 text-[#00AEEF]" strokeWidth={2} />
              <span>Seleções</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map(({ icon: Icon, stat, title, accent, description }) => (
          <div
            key={title}
            className="bg-[#0C1B54] border border-white/15 rounded-xl overflow-hidden flex flex-col justify-between hover:border-white/30 transition-colors"
          >
            <div className="h-1 w-full" style={{ backgroundColor: accent }} />
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className="w-9 h-9 rounded-lg bg-[#06113C] border border-white/15 flex items-center justify-center"
                    style={{ color: accent }}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <span className="font-display text-xs tracking-wider uppercase text-slate-300 tabular-nums">
                    {stat}
                  </span>
                </div>
                <h2 className="font-display text-base uppercase tracking-wide text-white mb-2">
                  {title}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
