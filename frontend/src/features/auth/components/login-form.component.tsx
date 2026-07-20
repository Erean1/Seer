import React, { useState } from "react";
import { useForm } from "react-hook-form";
import type { ILoginFormInputs } from "../types/login-form.inputs";
import { loginRequest } from "../api/login.api";
import { useAuth } from "../context/auth.context";
import { useNavigate } from "react-router-dom";

export const LoginForm: React.FC = () => {
  const { saveUser } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string>("");
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ILoginFormInputs>({
    mode: "onTouched",
  });

  const onSubmit = async (data: ILoginFormInputs) => {
    setErrorMessage(""); // Önceki hatayı temizle
    try {
      const res = await loginRequest(data);

      if (res.status === 401) {
        // 400 hatası durumunda errorMessage'i güncelle
        setErrorMessage(
          res.detail || "Invalid email or password. Please try again.",
        );
        return;
      }

      if (res.success === true) {
        saveUser(res.data.user);
        navigate("/");
      }
    } catch (error: unknown) {
      setErrorMessage("The login attempt failed");
    }
  };

  return (
    <div className="max-w-md w-full mx-auto p-6 bg-white rounded-lg shadow-md border border-gray-200">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
        Sign in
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

        {/* EMAIL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.email
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="example@email.com"
            {...register("email", {
              required: "E-posta adresi zorunludur.",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Invalid email format",
              },
            })}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
          )}
        </div>

        {/* PASSWORD */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <a
              href="/forgot-password"
              className="text-xs text-blue-600 hover:underline"
            >
              Forgot Password
            </a>
          </div>
          <input
            type="password"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.password
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="••••••••"
            {...register("password", {
              required: "Password required",
              minLength: {
                value: 8,
                message: "The password must be at least 8 characters long.",
              },
            })}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-red-500">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition duration-200 disabled:bg-blue-400 mt-2"
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
