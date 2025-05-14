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

  // Add response interceptor for automatic logout on authentication errors
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      // Check if error is due to authentication issues
      const isAuthError =
        error.response?.status === 401 ||
        error.response?.data?.message
          ?.toLowerCase()
          .includes("token is expired") ||
        error.response?.data?.message
          ?.toLowerCase()
          .includes("authentication failed") ||
        error.response?.data?.message?.toLowerCase().includes("invalid token");

      if (isAuthError) {
        localStorage.removeItem("token");
        sessionStorage.setItem("autoLogout", "true");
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
