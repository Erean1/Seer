import { axiosClient } from "./../../../shared/api/axios.client";
export async function teamRemoveMember(teamId: string, userId: string) {
  const res = await axiosClient.delete(`teams/${teamId}/members/${userId}`);
  return res.data ? res.data : res.error;
}
