import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { createSite } from "../api/create-site";
import type { siteData } from "../api/create-site";
import { useTeams } from "../../teams/context/team.context";
interface CreateSiteModalProps {
  teamId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface CreateSiteFormData {
  name: string;
  url: string;
  checkInterval: number;
}

const CHECK_INTERVAL_OPTIONS = [
  { label: "1 Minute", value: 60000 },
  { label: "5 Minutes", value: 300000 },
  { label: "10 Minutes", value: 600000 },
  { label: "20 Minutes", value: 1200000 },
  { label: "30 Minutes", value: 1800000 },
  { label: "1 Hour", value: 3600000 },
  { label: "3 Hours", value: 10800000 },
];

export const CreateSiteModal: React.FC<CreateSiteModalProps> = ({
  teamId,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>("");
  const { currentTeam } = useTeams();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting: isFormSubmitting },
    reset,
    watch,
  } = useForm<CreateSiteFormData>({
    defaultValues: {
      name: "",
      url: "",
      checkInterval: 60000, // 1 minute default
    },
    mode: "onChange",
  });

  const nameValue = watch("name");
  const urlValue = watch("url");

  // URL validasyonu
  const validateUrl = (value: string) => {
    if (!value) {
      return "URL is required.";
    }
    // URL formatı kontrolü (http:// veya https:// olmadan da çalışır)
    const urlPattern =
      /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
    if (!urlPattern.test(value)) {
      return "Please enter a valid URL (e.g., example.com).";
    }
    return true;
  };

  const onSubmit = async (data: CreateSiteFormData) => {
    setIsSubmitting(true);
    setError("");

    try {
      // URL'yi formatla (http:// veya https:// yoksa ekle)
      let formattedUrl = data.url.trim();
      if (
        !formattedUrl.startsWith("http://") &&
        !formattedUrl.startsWith("https://")
      ) {
        formattedUrl = `https://${formattedUrl}`;
      }

      const siteData: siteData = {
        name: data.name.trim(),
        url: formattedUrl,
        checkInterval: Number(data.checkInterval),
      };

      const response = await createSite(teamId, siteData);

      if (response?.success === true || response?.status === 201) {
        if (currentTeam) currentTeam.teamSitesCount += 1;
        reset();
        onSuccess();
        onClose();
      } else {
        setError(
          response?.detail ||
            response?.message ||
            "Failed to create site. Please try again.",
        );
      }
    } catch (error: any) {
      console.error("Error creating site:", error);
      setError(error.message || "Failed to create site. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
      onClick={handleClose}
    >
      <div
        className="bg-[#1a1a2e] rounded-2xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-y-auto border border-[#e94560]/30 shadow-2xl shadow-black/50 animate-scaleIn p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 rounded-full bg-[#e94560]/20 flex items-center justify-center border-2 border-[#e94560]/30">
            <span className="text-4xl">🌐</span>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white text-center mb-2">
          Create Site
        </h2>
        <p className="text-gray-400 text-center mb-6">
          Add a new site to monitor.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
            <span className="text-red-400 text-sm">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Site Name */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-300 mb-2"
            >
              Site Name
              <span className="text-[#e94560] ml-1">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <span className="text-lg">📝</span>
              </div>
              <input
                id="name"
                type="text"
                placeholder="My Awesome Site"
                disabled={isSubmitting}
                className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                  ${
                    errors.name
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : nameValue && !errors.name
                        ? "border-green-500 focus:border-green-500 focus:ring-green-500/20"
                        : "border-white/10 focus:border-[#e94560] focus:ring-[#e94560]/20"
                  }`}
                {...register("name", {
                  required: "Site name is required.",
                  minLength: {
                    value: 3,
                    message: "Site name must be at least 3 characters.",
                  },
                  maxLength: {
                    value: 100,
                    message: "Site name must be at most 100 characters.",
                  },
                })}
              />
              {nameValue && !errors.name && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400">
                  <span className="text-lg">✓</span>
                </div>
              )}
            </div>
            {errors.name && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1 animate-slideDown">
                <span>⚠️</span>
                {errors.name.message}
              </p>
            )}
            {!errors.name && (
              <p className="mt-1 text-xs text-gray-500">3-100 characters.</p>
            )}
          </div>

          {/* URL */}
          <div>
            <label
              htmlFor="url"
              className="block text-sm font-medium text-gray-300 mb-2"
            >
              URL
              <span className="text-[#e94560] ml-1">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <span className="text-lg">🔗</span>
              </div>
              <input
                id="url"
                type="text"
                placeholder="example.com"
                disabled={isSubmitting}
                className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                  ${
                    errors.url
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : urlValue && !errors.url
                        ? "border-green-500 focus:border-green-500 focus:ring-green-500/20"
                        : "border-white/10 focus:border-[#e94560] focus:ring-[#e94560]/20"
                  }`}
                {...register("url", {
                  required: "URL is required.",
                  validate: validateUrl,
                })}
              />
              {urlValue && !errors.url && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400">
                  <span className="text-lg">✓</span>
                </div>
              )}
            </div>
            {errors.url && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1 animate-slideDown">
                <span>⚠️</span>
                {errors.url.message}
              </p>
            )}
            {!errors.url && (
              <p className="mt-1 text-xs text-gray-500">
                Enter URL without http:// (e.g., example.com)
              </p>
            )}
          </div>

          {/* Check Interval */}
          <div>
            <label
              htmlFor="checkInterval"
              className="block text-sm font-medium text-gray-300 mb-2"
            >
              Check Interval
              <span className="text-[#e94560] ml-1">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <span className="text-lg">⏱️</span>
              </div>
              <select
                id="checkInterval"
                disabled={isSubmitting}
                className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed appearance-none
                  ${
                    errors.checkInterval
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-white/10 focus:border-[#e94560] focus:ring-[#e94560]/20"
                  }`}
                {...register("checkInterval", {
                  required: "Check interval is required.",
                })}
              >
                {CHECK_INTERVAL_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-[#1a1a2e]"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
            {errors.checkInterval && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1 animate-slideDown">
                <span>⚠️</span>
                {errors.checkInterval.message}
              </p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              How often the site should be checked.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-3">
            <button
              type="submit"
              disabled={isSubmitting || isFormSubmitting}
              className="flex-1 py-3 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl font-semibold transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-[#e94560]/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting || isFormSubmitting ? (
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
                  Creating...
                </>
              ) : (
                <>
                  <span>🚀</span>
                  Create Site
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="flex-1 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/10 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors duration-200"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </form>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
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
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.25s ease-out;
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default CreateSiteModal;
