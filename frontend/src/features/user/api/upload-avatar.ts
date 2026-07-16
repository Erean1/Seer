import { axiosClient } from "../../../shared/api/axios.client";

export async function uploadAvatar(file) {
  console.log(file);
  const formData = new FormData();
  formData.append("avatar", file);
  const res = await axiosClient.post("/user/profile/upload-avatar", formData,{headers:{"Content-Type" : "multipart/form-data"}});
  console.log(res.data);
  return res.data;
}
