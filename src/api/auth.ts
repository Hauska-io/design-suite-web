import axios from "axios";
import {
  RegisterData,
  AuthResponse,
  LoginData,
  UserProfile,
} from "./types/auth.types";
import logger from "./utils/logger";
import "./utils/axios-extensions";

const API_URL = import.meta.env.VITE_USER_API_BASE_URL || "";

// Add request and response interceptors for logging
axios.interceptors.request.use(
  (config) => {
    // Add start time to request config for duration calculation
    config.metadata = { startTime: new Date().getTime() };

    // Log the request
    logger.info({
      method: config.method?.toUpperCase(),
      url: config.url,
      message: `API Request: ${config.method?.toUpperCase()} ${config.url}`,
      data: config.data,
    });

    return config;
  },
  (error) => {
    logger.error({
      message: "Request error",
      error,
    });
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (response) => {
    // Calculate request duration
    const duration = response.config.metadata?.startTime
      ? new Date().getTime() - response.config.metadata.startTime
      : undefined;

    // Log the response
    logger.info({
      method: response.config.method?.toUpperCase(),
      url: response.config.url,
      status: response.status,
      duration,
      message: `API Response: ${
        response.status
      } ${response.config.method?.toUpperCase()} ${response.config.url}`,
      data: response.data,
    });

    return response;
  },
  (error) => {
    // Calculate request duration
    const duration = error.config?.metadata?.startTime
      ? new Date().getTime() - error.config.metadata.startTime
      : undefined;

    // Log the error
    logger.error({
      method: error.config?.method?.toUpperCase(),
      url: error.config?.url,
      status: error.response?.status,
      duration,
      message: `API Error: ${error.response?.status || "Network Error"} ${
        error.config?.method?.toUpperCase() || "UNKNOWN"
      } ${error.config?.url || "UNKNOWN"}`,
      error: error.response?.data || error,
    });

    return Promise.reject(error);
  }
);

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
