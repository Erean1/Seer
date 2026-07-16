import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getSite } from "../api/get-site";
import SiteLogs from "../components/SiteLogs.component";

interface SiteDetail {
  id: string;
  name: string;
  team_id: string;
  url: string;
  checkInterval: number;
  isActive: boolean;
  timeout: number;
  createdAt: string;
  updatedAt: string;
}

export const SiteDetailPage = () => {
  const { teamId, siteId } = useParams<{ teamId: string; siteId: string }>();
  const navigate = useNavigate();
  const [site, setSite] = useState<SiteDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      if (!teamId || !siteId) {
        setError("Site ID bulunamadı.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const response = await getSite(teamId, siteId);
        console.log("Site Detail Response:", response);

        if (response?.data) {
          setSite(response.data);
        } else {
          setError("Site bilgileri alınamadı.");
        }
      } catch (error: any) {
        console.error("Failed to fetch site details:", error);
        if (error.response?.status === 404) {
          setError("Site bulunamadı.");
        } else {
          setError(
            error.message || "Site detayları yüklenirken bir hata oluştu.",
          );
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [teamId, siteId]);

  // Yükleme durumu
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#e94560] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 text-sm">Site detayları yükleniyor...</p>
        </div>
      </div>
    );
  }

  // Hata durumu
  if (error || !site) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center p-4">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 max-w-md w-full text-center">
          <span className="text-4xl block mb-3">❌</span>
          <p className="text-red-400 text-sm">{error || "Site bulunamadı."}</p>
          <button
            onClick={() => navigate(`/teams/${teamId}`)}
            className="mt-4 px-6 py-2 bg-[#e94560] text-white rounded-lg text-sm font-medium hover:bg-[#ff6b6b] transition-colors duration-200"
          >
            Takım Detayına Dön
          </button>
        </div>
      </div>
    );
  }

  // Durum rengi
  const getStatusColor = (isActive: boolean) => {
    return isActive
      ? "bg-green-500/10 text-green-400"
      : "bg-red-500/10 text-red-400";
  };

  const getStatusText = (isActive: boolean) => {
    return isActive ? "Aktif" : "Pasif";
  };

  // Check interval format
  const formatCheckInterval = (ms: number) => {
    if (ms < 60000) {
      return `${ms / 1000} saniye`;
    }
    if (ms < 3600000) {
      return `${ms / 60000} dakika`;
    }
    return `${ms / 3600000} saat`;
  };

  return (
    <div className="min-h-screen bg-[#1a1a2e] p-6">
      <div className="max-w-4xl mx-auto">
        {/* Geri Butonu */}
        <button
          onClick={() => navigate(`/teams/${teamId}`)}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-200 mb-6 group"
        >
          <span className="group-hover:-translate-x-1 transition-transform duration-200">
            ←
          </span>
          Takım Detayına Dön
        </button>

        {/* Site Başlık Kartı */}
        <div className="bg-[#16213e] rounded-2xl border border-[#e94560]/20 p-8 mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#e94560] to-[#ff6b6b] flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-[#e94560]/30">
                {site.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">{site.name}</h1>
                <div className="flex items-center gap-3 mt-1">
                  <span
                    className={`px-3 py-1 text-xs rounded-full font-medium ${getStatusColor(
                      site.isActive,
                    )}`}
                  >
                    {getStatusText(site.isActive)}
                  </span>
                  <span className="text-gray-400 text-sm">
                    ID: {site.id.substring(0, 8)}...
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setIsLogsModalOpen(true)}
                className="px-6 py-2 bg-gradient-to-r from-[#8B5CF6] to-[#6D28D9] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/50"
              >
                📋 Loglar
              </button>
              <button className="px-6 py-2 bg-gradient-to-r from-[#3B82F6] to-[#1D4ED8] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/50">
                ✏️ Düzenle
              </button>
            </div>
          </div>
        </div>

        {/* Site Bilgileri Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* URL Kartı */}
          <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">🔗</span>
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
                URL
              </h3>
            </div>
            <a
              href={`https://${site.url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 text-lg font-medium hover:underline transition-colors duration-200 break-all"
            >
              {site.url}
            </a>
          </div>

          {/* Durum Kartı */}
          <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">📊</span>
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
                Durum
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <div
                className={`w-3 h-3 rounded-full ${
                  site.isActive ? "bg-green-400 animate-pulse" : "bg-red-400"
                }`}
              ></div>
              <span
                className={`text-lg font-medium ${
                  site.isActive ? "text-green-400" : "text-red-400"
                }`}
              >
                {getStatusText(site.isActive)}
              </span>
              {site.isActive && (
                <span className="text-xs text-gray-500 ml-2">Çevrimiçi</span>
              )}
            </div>
          </div>

          {/* Kontrol Aralığı Kartı */}
          <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">⏱️</span>
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
                Kontrol Aralığı
              </h3>
            </div>
            <p className="text-white text-lg font-medium">
              {formatCheckInterval(site.checkInterval)}
            </p>
            <p className="text-gray-500 text-xs mt-1">
              {site.checkInterval} ms
            </p>
          </div>

          {/* Zaman Aşımı Kartı */}
          <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">⌛</span>
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
                Zaman Aşımı
              </h3>
            </div>
            <p className="text-white text-lg font-medium">
              {site.timeout / 1000} saniye
            </p>
            <p className="text-gray-500 text-xs mt-1">{site.timeout} ms</p>
          </div>
        </div>

        {/* Meta Bilgileri */}
        <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Meta Bilgiler</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-gray-400 text-sm">Site ID</span>
              <span className="text-white text-sm font-mono">{site.id}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-gray-400 text-sm">Takım ID</span>
              <span className="text-white text-sm font-mono">
                {site.team_id}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-gray-400 text-sm">Oluşturulma Tarihi</span>
              <span className="text-white text-sm">
                {new Date(site.createdAt).toLocaleString("tr-TR")}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-400 text-sm">Son Güncelleme</span>
              <span className="text-white text-sm">
                {new Date(site.updatedAt).toLocaleString("tr-TR")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Site Logs Modal */}
      <SiteLogs
        teamId={teamId || ""}
        siteId={siteId || ""}
        isOpen={isLogsModalOpen}
        onClose={() => setIsLogsModalOpen(false)}
      />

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

export default SiteDetailPage;
