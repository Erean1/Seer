import React, { useEffect, useState } from "react";
import { LoginForm } from "./components/login-form.component";
import { RegisterForm } from "./components/register-form.component";
import type { AuthView } from "./types/auth-option.types";
import { useLocation } from "react-router-dom";

export const AuthPage: React.FC = () => {
  const [view, setView] = useState<AuthView>("login");

  const location = useLocation();

  useEffect(() => {
    if (location.state?.forRegister) {
      setView("register")
    }
    if (location.state?.fromRegister) {
      setView("login");

      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Üst Logo veya Başlık Alanı */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-4">
        <h1 className="text-3xl font-extrabold text-gray-950 tracking-tight">
          Welcome to Seer
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Lütfen devam etmek için giriş yapın veya yeni bir hesap oluşturun.
        </p>
      </div>

      {/* Dinamik Form Alanı */}
      <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        {view === "login" ? <LoginForm /> : <RegisterForm />}
      </div>

      {/* Form Değiştirme Alt Linki */}
      <div className="mt-6 text-center">
        {view === "login" ? (
          <p className="text-sm text-gray-600">
            Henüz bir hesabınız yok mu?{" "}
            <button
              onClick={() => setView("register")}
              className="font-medium text-blue-600 hover:text-blue-500 transition duration-150 focus:outline-none"
            >
              Şimdi Kayıt Olun
            </button>
          </p>
        ) : (
          <p className="text-sm text-gray-600">
            Zaten üye misiniz?{" "}
            <button
              onClick={() => setView("login")}
              className="font-medium text-blue-600 hover:text-blue-500 transition duration-150 focus:outline-none"
            >
              Giriş Yapın
            </button>
          </p>
        )}
      </div>
    </div>
  );
};
