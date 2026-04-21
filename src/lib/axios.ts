// =============================================================================
// Axios Instance - Interceptor Pattern
// Centralized HTTP client with auth header injection and 401 handling
// =============================================================================

import axios from "axios";
import { createLogger } from "../utils/logger";

const logger = createLogger("AxiosClient");

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://192.168.5.31:8000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// --- Request Interceptor: Attach Bearer token ---
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    logger.debug(`${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    logger.error("Request interceptor error", error);
    return Promise.reject(error);
  }
);

// --- Response Interceptor: Handle 401 globally ---
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      logger.warn("Received 401 - clearing auth state and redirecting to login");
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");

      // Only redirect if not already on auth pages
      if (
        !window.location.pathname.includes("/login") &&
        !window.location.pathname.includes("/register")
      ) {
        window.location.href = "/login";
      }
    }

    const message = error.response?.data?.detail || error.message || "An error occurred";
    logger.error(`API Error: ${message}`);
    return Promise.reject(error);
  }
);

export default apiClient;
