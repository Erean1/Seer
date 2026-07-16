import { axiosClient } from "../../../shared/api/axios.client";

export async function deleteTeam(teamId: string) {
  const res = await axiosClient.delete(`/teams/${teamId}`);
  return res.data !== "" ? res.data : res.error ? res.error : res;
}
