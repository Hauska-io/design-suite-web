import {
  RegisterData,
  AuthResponse,
  LoginData,
  ProfileResponse,
} from "../types/auth.types";
import { authApiClient } from "../client";
import * as sentryUtils from "../../lib/sentry";

export const authService = {
  async register(data: RegisterData): Promise<AuthResponse> {
    sentryUtils.addBreadcrumb({
      category: "auth",
      message: "User registration attempt",
      level: "info",
      data: { email: data.email },
    });

    return sentryUtils.withMonitoring(
      "auth.register",
      async () => {
        const response = await authApiClient.post<AuthResponse>(
          "/users/register",
          data
        );
        return response.data;
      },
      {
        email: data.email,
      }
    );
  },

  async login(data: LoginData): Promise<AuthResponse> {
    sentryUtils.addBreadcrumb({
      category: "auth",
      message: "User login attempt",
      level: "info",
      data: { email: data.email },
    });

    return sentryUtils.withMonitoring(
      "auth.login",
      async () => {
        const response = await authApiClient.post<AuthResponse>(
          "/tokens/request",
          data
        );

        if (response.data && response.data.data) {
          sentryUtils.setUser({
            email: data.email,
          });
        }

        return response.data;
      },
      {
        email: data.email,
      }
    );
  },

  async logout(): Promise<void> {
    sentryUtils.addBreadcrumb({
      category: "auth",
      message: "User logout attempt",
      level: "info",
    });

    return sentryUtils.withMonitoring("auth.logout", async () => {
      await authApiClient.delete("/tokens/revoke");
    });
  },

  async getProfile(): Promise<ProfileResponse> {
    sentryUtils.addBreadcrumb({
      category: "auth",
      message: "User profile request attempt",
      level: "info",
    });

    return sentryUtils.withMonitoring("auth.getProfile", async () => {
      const response = await authApiClient.get<ProfileResponse>("/profiles/me");
      return response.data;
    });
  },

  async validateToken(): Promise<boolean> {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        return false;
      }

      await authApiClient.get("/profiles/me");
      return true;
    } catch (error: any) {
      return false;
    }
  },
};
