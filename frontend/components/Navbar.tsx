"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, GitBranch, Shield, BarChart3 } from "lucide-react";
import WorldCupLogo from "./WorldCupLogo";

const navItems = [
  { href: "/grupos", label: "Fase de Grupos", icon: LayoutGrid },
  { href: "/simulador", label: "Mata-Mata", icon: GitBranch },
  { href: "/selecoes", label: "Seleções", icon: Shield },
  { href: "/ranking", label: "Ranking", icon: BarChart3 },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-[#06113C]/95 backdrop-blur-md border-b border-white/15">
      {/* Faixa geométrica inspirada na Copa 2026 */}
      <div className="grid grid-cols-5 h-1 w-full">
        <div className="bg-[#1D4ED8]" />
        <div className="bg-[#00AEEF]" />
        <div className="bg-[#00B140]" />
        <div className="bg-[#9CE600]" />
        <div className="bg-[#E30613]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 text-white hover:opacity-90 transition-opacity shrink-0"
        >
          <WorldCupLogo className="w-12 h-11" />
          <div className="flex flex-col leading-none">
            <span className="font-display text-sm sm:text-base tracking-wide text-white uppercase">
              WorldCup Hub
            </span>
            <span className="text-[10px] font-semibold tracking-[0.2em] text-[#00AEEF] uppercase mt-0.5">
              COPA 2026
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto custom-scrollbar">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-[#0C1B54] text-white border border-white/15"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? "text-[#9CE600]" : "text-slate-400"
                  }`}
                  strokeWidth={2}
                />
                <span>{label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#9CE600] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
