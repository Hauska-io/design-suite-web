import axios, { AxiosInstance } from "axios";

const BASE_API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://stg-hauska-mvp-server-2cqa8.ondigitalocean.app";

const CHAT_API_URL = "http://146.190.4.124:10232";

const createApiClient = (baseURL: string): AxiosInstance => {
  const client = axios.create({
    baseURL,
  });

  client.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  client.interceptors.response.use(
    (response) => {
      const responseData = response.data;

      if (
        responseData?.status === "error" &&
        responseData?.message === "Token is expired or invalid"
      ) {
        localStorage.removeItem("token");

        if (
          typeof window !== "undefined" &&
          window.location.pathname !== "/login"
        ) {
          sessionStorage.setItem(
            "tokenExpiredError",
            "Session expired. Please log in again."
          );
          window.location.href = "/login";
        }
      }

      return response;
    },
    (error) => {
      const isTokenExpired =
        error.response?.data?.message === "Token is expired or invalid" ||
        error.response?.status === 401;

      if (isTokenExpired) {
        localStorage.removeItem("token");

        if (
          typeof window !== "undefined" &&
          window.location.pathname !== "/login"
        ) {
          sessionStorage.setItem(
            "tokenExpiredError",
            "Session expired. Please log in again."
          );
          window.location.href = "/login";
        }
      }

      return Promise.reject(error);
    }
  );

  return client;
};

const apiClient = createApiClient(BASE_API_URL);
const chatClient = createApiClient(CHAT_API_URL);

export const authApiClient = apiClient;
export const chatApiClient = chatClient;
export const designApiClient = apiClient;

export default apiClient;
