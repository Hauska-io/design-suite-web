import { authApiClient } from "../client";
import {
  RegisterData,
  AuthResponse,
  LoginData,
  ProfileResponse,
} from "../types/auth.types";

export const authService = {
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await authApiClient.post<AuthResponse>(
      "/users/register",
      data
    );
    return response.data;
  },

  async login(data: LoginData): Promise<AuthResponse> {
    sessionStorage.removeItem("autoLogout");

    const response = await authApiClient.post<AuthResponse>(
      "/tokens/request",
      data
    );
    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await authApiClient.delete("/tokens/revoke");
    } catch (error) {
      console.error("Error during logout:", error);
      // Even if the API call fails, we still want to clear local storage
    }
  },

  async getProfile(): Promise<ProfileResponse> {
    const response = await authApiClient.get<ProfileResponse>("/profiles/me");
    return response.data;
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
