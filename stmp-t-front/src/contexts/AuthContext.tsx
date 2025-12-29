import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

interface User {
  name: string;
  email: string;
  role: "student" | "teacher" | "admin";
}

interface AuthContextType {
  user: User | null;
  login: (
    email: string,
    password: string,
    role?: "student" | "teacher" | "admin"
  ) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (
    email: string,
    _password: string,
    role: "student" | "teacher" | "admin" = "student"
  ) => {
    // Fake login - set user based on role
    const names = {
      student: "Alex Johnson",
      teacher: "Dr. Sarah Mitchell",
      admin: "System Administrator",
    };
    setUser({
      name: names[role],
      email: email,
      role: role,
    });
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: user !== null,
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
