// =============================================================================
// Auth Context - Context Provider Pattern
// Global authentication state management
// =============================================================================

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { createLogger } from "../utils/logger";
import { authApi } from "../services/api";
import type { User, LoginPayload, RegisterPayload } from "../types";

const logger = createLogger("AuthContext");

// --- Context Interface ---
interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- Provider ---
interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Initialize from localStorage on mount
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem("access_token");
      const storedUser = localStorage.getItem("user");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        logger.info("Restored auth state from localStorage");
      }
    } catch (err) {
      logger.error("Failed to restore auth state", err);
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      logger.info("Login initiated for", payload.email);
      const response = await authApi.login(payload);

      const accessToken = response.token.access_token;

      // Persist to localStorage
      localStorage.setItem("access_token", accessToken);
      localStorage.setItem("user", JSON.stringify(response.user));

      setToken(accessToken);
      setUser(response.user);

      logger.info("Login successful, navigating to campaigns");
      navigate("/campaigns");
    },
    [navigate]
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      logger.info("Registration initiated for", payload.email);
      await authApi.register(payload);
      logger.info("Registration successful, navigating to login");
      navigate("/login");
    },
    [navigate]
  );

  const logout = useCallback(() => {
    logger.info("Logging out user");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    navigate("/login");
  }, [navigate]);

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token,
    isLoading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// --- Hook ---
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
