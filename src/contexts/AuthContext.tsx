import React, { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { UserProfile, UserRole } from "@/types";

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
}

interface AuthContextType extends AuthState {
  login: (name: string, email: string, role: UserRole) => void;
  signup: (name: string, email: string, role: UserRole) => void;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const saved = localStorage.getItem("propulse_user");
    if (saved) {
      return { user: JSON.parse(saved), isAuthenticated: true };
    }
    return { user: null, isAuthenticated: false };
  });

  const login = useCallback((name: string, email: string, role: UserRole) => {
    const user: UserProfile = {
      id: crypto.randomUUID(),
      name,
      email,
      role,
      title: role === "seeker" ? "Job Seeker" : "Hiring Manager",
      skills: role === "seeker" ? ["JavaScript", "React", "TypeScript"] : [],
    };
    localStorage.setItem("propulse_user", JSON.stringify(user));
    setState({ user, isAuthenticated: true });
  }, []);

  const signup = login;

  const logout = useCallback(() => {
    localStorage.removeItem("propulse_user");
    setState({ user: null, isAuthenticated: false });
  }, []);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setState((prev) => {
      if (!prev.user) return prev;
      const user = { ...prev.user, ...updates };
      localStorage.setItem("propulse_user", JSON.stringify(user));
      return { ...prev, user };
    });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
