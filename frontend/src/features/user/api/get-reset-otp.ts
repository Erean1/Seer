import { axiosClient } from "../../../shared/api/axios.client";

export async function getResetOtp(email: string) {
  const res = await axiosClient.post("/user/sendPasswordResetOtp", {
    email: email,
  });
  return res.data ? res.data : res.error;
}
