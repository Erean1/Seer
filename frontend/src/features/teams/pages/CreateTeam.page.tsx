import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { createTeam } from "../api/create-team";

interface CreateTeamFormData {
  teamName: string;
}

export const CreateTeamPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<CreateTeamFormData>({
    defaultValues: {
      teamName: "",
    },
    mode: "onChange",
  });

  const teamNameValue = watch("teamName");

  // Validasyon fonksiyonu
  const validateTeamName = (value: string) => {
    if (!value) {
      return "Takım adı gereklidir";
    }
    if (value.length < 3) {
      return "Takım adı en az 3 karakter olmalıdır";
    }
    if (value.length > 50) {
      return "Takım adı en fazla 50 karakter olmalıdır";
    }
    if (!/^[a-zA-Z0-9ğüşıöçĞÜŞİÖÇ ]+$/.test(value)) {
      return "Takım adı özel karakter içeremez";
    }
    return true;
  };

  const onSubmit = async (data: CreateTeamFormData) => {
    setIsLoading(true);
    setServerError("");

    try {
      const response = await createTeam(data);

      if (response.status === 201 || response.status === 200) {
        // Başarılı olduğunda TeamListPage'e yönlendir
        navigate("/my-teams");
      } else if (response.status === 400) {
        setServerError(
          response.data?.detail || "Geçersiz takım adı. Lütfen kontrol edin.",
        );
      } else if (response.status === 409) {
        setServerError(
          response.data?.detail || "Bu takım adı zaten kullanılıyor.",
        );
      } else {
        setServerError(
          response.data?.detail || "Takım oluşturulurken bir hata oluştu.",
        );
      }
    } catch (error: any) {
      if (error.response?.status === 400) {
        setServerError(
          error.response?.data?.detail ||
            "Geçersiz takım adı. Lütfen kontrol edin.",
        );
      } else if (error.response?.status === 409) {
        setServerError(
          error.response?.data?.detail || "Bu takım adı zaten kullanılıyor.",
        );
      } else {
        setServerError(
          error.message || "Takım oluşturulurken bir hata oluştu.",
        );
      }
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
                <span className="text-4xl">🏗️</span>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              Yeni Takım Oluştur
            </h1>
            <p className="text-gray-400 text-sm">
              Takımınıza bir isim verin ve oluşturmaya başlayın.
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

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Takım Adı Alanı */}
            <div>
              <label
                htmlFor="teamName"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                Takım Adı
                <span className="text-[#e94560] ml-1">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <span className="text-lg">👥</span>
                </div>
                <input
                  id="teamName"
                  type="text"
                  placeholder="Takımınızın adını girin"
                  disabled={isLoading}
                  className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                    ${
                      errors.teamName
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                        : teamNameValue && !errors.teamName
                          ? "border-green-500 focus:border-green-500 focus:ring-green-500/20"
                          : "border-white/10 focus:border-[#e94560] focus:ring-[#e94560]/20"
                    }`}
                  {...register("teamName", {
                    required: "Takım adı gereklidir",
                    validate: validateTeamName,
                  })}
                />
                {/* Validasyon başarılı olduğunda onay işareti */}
                {teamNameValue && !errors.teamName && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400">
                    <span className="text-lg">✓</span>
                  </div>
                )}
              </div>
              {/* Validasyon Hatası */}
              {errors.teamName && (
                <p className="mt-1 text-xs text-red-400 flex items-center gap-1 animate-slideDown">
                  <span>⚠️</span>
                  {errors.teamName.message}
                </p>
              )}
              {!errors.teamName && (
                <p className="mt-1 text-xs text-gray-500">
                  3-50 karakter arası, özel karakter içermez.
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
                  Oluşturuluyor...
                </>
              ) : (
                <>
                  <span>🚀</span>
                  Takım Oluştur
                </>
              )}
            </button>

            {/* İptal Butonu */}
            <button
              type="button"
              onClick={() => navigate("/teams")}
              className="w-full py-3 bg-white/5 border border-white/10 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/10 hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              <span>←</span>
              İptal Et
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <p className="text-gray-500 text-xs">
              <span className="text-[#e94560]">Seer</span> ile takımlarınızı
              yönetin 🚀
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

export default CreateTeamPage;
