import { axiosClient } from "../../../shared/api/axios.client";

export async function createTeam(data: { teamName: string }) {
  const res = await axiosClient.post("/teams", data);
  return res.data ? res.data : res.error;
}
