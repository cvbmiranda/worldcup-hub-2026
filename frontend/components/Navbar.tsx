"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Trophy, LayoutGrid, GitBranch, Shield, BarChart3 } from "lucide-react";

const navItems = [
  { href: "/grupos", label: "Fase de Grupos", icon: LayoutGrid },
  { href: "/simulador", label: "Mata-Mata", icon: GitBranch },
  { href: "/selecoes", label: "Seleções", icon: Shield },
  { href: "/ranking", label: "Ranking", icon: BarChart3 },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-[#09090B]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-zinc-100 hover:text-white transition-colors shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-[#121622] border border-white/10 flex items-center justify-center text-emerald-500">
            <Trophy className="w-4 h-4" strokeWidth={2} />
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-bold tracking-tight text-base text-white">
              WorldCup Hub
            </span>
            <span className="text-xs font-semibold text-emerald-500 tabular-nums">
              2026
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
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-[#121622] text-white border border-white/10"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] border border-transparent"
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? "text-emerald-500" : "text-zinc-500"
                  }`}
                  strokeWidth={1.75}
                />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
