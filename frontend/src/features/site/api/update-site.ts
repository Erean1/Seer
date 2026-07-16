import { axiosClient } from "../../../shared/api/axios.client";

export interface siteData {
  name?: string;
  url?: string;
  checkInterval?: number;
}

export async function updateSite(
  teamId: string,
  siteId: string,
  data: siteData,
) {
  const res = await axiosClient.post(`teams/${teamId}/sites/${siteId}`, data);
  return res.data ? res.data : res.error;
}
