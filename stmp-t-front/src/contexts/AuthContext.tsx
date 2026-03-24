import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { authService } from "@/services";
import { setAuthToken, getAuthToken } from "@/lib/api";
import type { User } from "@/types";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, deviceId?: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper functions for localStorage
const saveUserToStorage = (user: User) => {
  localStorage.setItem("auth_user", JSON.stringify(user));
};

const getUserFromStorage = (): User | null => {
  const stored = localStorage.getItem("auth_user");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
};

const clearUserFromStorage = () => {
  localStorage.removeItem("auth_user");
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(getUserFromStorage());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check for existing token on mount and validate it
  useEffect(() => {
    const checkAuth = async () => {
      const token = getAuthToken();
      const storedUser = getUserFromStorage();

      if (token && storedUser) {
        // We have cached user data, use it immediately
        setUser(storedUser);

        // Validate token in background
        try {
          const profile = await authService.getProfile();
          setUser(profile);
          saveUserToStorage(profile);
        } catch {
          // Token invalid, clear everything
          setAuthToken(null);
          clearUserFromStorage();
          setUser(null);
        }
      } else if (token) {
        // Token exists but no cached user, fetch profile
        try {
          const profile = await authService.getProfile();
          setUser(profile);
          saveUserToStorage(profile);
        } catch {
          setAuthToken(null);
          clearUserFromStorage();
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email: string, password: string, deviceId?: string): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      const response = await authService.login({ email, password, deviceId });
      setAuthToken(response.access_token);
      setUser(response.user);
      saveUserToStorage(response.user);
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || "Login failed");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setAuthToken(null);
    clearUserFromStorage();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: user !== null,
        loading,
        error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
