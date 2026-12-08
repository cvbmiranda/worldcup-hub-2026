"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  AuthUser,
  clearStoredTokens,
  getMe,
  getStoredAccessToken,
  loginUser,
  registerUser,
  setStoredTokens,
} from "../services/api";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    clearStoredTokens();
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      const token = getStoredAccessToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const me = await getMe();
        if (active) setUser(me);
      } catch {
        clearStoredTokens();
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    void hydrate();

    const handleForceLogout = () => {
      if (active) setUser(null);
    };

    window.addEventListener("auth:logout", handleForceLogout);
    return () => {
      active = false;
      window.removeEventListener("auth:logout", handleForceLogout);
    };
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    const trimmed = identifier.trim();
    const payload = trimmed.includes("@")
      ? { email: trimmed, password }
      : { username: trimmed, password };

    const data = await loginUser(payload);
    setStoredTokens(data.access, data.refresh);
    setUser(data.user);
  }, []);

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      const data = await registerUser({
        username: username.trim(),
        email: email.trim(),
        password,
      });
      setStoredTokens(data.access, data.refresh);
      setUser(data.user);
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider.");
  }
  return ctx;
}
