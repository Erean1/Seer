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
    mode: "onBlur",
  });

  // Şifre eşleşmesini kontrol etmek için password alanını izliyoruz
  const password = watch("password");

  // Güçlü şifre validasyonu
  const validatePassword = (value: string) => {
    if (!value) {
      return "Password required.";
    }
    if (value.length < 8) {
      return "Password must be at least 8 characters long.";
    }
    if (value.length > 20) {
      return "Password must be at most 20 characters long.";
    }
    if (!/[a-z]/.test(value)) {
      return "Password must contain at least 1 lowercase letter.";
    }
    if (!/[A-Z]/.test(value)) {
      return "Password must contain at least 1 uppercase letter.";
    }
    if (!/[0-9]/.test(value)) {
      return "Password must contain at least 1 number.";
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
      return "Password must contain at least 1 symbol.";
    }
    return true;
  };

  // Confirm password validasyonu
  const validateConfirmPassword = (value: string) => {
    if (!value) {
      return "Confirm password required.";
    }
    if (value !== password) {
      return "Passwords doesn't match";
    }
    return true;
  };

  const onSubmit = async (data: IRegisterFormInputs) => {
    setErrorMessage("");

    try {
      const res: AxiosResponse = await registerRequest(data);

      if (res.status === 201) {
        navigate("/login", {
          state: { fromRegister: true },
        });
      } else if (res.status === 400) {
        setErrorMessage(res.data?.detail || "Invalid fields. Please check it.");
      } else if (res.status === 409) {
        setErrorMessage(
          res.data?.detail ||
            "This email address or username is already in use.",
        );
      } else {
        setErrorMessage(
          res.data?.detail || "The registration failed. Please try again.",
        );
      }
    } catch (error: any) {
      setErrorMessage("An error occurred. Please try again.");
    }
  };

  return (
    <div className="max-w-md w-full mx-auto p-6 bg-white rounded-lg shadow-md border border-gray-200">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
        Sign up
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
            Username
          </label>
          <input
            type="text"
            className={`w-full text-sm px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.username
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="username"
            {...register("username", {
              required: "username required.",
              minLength: {
                value: 3,
                message: "The username must be at least 3 characters long.",
              },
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
            Email
          </label>
          <input
            type="email"
            className={`w-full text-sm px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.email
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="example@email.com"
            {...register("email", {
              required: "Email required.",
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
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            className={`w-full text-sm px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.password
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="********"
            {...register("password", {
              required: "Password required.",
              validate: validatePassword,
            })}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-red-500">
              {errors.password.message}
            </p>
          )}
          {/* Şifre gereksinimleri */}
          {!errors.password && password && password.length > 0 && (
            <div className="mt-2 space-y-1">
              <p className="text-xs text-gray-500">Password must contain:</p>
              <ul className="text-xs space-y-0.5">
                <li
                  className={
                    password.length >= 8 ? "text-green-500" : "text-gray-400"
                  }
                >
                  {password.length >= 8 ? "✅" : "❌"} At least 8 characters
                </li>
                <li
                  className={
                    password.length <= 20 ? "text-green-500" : "text-gray-400"
                  }
                >
                  {password.length <= 20 ? "✅" : "❌"} At most 20 characters
                </li>
                <li
                  className={
                    /[a-z]/.test(password) ? "text-green-500" : "text-gray-400"
                  }
                >
                  {/[a-z]/.test(password) ? "✅" : "❌"} At least 1 lowercase
                  letter
                </li>
                <li
                  className={
                    /[A-Z]/.test(password) ? "text-green-500" : "text-gray-400"
                  }
                >
                  {/[A-Z]/.test(password) ? "✅" : "❌"} At least 1 uppercase
                  letter
                </li>
                <li
                  className={
                    /[0-9]/.test(password) ? "text-green-500" : "text-gray-400"
                  }
                >
                  {/[0-9]/.test(password) ? "✅" : "❌"} At least 1 number
                </li>
                <li
                  className={
                    /[!@#$%^&*(),.?":{}|<>]/.test(password)
                      ? "text-green-500"
                      : "text-gray-400"
                  }
                >
                  {/[!@#$%^&*(),.?":{}|<>]/.test(password) ? "✅" : "❌"} At
                  least 1 symbol
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* CONFIRM PASSWORD */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Confirm Password
          </label>
          <input
            type="password"
            className={`w-full text-sm px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.confirmPassword
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="********"
            {...register("confirmPassword", {
              required: "Confirm password required.",
              validate: validateConfirmPassword,
            })}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-red-500">
              {errors.confirmPassword.message}
            </p>
          )}
          {/* Şifre eşleşme durumu */}
          {!errors.confirmPassword && password && watch("confirmPassword") && (
            <p className="mt-1 text-xs text-green-500">✅ Passwords match</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone number
          </label>
          <input
            type="tel"
            className={`w-full text-sm px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.phone
                ? "border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:ring-blue-200"
            }`}
            placeholder="555 123 4567"
            {...register("phone", {
              required: "Phone required.",
              pattern: {
                value: /^[0-9+\-\s()]{10,}$/,
                message: "Please enter a vaild phone number",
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
          {isSubmitting ? "Saving..." : "Register"}
        </button>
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
