import { axiosClient } from "./../../../shared/api/axios.client";
export async function teamAddMember(teamId: string, userId: string) {
  const res = await axiosClient.post(`teams/${teamId}/members`, userId);
  return res.data ? res.data : res.error;
}
