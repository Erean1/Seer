import { axiosClient } from "../../../shared/api/axios.client";

export async function getTeamDetails(teamId: string) {
  const res = await axiosClient.get(`/teams/${teamId}`);

  return res.data ? res.data : res.error;
}
