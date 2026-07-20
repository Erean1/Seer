import { axiosClient } from "../../../shared/api/axios.client";

interface ForgotPasswordFormData {
  email: string;
  resetOtp: string;
  password: string;
  confirmPassword: string;
}

export async function resetPassword(data: ForgotPasswordFormData) {
  const res = await axiosClient.post("/user/resetPassword", data);
  return res.data;
}
