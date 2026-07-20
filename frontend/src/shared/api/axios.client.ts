import axios from "axios";

export const axiosClient = axios.create({
  baseURL: "http://localhost:3000/api/v1/",
  timeout: 5000,
  withCredentials: true,
});

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.log(
      "Interceptor'da Yakalanan Sunucu Yanıtı:",
      error.response?.data,
    );
    if (
      error.response?.data.status === 401 &&
      error.response?.data.instance !== "/api/v1/auth/login"
    ) {
      try {
        const res = await axios.post(
          "http://localhost:3000/api/v1/auth/refresh",
          {},
          {
            withCredentials: true,
          },
        );
        return axiosClient(error.config);
      } catch (error) {
        window.location.href = "/login";
      }
    }

    return { data: null, error: error.response?.data };
  },
);
