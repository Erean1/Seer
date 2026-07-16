import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { getResetOtp } from "../api/get-reset-otp";
import { resetPassword } from "../api/reset-password";

interface ForgotPasswordFormData {
  email: string;
  resetOtp: string;
  password: string;
  confirmPassword: string;
}

export const ForgotPassword = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState("");
  const [step, setStep] = useState<"email" | "reset">("email");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setError,
    clearErrors,
    watch,
  } = useForm<ForgotPasswordFormData>({
    defaultValues: {
      email: "",
      resetOtp: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const emailValue = watch("email");
  const passwordValue = watch("password");
  const confirmPasswordValue = watch("confirmPassword");
  const resetOtpValue = watch("resetOtp");

  // Email Validasyonu
  const validateEmail = (value: string) => {
    if (!value) {
      return "E-posta adresi gereklidir";
    }
    if (!value.includes("@") || !value.includes(".")) {
      return "Geçerli bir e-posta adresi giriniz";
    }
    return true;
  };

  // Şifre Validasyonu
  const validatePassword = (value: string) => {
    if (!value) {
      return "Şifre gereklidir";
    }
    if (value.length < 6) {
      return "Şifre en az 6 karakter olmalıdır";
    }
    return true;
  };

  // Şifre Onay Validasyonu
  const validateConfirmPassword = (value: string) => {
    if (!value) {
      return "Şifre onayı gereklidir";
    }
    if (value !== watch("password")) {
      return "Şifreler eşleşmiyor";
    }
    return true;
  };

  // OTP Validasyonu
  const validateOtp = (value: string) => {
    if (!value) {
      return "Doğrulama kodu gereklidir";
    }
    if (!/^\d{4}$/.test(value)) {
      return "4 haneli bir doğrulama kodu giriniz";
    }
    return true;
  };

  // Email Gönderme
  const onSubmitEmail = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    setServerError("");
    clearErrors();

    try {
      const res = await getResetOtp(data.email);
      if (res.status === 404 || res.status === 500 || res.status === 429) {
        setServerError(res.detail);
        return;
      }
      setIsSuccess(true);
      setStep("reset");
    } catch (error: any) {
      setServerError(
        error.message || "Bir hata oluştu. Lütfen tekrar deneyin.",
      );
      setError("root", {
        message: error.message || "Bir hata oluştu. Lütfen tekrar deneyin.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Şifre Sıfırlama
  const onSubmitReset = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    setServerError("");
    clearErrors();

    try {
      const res = await resetPassword(data);
      navigate("/login");
    } catch (error: any) {
      setServerError(
        error.message || "Şifre sıfırlama başarısız. Lütfen tekrar deneyin.",
      );
      setError("root", {
        message:
          error.message || "Şifre sıfırlama başarısız. Lütfen tekrar deneyin.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center p-4">
      {/* Arka Plan Efekti */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0f3460]/20 via-[#16213e]/50 to-[#1a1a2e]/80"></div>

      {/* Ana Kart */}
      <div className="relative w-full max-w-md">
        {/* Üstteki Dekoratif Çizgi */}
        <div className="absolute -top-1 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#e94560] to-transparent rounded-full"></div>

        <div className="bg-[#1a1a2e] rounded-2xl border border-[#e94560] border-opacity-20 shadow-2xl shadow-black/50 p-8">
          {/* Başlık */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#e94560]/20 to-[#ff6b6b]/20 flex items-center justify-center border-2 border-[#e94560]/30">
                <span className="text-4xl">
                  {step === "email" ? "🔑" : "🔐"}
                </span>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              {step === "email" ? "Şifre Sıfırlama" : "Yeni Şifre Oluştur"}
            </h1>
            <p className="text-gray-400 text-sm">
              {step === "email"
                ? "Kayıtlı e-posta adresinize şifre sıfırlama bağlantısı göndereceğiz."
                : "E-posta adresinize gönderilen kodu ve yeni şifrenizi girin."}
            </p>
          </div>

          {/* Genel Hata Mesajı */}
          {serverError && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-center animate-slideDown">
              <div className="flex items-center justify-center gap-2">
                <span className="text-xl">❌</span>
                <span className="text-red-400 text-sm">{serverError}</span>
              </div>
            </div>
          )}

          {/* Form - Email Adımı */}
          {step === "email" && (
            <form onSubmit={handleSubmit(onSubmitEmail)} className="space-y-6">
              {/* Email Alanı */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  E-posta Adresi
                  <span className="text-[#e94560] ml-1">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <span className="text-lg">📧</span>
                  </div>
                  <input
                    id="email"
                    type="email"
                    placeholder="ornek@email.com"
                    disabled={isLoading}
                    className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                      ${
                        errors.email
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                          : emailValue && !errors.email
                            ? "border-green-500 focus:border-green-500 focus:ring-green-500/20"
                            : "border-white/10 focus:border-[#e94560] focus:ring-[#e94560]/20"
                      }`}
                    {...register("email", {
                      required: "E-posta adresi gereklidir",
                      validate: validateEmail,
                    })}
                  />
                  {emailValue && !errors.email && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400">
                      <span className="text-lg">✓</span>
                    </div>
                  )}
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-red-400 flex items-center gap-1 animate-slideDown">
                    <span>⚠️</span>
                    {errors.email.message}
                  </p>
                )}
                {!errors.email && (
                  <p className="mt-1 text-xs text-gray-500">
                    Kayıtlı e-posta adresinizi girin.
                  </p>
                )}
              </div>

              {/* Gönder Butonu */}
              <button
                type="submit"
                disabled={isLoading || isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl font-semibold transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-[#e94560]/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none flex items-center justify-center gap-2"
              >
                {isLoading || isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Gönderiliyor...
                  </>
                ) : (
                  <>
                    <span>🔑</span>
                    Şifre Sıfırlama Bağlantısı Gönder
                  </>
                )}
              </button>

              {/* Alt Kısım - Girişe Dön Linki */}
              <div className="mt-4 text-center">
                <button
                  onClick={() => navigate("/login")}
                  className="text-gray-400 hover:text-white text-sm transition-colors duration-200 flex items-center justify-center gap-1 group"
                >
                  <span className="group-hover:-translate-x-1 transition-transform duration-200">
                    ←
                  </span>
                  Giriş sayfasına dön
                </button>
              </div>
            </form>
          )}

          {/* Form - Şifre Sıfırlama Adımı */}
          {step === "reset" && (
            <form onSubmit={handleSubmit(onSubmitReset)} className="space-y-6">
              {/* OTP Alanı */}
              <div>
                <label
                  htmlFor="resetOtp"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Doğrulama Kodu
                  <span className="text-[#e94560] ml-1">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <span className="text-lg">🔢</span>
                  </div>
                  <input
                    id="resetOtp"
                    type="text"
                    placeholder="123456"
                    maxLength={6}
                    disabled={isLoading}
                    className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                      ${
                        errors.resetOtp
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                          : resetOtpValue && !errors.resetOtp
                            ? "border-green-500 focus:border-green-500 focus:ring-green-500/20"
                            : "border-white/10 focus:border-[#e94560] focus:ring-[#e94560]/20"
                      }`}
                    {...register("resetOtp", {
                      required: "Doğrulama kodu gereklidir",
                      validate: validateOtp,
                    })}
                  />
                  {resetOtpValue && !errors.resetOtp && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400">
                      <span className="text-lg">✓</span>
                    </div>
                  )}
                </div>
                {errors.resetOtp && (
                  <p className="mt-1 text-xs text-red-400 flex items-center gap-1 animate-slideDown">
                    <span>⚠️</span>
                    {errors.resetOtp.message}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  E-posta adresinize gönderilen 6 haneli kodu girin.
                </p>
              </div>

              {/* Yeni Şifre Alanı */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Yeni Şifre
                  <span className="text-[#e94560] ml-1">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <span className="text-lg">🔒</span>
                  </div>
                  <input
                    id="password"
                    type="password"
                    placeholder="Yeni şifreniz"
                    disabled={isLoading}
                    className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                      ${
                        errors.password
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                          : passwordValue && !errors.password
                            ? "border-green-500 focus:border-green-500 focus:ring-green-500/20"
                            : "border-white/10 focus:border-[#e94560] focus:ring-[#e94560]/20"
                      }`}
                    {...register("password", {
                      required: "Şifre gereklidir",
                      validate: validatePassword,
                    })}
                  />
                  {passwordValue && !errors.password && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400">
                      <span className="text-lg">✓</span>
                    </div>
                  )}
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-400 flex items-center gap-1 animate-slideDown">
                    <span>⚠️</span>
                    {errors.password.message}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Şifreniz en az 6 karakter olmalıdır.
                </p>
              </div>

              {/* Şifre Onay Alanı */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Şifreyi Onayla
                  <span className="text-[#e94560] ml-1">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <span className="text-lg">🔐</span>
                  </div>
                  <input
                    id="confirmPassword"
                    type="password"
                    placeholder="Şifrenizi tekrar girin"
                    disabled={isLoading}
                    className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                      ${
                        errors.confirmPassword
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                          : confirmPasswordValue &&
                              !errors.confirmPassword &&
                              passwordValue === confirmPasswordValue
                            ? "border-green-500 focus:border-green-500 focus:ring-green-500/20"
                            : "border-white/10 focus:border-[#e94560] focus:ring-[#e94560]/20"
                      }`}
                    {...register("confirmPassword", {
                      required: "Şifre onayı gereklidir",
                      validate: validateConfirmPassword,
                    })}
                  />
                  {confirmPasswordValue &&
                    !errors.confirmPassword &&
                    passwordValue === confirmPasswordValue && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400">
                        <span className="text-lg">✓</span>
                      </div>
                    )}
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-400 flex items-center gap-1 animate-slideDown">
                    <span>⚠️</span>
                    {errors.confirmPassword.message}
                  </p>
                )}
                {!errors.confirmPassword &&
                  confirmPasswordValue &&
                  passwordValue !== confirmPasswordValue && (
                    <p className="mt-1 text-xs text-red-400 flex items-center gap-1 animate-slideDown">
                      <span>⚠️</span>
                      Şifreler eşleşmiyor
                    </p>
                  )}
              </div>

              {/* Butonlar */}
              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={isLoading || isSubmitting}
                  className="w-full py-3 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl font-semibold transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-[#e94560]/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none flex items-center justify-center gap-2"
                >
                  {isLoading || isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Şifre Sıfırlanıyor...
                    </>
                  ) : (
                    <>
                      <span>🔐</span>
                      Şifreyi Sıfırla
                    </>
                  )}
                </button>

                {/* Geri Butonu */}
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setServerError("");
                  }}
                  className="w-full py-3 bg-white/5 border border-white/10 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/10 hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                  <span>←</span>
                  Geri Dön
                </button>
              </div>
            </form>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <p className="text-gray-500 text-xs">
              <span className="text-[#e94560]">Seer</span> ile sistemlerinizi
              güvende tutun 🚀
            </p>
          </div>
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ForgotPassword;
