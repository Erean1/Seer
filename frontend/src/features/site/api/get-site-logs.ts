import { axiosClient } from "../../../shared/api/axios.client";

export async function getSiteLogs(
  teamId: string,
  siteId: string,
  period: string,
) {
  period = "24h";
  const res = await axiosClient.get(`teams/${teamId}/sites/${siteId}/logs`, {
    params: { period     },
  });
  console.log(res.data);
  return res.data ? res.data : res.error;
}
