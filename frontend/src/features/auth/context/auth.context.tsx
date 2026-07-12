import React, { createContext, use, useState } from "react";

interface User {
  email: string;
  username: string;
}

interface AuthContextType {
  saveUser: (data: User) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  function saveUser(data: User) {
    localStorage.setItem("email", data.email);
    localStorage.setItem("username", data.username);
  }
  function signOut() {
    localStorage.removeItem("email");
    localStorage.removeItem("username");
  }

  return (
    <AuthContext.Provider value={{ saveUser, signOut }}>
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
