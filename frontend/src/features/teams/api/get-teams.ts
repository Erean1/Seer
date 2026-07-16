import { axiosClient } from "../../../shared/api/axios.client";

export async function getTeams() {
  const res = await axiosClient.get("/teams");
  return res.data ? res.data : res.error;
}
