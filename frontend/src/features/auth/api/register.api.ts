import { axiosClient } from "../../../shared/api/axios.client";
import type { IRegisterFormInputs } from "../types/register-form.inputs";
export async function registerRequest(data: IRegisterFormInputs) {
  const res = await axiosClient.post("auth/register", data);
  return res.data ? res.data : res.error;
}
