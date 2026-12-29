// src/api/auth.ts
import api, { tokenStore } from "./client";
import type {
  LoginPayload,
  LoginResponse,
  TokenRefreshResponse,
  User,
} from "../types/auth";

export const authApi = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>(
      "/api/accounts/login/",
      payload
    );
    tokenStore.set(data.access, data.refresh);
    return data;
  },

  async logout(): Promise<void> {
    const refresh = tokenStore.getRefresh();
    try {
      if (refresh) await api.post("/api/accounts/logout/", { refresh });
    } finally {
      tokenStore.clear();
    }
  },

  async me(): Promise<User> {
    const { data } = await api.get<User>("/api/accounts/me/");
    return data;
  },

  async refresh(): Promise<TokenRefreshResponse> {
    const refresh = tokenStore.getRefresh();
    const { data } = await api.post<TokenRefreshResponse>(
      "/api/accounts/token/refresh/",
      { refresh }
    );
    tokenStore.set(data.access);
    return data;
  },

  async changePassword(payload: {
    old_password: string;
    new_password: string;
    confirm_password: string;
  }): Promise<void> {
    await api.post("/api/accounts/change-password/", payload);
  },

  async requestPasswordReset(email: string): Promise<void> {
    await api.post("/api/accounts/password-reset/", { email });
  },

  async confirmPasswordReset(payload: {
    uid: string;
    token: string;
    new_password: string;
    confirm_password: string;
  }): Promise<void> {
    await api.post("/api/accounts/password-reset/confirm/", payload);
  },
};