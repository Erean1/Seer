import { axiosClient } from "../../../shared/api/axios.client";

export async function getSite(teamId: string, siteId: string) {
  const res = await axiosClient.get(`teams/${teamId}/sites/${siteId}`);
  return res.data ? res.data : res.error;
}
