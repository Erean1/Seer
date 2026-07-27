import { axiosClient } from "../../../shared/api/axios.client";

export async function getSiteLogs(
  teamId: string,
  siteId: string,
  period: string,
) {
  const res = await axiosClient.get(`teams/${teamId}/sites/${siteId}/logs`, {
    params: { period },
  });
  return res.data ? res.data : res.error;
}
