import { axiosClient } from "../../../shared/api/axios.client";

export interface siteData {
  name: string;
  url: string;
  checkInterval?: number;
}

export async function createSite(teamId: string, data: siteData) {
  const res = await axiosClient.post(`teams/${teamId}/sites`, data);
  return res.data ? res.data : res.error;
}
