import React, { useState } from "react";
import { useForm } from "react-hook-form";
import type { IRegisterFormInputs } from "../types/register-form.inputs";
import { registerRequest } from "../api/register.api";
import type { AxiosResponse } from "axios";
import { useNavigate } from "react-router-dom";

export const RegisterForm: React.FC = () => {
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState<string>("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<IRegisterFormInputs>({
    mode: "onTouched",
  });

  // Şifre eşleşmesini kontrol etmek için password alanını izliyoruz
  const password = watch("password");

  const onSubmit = async (data: IRegisterFormInputs) => {
    setErrorMessage(""); // Önceki hatayı temizle

    try {
      const res: AxiosResponse = await registerRequest(data);

      if (res.status === 201) {
        navigate("/login", {
          state: { fromRegister: true },
        });
      } else if (res.status === 401) {
        // 401 hatası durumunda errorMessage'i güncelle
        setErrorMessage(
          res.data?.detail || "Yetkisiz erişim. Lütfen tekrar deneyin.",
        );
      } else if (res.status === 400) {
        setErrorMessage(
          res.data?.detail || "Geçersiz bilgiler. Lütfen kontrol edin.",
        );
      } else if (res.status === 409) {
        setErrorMessage(
          res.data?.detail ||
            "Bu e-posta veya kullanıcı adı zaten kullanılıyor.",
        );
      } else {
        setErrorMessage(
          res.data?.detail || "Kayıt işlemi başarısız. Lütfen tekrar deneyin.",
        );
      }
    } catch (error: any) {
      // Axios hatası yakalama
      if (error.response?.status === 401) {
        setErrorMessage(
          error.response?.data?.detail ||
            "Yetkisiz erişim. Lütfen tekrar deneyin.",
        );
      } else if (error.response?.status === 400) {
        setErrorMessage(
          error.response?.data?.detail ||
            "Geçersiz bilgiler. Lütfen kontrol edin.",
        );
      } else if (error.response?.status === 409) {
        setErrorMessage(
          error.response?.data?.detail ||
            "Bu e-posta veya kullanıcı adı zaten kullanılıyor.",
        );
      } else {
        setErrorMessage(
          error.message || "Bir hata oluştu. Lütfen tekrar deneyin.",
        );
      }
    }
  };

  return (
    <div className="max-w-md w-full mx-auto p-6 bg-white rounded-lg shadow-md border border-gray-200">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
        Kayıt Ol
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* HATA MESAJI */}
        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm animate-shake">
            <div className="flex items-center gap-2">
              <span className="text-lg">❌</span>
              <span>{errorMessage}</span>
            </div>
          </div>
        )}

        {/* USERNAME */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Kullanıcı Adı
          </label>
          <input
            type="text"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.username
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="kullanici_adi"
            {...register("username", {
              required: "Kullanıcı adı zorunludur.",
              minLength: { value: 3, message: "En az 3 karakter olmalıdır." },
            })}
          />
          {errors.username && (
            <p className="mt-1 text-xs text-red-500">
              {errors.username.message}
            </p>
          )}
        </div>

        {/* EMAIL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            E-posta
          </label>
          <input
            type="email"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.email
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="ornek@eposta.com"
            {...register("email", {
              required: "E-posta adresi zorunludur.",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Geçersiz e-posta adresi.",
              },
            })}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
          )}
        </div>

        {/* PASSWORD */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Şifre
          </label>
          <input
            type="password"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.password
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="••••••••"
            {...register("password", {
              required: "Şifre zorunludur.",
              minLength: {
                value: 6,
                message: "Şifre en az 6 karakter olmalıdır.",
              },
            })}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-red-500">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* CONFIRM PASSWORD */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Şifre Tekrarı
          </label>
          <input
            type="password"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.confirmPassword
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="••••••••"
            {...register("confirmPassword", {
              required: "Şifre tekrarı zorunludur.",
              validate: (value) =>
                value === password || "Şifreler birbiriyle eşleşmiyor.",
            })}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-red-500">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Telefon Numarası
          </label>
          <input
            type="tel"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.phone
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="+90 555 123 4567"
            {...register("phone", {
              required: "Telefon numarası zorunludur.",
              pattern: {
                value: /^[0-9+\-\s()]{10,}$/,
                message: "Geçerli bir telefon numarası giriniz.",
              },
            })}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>
          )}
        </div>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition duration-200 disabled:bg-blue-400"
        >
          {isSubmitting ? "Kaydediliyor..." : "Kayıt Ol"}
        </button>

        {/* Zaten hesabı var mı? */}
        <div className="text-center mt-4">
          <p className="text-sm text-gray-600">
            Zaten hesabınız var mı?{" "}
            <a
              href="/login"
              className="text-blue-600 hover:underline font-medium"
            >
              Giriş Yap
            </a>
          </p>
        </div>
      </form>

      {/* Animasyon CSS */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default RegisterForm;
