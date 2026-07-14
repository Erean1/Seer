import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../features/auth/context/auth.context";
import type React from "react";

export const AppProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <BrowserRouter>
      <AuthProvider>{children}</AuthProvider>
    </BrowserRouter>
  );
};

export default AppProviders;
