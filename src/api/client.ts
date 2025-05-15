import axios, { AxiosInstance } from "axios";

const isProd = import.meta.env.PROD;

// TemporaryBase URLs for different services
const API_URLS = {
  auth: "https://hauska-mvp-server-5zg4t.ondigitalocean.app",
  chat: isProd ? "/chat-api" : "http://146.190.4.124:10230",
  design: isProd ? "/design-api" : "http://146.190.4.124:10229",
};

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

export const authApiClient = createApiClient(API_URLS.auth);
export const chatApiClient = createApiClient(API_URLS.chat);
export const designApiClient = createApiClient(API_URLS.design);

const apiClient = authApiClient;
export default apiClient;
