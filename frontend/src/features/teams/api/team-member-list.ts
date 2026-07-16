import { axiosClient } from "./../../../shared/api/axios.client";
export async function getTeamMembers(teamId: string) {
  const res = await axiosClient.get(`teams/${teamId}/members`);
  return res.data ? res.data : res.error;
}
