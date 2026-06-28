"use client";

import type { User } from "@mboaflix/types";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api-client";
import { clearTokens, getAccessToken, setTokens } from "@/lib/token-storage";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setTokensAndFetchUser: (accessToken: string, refreshToken: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const loadUser = async () => {
      const token = getAccessToken();
      if (!token) return;
      try {
        const me = await api.auth.me();
        if (active) setUser(me);
      } catch {
        clearTokens();
      }
    };
    loadUser().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  async function login(email: string, password: string) {
    const data = await api.auth.login(email, password);
    setTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
    router.push("/");
  }

  async function register(name: string, email: string, password: string) {
    const data = await api.auth.register(email, password, name);
    setTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
    router.push("/");
  }

  async function logout() {
    try {
      await api.auth.logout();
    } catch {
      // best-effort: still clear local state even if the request fails
    }
    clearTokens();
    setUser(null);
    router.push("/login");
  }

  async function setTokensAndFetchUser(accessToken: string, refreshToken: string) {
    setTokens(accessToken, refreshToken);
    try {
      const me = await api.auth.me();
      setUser(me);
    } catch (err) {
      clearTokens();
      throw err instanceof ApiError ? err : new ApiError(0, "Failed to load user");
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setTokensAndFetchUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
