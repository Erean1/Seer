import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { updateTeam } from "../api/update-team";

interface UpdateTeamFormProps {
  teamId: string;
  currentData: {
    teamName: string;
  };
  onSuccess: () => void;
  onCancel: () => void;
}

interface UpdateTeamFormData {
  teamName: string;
}

export const UpdateTeamForm: React.FC<UpdateTeamFormProps> = ({
  teamId,
  currentData,
  onSuccess,
  onCancel,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<UpdateTeamFormData>({
    defaultValues: {
      teamName: currentData.teamName,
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

  const onSubmit = async (data: UpdateTeamFormData) => {
    setIsLoading(true);
    setServerError("");

    try {
      const response = await updateTeam(teamId, data);

      if (response.status === 200 || response.status === 201) {
        onSuccess();
      } else if (response.status === 400) {
        setServerError(
          response.data?.detail || "Geçersiz bilgiler. Lütfen kontrol edin.",
        );
      } else if (response.status === 404) {
        setServerError("Takım bulunamadı.");
      } else if (response.status === 409) {
        setServerError(
          response.data?.detail || "Bu takım adı zaten kullanılıyor.",
        );
      } else {
        setServerError(
          response.data?.detail || "Takım güncellenirken bir hata oluştu.",
        );
      }
    } catch (error: any) {
      if (error.response?.status === 400) {
        setServerError(
          error.response?.data?.detail ||
            "Geçersiz bilgiler. Lütfen kontrol edin.",
        );
      } else if (error.response?.status === 404) {
        setServerError("Takım bulunamadı.");
      } else if (error.response?.status === 409) {
        setServerError(
          error.response?.data?.detail || "Bu takım adı zaten kullanılıyor.",
        );
      } else {
        setServerError(
          error.message || "Takım güncellenirken bir hata oluştu.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Hata Mesajı */}
      {serverError && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center animate-slideDown">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xl">❌</span>
            <span className="text-red-400 text-sm">{serverError}</span>
          </div>
        </div>
      )}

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
          {teamNameValue && !errors.teamName && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400">
              <span className="text-lg">✓</span>
            </div>
          )}
        </div>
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

      {/* Butonlar */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isLoading || isSubmitting}
          className="flex-1 py-3 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl font-semibold transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-[#e94560]/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
              Güncelleniyor...
            </>
          ) : (
            <>
              <span>💾</span>
              Güncelle
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/10"
        >
          İptal
        </button>
      </div>

      {/* Animasyonlar */}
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
    </form>
  );
};

export default UpdateTeamForm;
