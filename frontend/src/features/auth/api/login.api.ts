import { axiosClient } from "../../../shared/api/axios.client";
import type { ILoginFormInputs } from "../types/login-form.inputs";
export async function loginRequest(data: ILoginFormInputs) {
  const res = await axiosClient.post("auth/login", data);
  console.log(res.request);
  return res.data;
}
