import React, { createContext, use, useState } from "react";
interface User {
  email: string;
  username: string;
  avatarUrl: string;
  role: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  saveUser: (data: User) => void;
  user: User | null;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem("isAuthenticated") === "true";
  });

  const [user, setUser] = useState<User | null>(() => {
    const username = localStorage.getItem("username");
    const email = localStorage.getItem("email");
    const role = localStorage.getItem("role");
    const avatarUrl = localStorage.getItem("avatarUrl");
    if (!username || !email) return null;
    const userData = {
      username,
      email,
      role: role || "",
      avatarUrl: avatarUrl || "",
    };
    return userData;
  });

  function saveUser(data: User) {
    localStorage.setItem("email", data.email);
    localStorage.setItem("username", data.username);
    localStorage.setItem("avatarUrl", data.avatarUrl);
    localStorage.setItem("role", data.role);
    setUser(data);
    setIsAuthenticated(true);
    localStorage.setItem("isAuthenticated", "true");
  }
  function signOut() {
    localStorage.removeItem("email");
    localStorage.removeItem("username");
    localStorage.removeItem("avatarUrl");
    localStorage.removeItem("role");
    setIsAuthenticated(false);
    setUser(null);
    localStorage.setItem("isAuthenticated", "false");
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, saveUser, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const context = use(AuthContext);
  if (context === undefined) {
    throw Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
