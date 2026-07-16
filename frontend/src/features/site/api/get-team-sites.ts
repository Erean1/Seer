import { axiosClient } from "../../../shared/api/axios.client";

export async function getTeamSites(teamId: string) {
  const res = await axiosClient.get(`teams/${teamId}/sites`);
  return res.data ? res.data : res.error;
}
