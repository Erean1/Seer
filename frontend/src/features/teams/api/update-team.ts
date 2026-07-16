import { axiosClient } from "../../../shared/api/axios.client";

export async function updateTeam(teamId: string, data: { teamName: string }) {
  const res = await axiosClient.put(`/teams/${teamId}`, data);
  return res.data ? res.data : res.error;
}
