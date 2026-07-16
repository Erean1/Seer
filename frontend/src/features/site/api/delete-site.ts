import { axiosClient } from "../../../shared/api/axios.client";

export async function deleteSite(teamId: string, siteId: string) {
  const res = await axiosClient.post(`teams/${teamId}/sites${siteId}`);
  return res.data ? res.data : res.error;
}
