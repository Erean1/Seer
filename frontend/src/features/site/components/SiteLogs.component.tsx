import React, { useEffect, useState } from "react";
import { getSiteLogs } from "../api/get-site-logs";

interface SiteLog {
  id: string;
  status: string;
  statusCode: number;
  responseTime: number;
  message: string;
  createdAt: string;
}

interface SiteLogsProps {
  teamId: string;
  siteId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const SiteLogs: React.FC<SiteLogsProps> = ({
  teamId,
  siteId,
  isOpen,
  onClose,
}) => {
  const [logs, setLogs] = useState<SiteLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (isOpen && teamId && siteId) {
      loadLogs();
    }
  }, [isOpen, teamId, siteId]);

  const loadLogs = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await getSiteLogs(teamId, siteId);
      console.log("Site Logs Response:", response);

      if (response?.data && Array.isArray(response.data)) {
        setLogs(response.data);
      } else if (Array.isArray(response)) {
        setLogs(response);
      } else {
        setLogs([]);
      }
    } catch (error: any) {
      console.error("Failed to fetch site logs:", error);
      setError(error.message || "Loglar yüklenirken bir hata oluştu.");
    } finally {
      setIsLoading(false);
    }
  };

  // Status'e göre renk
  const getStatusColor = (status: string) => {
    if (status === "success" || status === "online") {
      return "bg-green-500/10 text-green-400";
    }
    if (status === "warning" || status === "pending") {
      return "bg-yellow-500/10 text-yellow-400";
    }
    if (status === "error" || status === "offline") {
      return "bg-red-500/10 text-red-400";
    }
    return "bg-gray-500/10 text-gray-400";
  };

  // Status Code'e göre renk
  const getStatusCodeColor = (code: number) => {
    if (code >= 200 && code < 300) return "text-green-400";
    if (code >= 300 && code < 400) return "text-yellow-400";
    if (code >= 400 && code < 500) return "text-orange-400";
    if (code >= 500) return "text-red-400";
    return "text-gray-400";
  };

  // Response time format
  const formatResponseTime = (ms: number) => {
    if (ms < 1000) return `${ms} ms`;
    return `${(ms / 1000).toFixed(2)} s`;
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-[#1a1a2e] rounded-2xl w-[900px] max-w-[95vw] max-h-[90vh] overflow-hidden border border-[#e94560] border-opacity-20 shadow-2xl shadow-black/50 animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Başlık */}
        <div className="sticky top-0 bg-[#1a1a2e] border-b border-white/5 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Site Logları</h2>
              <p className="text-gray-400 text-sm mt-1">
                {logs.length} log kaydı bulunuyor
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors duration-200"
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
          </div>
        </div>

        {/* İçerik */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {isLoading ? (
            // Yükleme Durumu
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-[#e94560] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-400 text-sm">Loglar yükleniyor...</p>
              </div>
            </div>
          ) : error ? (
            // Hata Durumu
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
              <span className="text-2xl block mb-2">❌</span>
              <p className="text-red-400 text-sm">{error}</p>
              <button
                onClick={loadLogs}
                className="mt-4 px-4 py-2 bg-[#e94560] text-white rounded-lg text-sm font-medium hover:bg-[#ff6b6b] transition-colors duration-200"
              >
                Tekrar Dene
              </button>
            </div>
          ) : logs.length === 0 ? (
            // Boş Durum
            <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
              <span className="text-6xl block mb-4">📋</span>
              <h3 className="text-white text-lg font-semibold mb-2">
                Henüz Log Yok
              </h3>
              <p className="text-gray-400 text-sm">
                Bu site için henüz hiç log kaydı bulunmuyor.
              </p>
            </div>
          ) : (
            // Log Listesi
            <div className="space-y-3">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="bg-[#16213e] rounded-xl border border-white/5 p-4 hover:border-[#e94560]/30 transition-all duration-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* Status ve Mesaj */}
                      <div className="flex items-center gap-3 mb-2">
                        <span
                          className={`px-3 py-1 text-xs rounded-full font-medium ${getStatusColor(
                            log.status,
                          )}`}
                        >
                          {log.status}
                        </span>
                        <span
                          className={`text-sm font-mono font-semibold ${getStatusCodeColor(
                            log.statusCode,
                          )}`}
                        >
                          {log.statusCode}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatResponseTime(log.responseTime)}
                        </span>
                      </div>

                      {/* Mesaj */}
                      <p className="text-gray-300 text-sm ml-1">
                        {log.message || "Herhangi bir mesaj yok"}
                      </p>
                    </div>

                    {/* Tarih */}
                    <div className="text-right ml-4 flex-shrink-0">
                      <p className="text-xs text-gray-500">
                        {new Date(log.createdAt).toLocaleDateString("tr-TR")}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(log.createdAt).toLocaleTimeString("tr-TR")}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Animasyonlar */}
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
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.25s ease-out;
        }
      `}</style>
    </div>
  );
};

export default SiteLogs;
