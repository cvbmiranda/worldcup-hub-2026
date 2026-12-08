"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import {
  LogIn,
  UserPlus,
  AlertCircle,
  Loader2,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import WorldCupLogo from "../../components/WorldCupLogo";

function extractApiError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (typeof data === "string") return data;
    if (data && typeof data === "object") {
      if ("detail" in data && typeof data.detail === "string") {
        return data.detail;
      }
      const firstKey = Object.keys(data)[0];
      if (firstKey) {
        const val = (data as Record<string, unknown>)[firstKey];
        if (Array.isArray(val) && typeof val[0] === "string") {
          return val[0];
        }
        if (typeof val === "string") {
          return val;
        }
      }
    }
    if (err.response?.status === 401) {
      return "Usuário, e-mail ou senha inválidos.";
    }
  }
  return "Não foi possível concluir a autenticação. Tente novamente.";
}

function AuthFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/simulador";
  const initialMode =
    searchParams.get("modo") === "cadastro" ? "register" : "login";

  const { isAuthenticated, loading, login, register } = useAuth();

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [identifier, setIdentifier] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace(nextUrl);
    }
  }, [loading, isAuthenticated, router, nextUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      if (mode === "login") {
        await login(identifier, password);
      } else {
        await register(username, email, password);
      }
      router.push(nextUrl);
    } catch (err) {
      setErrorMessage(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (newMode: "login" | "register") => {
    setMode(newMode);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-8">
      <div className="w-full max-w-md bg-[#0C1B54] border border-white/15 rounded-2xl overflow-hidden">
        {/* Faixa geométrica superior */}
        <div className="grid grid-cols-5 h-1.5 w-full">
          <div className="bg-[#1D4ED8]" />
          <div className="bg-[#00AEEF]" />
          <div className="bg-[#00B140]" />
          <div className="bg-[#9CE600]" />
          <div className="bg-[#E30613]" />
        </div>

        <div className="p-6 sm:p-8">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <WorldCupLogo className="w-14 h-13 mb-3" />
            <h1 className="font-display text-2xl uppercase tracking-tight text-white">
              {mode === "login" ? "Acessar Conta" : "Criar Conta"}
            </h1>
            <p className="text-xs text-slate-300 mt-1.5 max-w-xs">
              {mode === "login"
                ? "Entre para salvar seus chaveamentos e gerar links públicos de compartilhamento."
                : "Cadastre-se gratuitamente para guardar seus palpites da Copa 2026."}
            </p>
          </div>

          {/* Abas */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#06113C] border border-white/15 mb-6">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`flex items-center justify-center gap-2 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === "login"
                  ? "bg-[#9CE600] text-[#06113C]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" strokeWidth={2.25} />
              <span>Entrar</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`flex items-center justify-center gap-2 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === "register"
                  ? "bg-[#9CE600] text-[#06113C]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" strokeWidth={2.25} />
              <span>Criar Conta</span>
            </button>
          </div>

          {/* Erro inline */}
          {errorMessage && (
            <div className="mb-5 p-3 rounded-lg bg-[#E30613]/15 border border-[#E30613]/40 text-[#ff858c] text-xs font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Formulário */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "login" ? (
              <div>
                <label
                  htmlFor="identifier"
                  className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
                >
                  Usuário ou E-mail
                </label>
                <input
                  id="identifier"
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="seu_usuario ou voce@email.com"
                  className="w-full bg-[#06113C] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#9CE600] transition-colors"
                />
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="username"
                    className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
                  >
                    Nome de Usuário
                  </label>
                  <input
                    id="username"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ex: user_26"
                    className="w-full bg-[#06113C] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#9CE600] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
                  >
                    E-mail
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="w-full bg-[#06113C] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#9CE600] transition-colors"
                  />
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Senha
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo de 6 caracteres"
                  className="w-full bg-[#06113C] border border-white/15 rounded-lg pl-3.5 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#9CE600] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  title={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={2} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={2} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#9CE600] hover:bg-[#b0f522] text-[#06113C] font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processando...</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === "login" ? "Entrar agora" : "Criar minha conta"}
                  </span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.25} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function EntrarPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-6 h-6 animate-spin text-[#9CE600]" />
        </div>
      }
    >
      <AuthFormContent />
    </Suspense>
  );
}
