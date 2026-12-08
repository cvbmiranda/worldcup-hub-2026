"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  GitBranch,
  Shield,
  BarChart3,
  Bookmark,
  LogIn,
  LogOut,
  User,
  Menu,
  X,
} from "lucide-react";
import WorldCupLogo from "./WorldCupLogo";
import { useAuth } from "../contexts/AuthContext";

const navItems = [
  { href: "/grupos", label: "Fase de Grupos", icon: LayoutGrid },
  { href: "/simulador", label: "Mata-Mata", icon: GitBranch },
  { href: "/selecoes", label: "Seleções", icon: Shield },
  { href: "/ranking", label: "Ranking", icon: BarChart3 },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, loading, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    if (pathname === "/minhas-simulacoes") {
      router.push("/");
    }
  };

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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2.5 sm:gap-3 text-white hover:opacity-90 transition-opacity shrink-0"
        >
          <WorldCupLogo className="w-10 h-9 sm:w-12 sm:h-11" />
          <div className="flex flex-col leading-none">
            <span className="font-display text-sm sm:text-base tracking-wide text-white uppercase">
              WorldCup Hub
            </span>
            <span className="text-[10px] font-semibold tracking-[0.2em] text-[#00AEEF] uppercase mt-0.5">
              COPA 2026
            </span>
          </div>
        </Link>

        {/* Navegação Desktop */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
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

          {isAuthenticated && (
            <Link
              href="/minhas-simulacoes"
              className={`relative flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                pathname === "/minhas-simulacoes"
                  ? "bg-[#0C1B54] text-white border border-white/15"
                  : "text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${
                  pathname === "/minhas-simulacoes"
                    ? "text-[#9CE600]"
                    : "text-slate-400"
                }`}
                strokeWidth={2}
              />
              <span>Minhas Simulações</span>
              {pathname === "/minhas-simulacoes" && (
                <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#9CE600] rounded-full" />
              )}
            </Link>
          )}
        </nav>

        {/* Área de autenticação + botão menu mobile */}
        <div className="flex items-center gap-2 shrink-0">
          {!loading &&
            (isAuthenticated && user ? (
              <>
                <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0C1B54] border border-white/15 text-xs font-semibold text-slate-200 max-w-[140px]">
                  <User className="w-3.5 h-3.5 text-[#00AEEF] shrink-0" />
                  <span className="truncate">{user.username}</span>
                </span>
                <button
                  onClick={handleLogout}
                  title="Sair"
                  aria-label="Sair"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0C1B54] hover:bg-[#E30613]/15 text-slate-300 hover:text-[#ff6b74] border border-white/15 hover:border-[#E30613]/40 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" strokeWidth={2} />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              </>
            ) : (
              <Link
                href="/entrar"
                onClick={() => setMobileMenuOpen(false)}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border transition-colors ${
                  pathname === "/entrar"
                    ? "bg-[#9CE600] text-[#06113C] border-[#9CE600]"
                    : "bg-[#0C1B54] hover:bg-white/10 text-white border-white/15"
                }`}
              >
                <LogIn className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Entrar</span>
              </Link>
            ))}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0C1B54] hover:bg-white/10 text-slate-200 hover:text-white border border-white/15 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" strokeWidth={2} />
            ) : (
              <Menu className="w-4 h-4" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>

      {/* Menu Mobile / Tablet */}
      {mobileMenuOpen && (
        <nav className="lg:hidden border-t border-white/10 bg-[#06113C] px-4 py-3 space-y-1">
          {!loading && isAuthenticated && user && (
            <div className="md:hidden flex items-center gap-2 px-3 py-2 mb-1 rounded-lg bg-[#0C1B54]/70 border border-white/10 text-xs font-semibold text-slate-200">
              <User className="w-3.5 h-3.5 text-[#00AEEF] shrink-0" />
              <span className="truncate">{user.username}</span>
            </div>
          )}

          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-[#0C1B54] text-white border border-white/15"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-[#9CE600]" : "text-slate-400"
                  }`}
                  strokeWidth={2}
                />
                <span>{label}</span>
              </Link>
            );
          })}

          {isAuthenticated && (
            <Link
              href="/minhas-simulacoes"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                pathname === "/minhas-simulacoes"
                  ? "bg-[#0C1B54] text-white border border-white/15"
                  : "text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
              }`}
            >
              <Bookmark
                className={`w-4 h-4 shrink-0 ${
                  pathname === "/minhas-simulacoes"
                    ? "text-[#9CE600]"
                    : "text-slate-400"
                }`}
                strokeWidth={2}
              />
              <span>Minhas Simulações</span>
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
