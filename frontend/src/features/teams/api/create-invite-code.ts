import { axiosClient } from "../../../shared/api/axios.client";
export async function createInviteCode(teamId: string, username: string) {
  const res = await axiosClient.post(`teams/${teamId}/invite`, {
    username: username,
  });
  return res.data ? res.data : res.error;
}
