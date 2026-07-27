import { axiosClient } from "../../../shared/api/axios.client";
export async function joinTeam(inviteCode: string) {
  const res = await axiosClient.post(`teams/join`, {
    inviteCode: inviteCode,
  });
  return res.data ? res.data : res.error;
}
