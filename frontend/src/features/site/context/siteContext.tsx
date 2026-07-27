import React, { createContext, use, useState } from "react";
import { getTeamSites } from "../api/get-team-sites";
import { getSite } from "../api/get-site";
import { getSiteLogs } from "../api/get-site-logs";
interface ISiteLog {
  id: string;
  status: string;
  statusCode: number;
  responseTime: number;
  message: string;
  createdAt: string;
}
interface ISite {
  id: string;
  name: string;
  url: string;
  checkInterval: number;
  status: string;
  team_id: string;
  timeout: number;
  isActive: boolean;
  siteLogs: ISiteLog[];
  createdAt: Date;
  updatedAt: Date;
}

interface ISiteContext {
  siteList: ISite[] | null;
  currentSite: ISite | null;
  saveSiteList: (teamId: string) => void;
  saveCurrentSite: (teamId: string, siteId: string) => void;
  saveSiteLogs: (teamId: string, siteId: string, period: string) => void;
}

const SiteContext = createContext<ISiteContext | undefined>(undefined);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [siteList, setSiteList] = useState<ISite[] | null>(null);
  const [currentSite, setCurrentSite] = useState<ISite | null>(null);

  async function saveSiteList(teamId: string) {
    const res = await getTeamSites(teamId);
    setSiteList(res.data);
  }
  async function saveCurrentSite(teamId: string, siteId: string) {
    const res = await getSite(teamId, siteId);
    setCurrentSite(res.data);
  }
  async function saveSiteLogs(teamId: string, siteId: string, period: string) {
    const res = await getSiteLogs(teamId, siteId, period);
    setCurrentSite((prev) => {
      if (!prev) return null;

      return {
        ...prev,
        siteLogs: res.data || [],
      };
    });
  }

  return (
    <SiteContext.Provider
      value={{
        siteList,
        currentSite,
        saveCurrentSite,
        saveSiteList,
        saveSiteLogs,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSites() {
  const context = use(SiteContext);
  if (!context) {
    throw new Error("context not found");
  }
  return context;
}
