// src/hooks/useAuth.ts
import { useCallback, useEffect, useState } from "react";
import { authApi } from "../api/auth";
import { tokenStore } from "../api/client";
import type { User } from "../types/auth";

interface AuthState {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    isAuthenticated: false,
  });

  useEffect(() => {
    let cancelled = false;
    const bootstrap = async () => {
      if (!tokenStore.getAccess()) {
        setState({ user: null, loading: false, isAuthenticated: false });
        return;
      }
      try {
        const user = await authApi.me();
        if (!cancelled)
          setState({ user, loading: false, isAuthenticated: true });
      } catch {
        tokenStore.clear();
        if (!cancelled)
          setState({ user: null, loading: false, isAuthenticated: false });
      }
    };
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const res = await authApi.login({ username, password });
    setState({ user: res.user, loading: false, isAuthenticated: true });
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setState({ user: null, loading: false, isAuthenticated: false });
  }, []);

  return { ...state, login, logout };
}