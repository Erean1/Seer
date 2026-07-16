import { axiosClient } from "../../../shared/api/axios.client";
export async function logoutRequest() {
  const res = await axiosClient.post("auth/logout");
  return res.data ? res.data : res.error;
}
