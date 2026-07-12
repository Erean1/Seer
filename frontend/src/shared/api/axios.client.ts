import axios from "axios";

export const axiosClient = axios.create({
  baseURL: "http://localhost:3000/api/v1/",
  timeout: 5000,
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // 1. Hatayı burada konsola basıyoruz (Böylece "response gelmiyor" sorunun çözülür)
    console.log(
      "Interceptor'da Yakalanan Sunucu Yanıtı:",
      error.response?.data,
    );

    // 2. Kullanıcıya mesaj gösteriyoruz
    alert(error.response?.data?.message || "Bir hata oluştu");

    // CRITICAL: Promise.reject yerine boş bir obje veya hata datasını dönüyoruz
    // Böylece zincir kırılmaz, onSubmit fonksiyonun çökmeden çalışmaya devam eder.
    return { data: null, error: error.response?.data };
  },
);
