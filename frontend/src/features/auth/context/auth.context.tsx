import React, { createContext, use, useState } from "react";

interface User {
  email: string;
  username: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User;
  saveUser: (data: User) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  function saveUser(data: User) {
    localStorage.setItem("email", data.email);
    localStorage.setItem("username", data.username);
    setIsAuthenticated(true);
    localStorage.setItem("isAuthenticated", "true");
  }
  function signOut() {
    localStorage.removeItem("email");
    localStorage.removeItem("username");
    setIsAuthenticated(false);
    localStorage.setItem("isAuthenticated", "false");
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, saveUser, signOut }}>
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
