import axios from "axios";
import {
  RegisterData,
  AuthResponse,
  LoginData,
  UserProfile,
} from "./types/auth.types";

const API_URL = import.meta.env.VITE_USER_API_BASE_URL || "";

const authApi = {
  register: async (data: RegisterData) => {
    const response = await axios.post<AuthResponse>(
      `${API_URL}/users/register`,
      data
    );
    return response.data;
  },

  login: async (data: LoginData) => {
    const response = await axios.post<AuthResponse>(
      `${API_URL}/tokens/request`,
      data
    );
    return response.data;
  },

  logout: async () => {
    const token = localStorage.getItem("token");
    await axios.delete(`${API_URL}/tokens/revoke`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    localStorage.removeItem("token");
  },

  getProfile: async () => {
    const token = localStorage.getItem("token");
    const response = await axios.get<{ data: UserProfile }>(
      `${API_URL}/profiles/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  },
};

export default authApi;
