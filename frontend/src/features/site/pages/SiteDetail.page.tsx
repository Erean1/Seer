import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { deleteSite } from "../api/delete-site";
import SiteLogs from "../components/SiteLogs.component";
import UpdateSiteModal from "../components/UpdateSite.modal";
import { useSites } from "../context/siteContext";
import { useTeams } from "../../teams/context/team.context";

export const SiteDetailPage = () => {
  const { teamId, siteId } = useParams<{ teamId: string; siteId: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string>("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const { saveCurrentSite, currentSite } = useSites();
  const { currentTeam } = useTeams();
  const loadData = async () => {
    if (!teamId || !siteId) {
      setError("Site ID bulunamadı.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await saveCurrentSite(teamId, siteId);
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

  useEffect(() => {
    if (currentSite && currentSite.id === siteId) {
      setIsLoading(false);
      return;
    }
    loadData();
  }, [teamId, siteId]);

  const handleDeleteSite = async () => {
    if (!teamId || !siteId) return;

    setIsDeleting(true);
    setDeleteError("");

    try {
      const response = await deleteSite(teamId, siteId);

      if (
        response?.success === true ||
        response?.status === 200 ||
        response?.status === 204
      ) {
        if (currentTeam) currentTeam.teamSitesCount -= 1;
        setIsDeleteModalOpen(false);
        navigate(`/team-details/${teamId}`);
      } else if (response?.status === 404) {
        setDeleteError("Site not found.");
      } else if (response?.status === 403) {
        setDeleteError("You don't have permission to delete this site.");
      } else {
        setDeleteError(
          response?.detail ||
            response?.message ||
            "An error occurred while deleting the site.",
        );
      }
    } catch (error: any) {
      console.error("Error deleting site:", error);
      if (error.response?.status === 404) {
        setDeleteError("Site not found.");
      } else if (error.response?.status === 403) {
        setDeleteError("You don't have permission to delete this site.");
      } else {
        setDeleteError(
          error.message || "Failed to delete site. Please try again.",
        );
      }
    } finally {
      setIsDeleting(false);
    }
  };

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
  if (error || !currentSite) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center p-4">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 max-w-md w-full text-center">
          <span className="text-4xl block mb-3">❌</span>
          <p className="text-red-400 text-sm">{error || "Site bulunamadı."}</p>
          <button
            onClick={() => navigate(`/team-details/${teamId}`)}
            className="mt-4 px-6 py-2 bg-[#e94560] text-white rounded-lg text-sm font-medium hover:bg-[#ff6b6b] transition-colors duration-200"
          >
            Team Details
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] p-6">
      <div className="max-w-4xl mx-auto">
        {/* Geri Butonu */}
        <button
          onClick={() => navigate(`/team-details/${teamId}`)}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-200 mb-6 group"
        >
          <span className="group-hover:-translate-x-1 transition-transform duration-200">
            ←
          </span>
          Team Details
        </button>

        {/* Site Başlık Kartı */}
        <div className="bg-[#16213e] rounded-2xl border border-[#e94560]/20 p-8 mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#e94560] to-[#ff6b6b] flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-[#e94560]/30">
                {currentSite.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  {currentSite.name}
                </h1>
                <div className="flex items-center gap-3 mt-1">
                  <span
                    className={`px-3 py-1 text-xs rounded-full font-medium ${getStatusColor(
                      currentSite.isActive,
                    )}`}
                  >
                    {getStatusText(currentSite.isActive)}
                  </span>
                  <span className="text-gray-400 text-sm">
                    ID: {currentSite.id.substring(0, 8)}...
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <button
                  onClick={() => setIsLogsModalOpen(true)}
                  className="px-6 py-2 bg-gradient-to-r from-[#8B5CF6] to-[#6D28D9] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/50"
                >
                  📋 Logs
                </button>
                <button
                  onClick={() => setIsUpdateModalOpen(true)}
                  className="px-6 py-2 bg-gradient-to-r from-[#3B82F6] to-[#1D4ED8] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/50"
                >
                  ✏️ Düzenle
                </button>
              </div>
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="px-6 py-2 bg-gradient-to-r from-[#EF4444] to-[#DC2626] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/50"
              >
                🗑️ Sil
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
              href={`https://${currentSite.url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 text-lg font-medium hover:underline transition-colors duration-200 break-all"
            >
              {currentSite.url}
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
                  currentSite.isActive
                    ? "bg-green-400 animate-pulse"
                    : "bg-red-400"
                }`}
              ></div>
              <span
                className={`text-lg font-medium ${
                  currentSite.isActive ? "text-green-400" : "text-red-400"
                }`}
              >
                {getStatusText(currentSite.isActive)}
              </span>
              {currentSite.isActive && (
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
              {formatCheckInterval(currentSite.checkInterval)}
            </p>
            <p className="text-gray-500 text-xs mt-1">
              {currentSite.checkInterval} ms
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
              {currentSite.timeout / 1000} saniye
            </p>
            <p className="text-gray-500 text-xs mt-1">
              {currentSite.timeout} ms
            </p>
          </div>
        </div>

        {/* Meta Bilgileri */}
        <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Meta Bilgiler</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-gray-400 text-sm">Site ID</span>
              <span className="text-white text-sm font-mono">
                {currentSite.id}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-gray-400 text-sm">Takım ID</span>
              <span className="text-white text-sm font-mono">
                {currentSite.team_id}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-gray-400 text-sm">Oluşturulma Tarihi</span>
              <span className="text-white text-sm">
                {new Date(currentSite.createdAt).toLocaleString("tr-TR")}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-400 text-sm">Son Güncelleme</span>
              <span className="text-white text-sm">
                {new Date(currentSite.updatedAt).toLocaleString("tr-TR")}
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

      {/* Update Site Modal */}
      <UpdateSiteModal
        teamId={teamId || ""}
        siteId={siteId || ""}
        currentData={{
          name: currentSite.name,
          url: currentSite.url,
          checkInterval: currentSite.checkInterval,
        }}
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        onSuccess={() => {
          setIsUpdateModalOpen(false);
          loadData();
        }}
      />

      {/* Delete Modal */}
      {isDeleteModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
          onClick={() => setIsDeleteModalOpen(false)}
        >
          <div
            className="bg-[#1a1a2e] rounded-2xl w-[450px] max-w-[95vw] border border-red-500/30 shadow-2xl shadow-black/50 animate-scaleIn p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center border-2 border-red-500/30">
                <span className="text-4xl">⚠️</span>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white text-center mb-2">
              Delete Site
            </h2>
            <p className="text-gray-400 text-center mb-6">
              Are you sure you want to delete{" "}
              <span className="font-bold text-white">{currentSite.name}</span>?
              <br />
              <span className="text-red-400 text-sm">
                This action cannot be undone!
              </span>
            </p>

            {deleteError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
                <span className="text-red-400 text-sm">{deleteError}</span>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleDeleteSite}
                disabled={isDeleting}
                className="flex-1 py-3 bg-gradient-to-r from-[#EF4444] to-[#DC2626] text-white rounded-xl font-semibold transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-red-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isDeleting ? (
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
                    Deleting...
                  </>
                ) : (
                  <>
                    <span>🗑️</span>
                    Yes, Delete
                  </>
                )}
              </button>
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/10"
              >
                Cancel
              </button>
            </div>

            <button
              onClick={() => setIsDeleteModalOpen(false)}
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
          </div>
        </div>
      )}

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
