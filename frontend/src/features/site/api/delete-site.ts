import { axiosClient } from "../../../shared/api/axios.client";

export async function deleteSite(teamId: string, siteId: string) {
  const res = await axiosClient.delete(`teams/${teamId}/sites/${siteId}`);
  return res.data ? res.data : res.error;
}
