import { createContext } from "react";
import { react } from "@vitejs/plugin-react";

interface Team {
  teamName: string;
}

interface ITeamContext {
  teamList: Team[];
  currentTeam: Team;
  
}

const teamContext = react.createContext();
