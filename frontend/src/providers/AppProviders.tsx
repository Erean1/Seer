import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../features/auth/context/auth.context";
import type React from "react";
import { TeamProvider } from "../features/teams/context/team.context";
import { SiteProvider } from "../features/site/context/siteContext";

export const AppProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <TeamProvider>
          <SiteProvider>{children}</SiteProvider>
        </TeamProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default AppProviders;
