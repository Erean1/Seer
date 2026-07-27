import React, { use, useState } from "react";
import type { siteData } from "../../site/api/create-site";
import { getTeams } from "../api/get-teams";
import { getTeamDetails } from "../api/get-team-details";
import { getTeamMembers } from "../api/team-member-list";

interface Team {
  id: string;
  slug: string;
  teamName: string;
  createdAt: Date;
  sites: siteData[];
  teamSitesCount: number;
}

interface ITeamContext {
  teamList: Team[] | null;
  currentTeam: Team | null;
  teamOwner: any;
  teamMembers: any;
  saveTeamMembers: (teamId: string, currentUsername: string) => void;
  saveTeams: () => void;
  saveCurrentTeam: (teamId: string) => void;
}

const TeamContext = React.createContext<ITeamContext | undefined>(undefined);

export function TeamProvider({ children }: { children: React.ReactNode }) {
  const [teamList, setTeamList] = useState<Team[] | null>(null);
  const [currentTeam, setCurrentTeam] = useState<Team | null>(null);
  const [teamMembers, setTeamMembers] = useState(null);
  const [teamOwner, setTeamOwner] = useState(null);
  async function saveTeams() {
    const res = await getTeams();
    setTeamList(res.data);
  }

  async function saveCurrentTeam(teamId: string) {
    const res = await getTeamDetails(teamId);
    setCurrentTeam({
      ...res.data.team,
      teamSitesCount: res.data.teamSitesCount,
    });
  }

  async function saveTeamMembers(teamId: string, currentUsername: string) {
    const res = await getTeamMembers(teamId);
    if (res?.data && Array.isArray(res.data)) {
      const isUserOwner = res.data.some((member) => {
        return (
          member.user.username === currentUsername && member.role === "OWNER"
        );
      });
      setTeamOwner(isUserOwner);
      setTeamMembers(res.data);
    }
  }

  return (
    <TeamContext.Provider
      value={{
        teamList,
        currentTeam,
        teamOwner,
        teamMembers,
        saveTeamMembers,
        saveTeams,
        saveCurrentTeam,
      }}
    >
      {children}
    </TeamContext.Provider>
  );
}

export function useTeams() {
  const context = use(TeamContext);
  if (context == undefined) {
    throw Error("useTeam must be used within an AuthProvider");
  }
  return context;
}
