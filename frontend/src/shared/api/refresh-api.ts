import { axiosClient } from "./axios.client";

export async function refreshApi() {
  const res = await axiosClient.post("/auth/refresh");
  return res.data;
}
