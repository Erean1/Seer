import { axiosClient } from "../../../shared/api/axios.client";

export async function uploadAvatar(file) {
  const formData = new FormData();
  formData.append("avatar", file);
  const res = await axiosClient.post("/user/profile/upload-avatar", formData,{headers:{"Content-Type" : "multipart/form-data"}});
  return res.data;
}
