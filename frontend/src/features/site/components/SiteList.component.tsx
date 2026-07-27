import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import CreateSiteModal from "./CreateSite.modal";
import { useSites } from "../context/siteContext";
import { useTeams } from "../../teams/context/team.context";

interface Site {
  id: string;
  name: string;
  url: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

interface SiteListProps {
  teamId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const SiteList: React.FC<SiteListProps> = ({
  teamId,
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { siteList, saveSiteList } = useSites();
  useEffect(() => {
    if (isOpen) {
      loadSites();
    }
  }, [isOpen]);

  const loadSites = async () => {
    setIsLoading(true);
    setError("");

    try {
      await saveSiteList(teamId);
    } catch (error: any) {
      console.error("Failed to fetch sites:", error);
      setError(error.message || "Siteler yüklenirken bir hata oluştu.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSuccess = async () => {
    await loadSites();
    setIsCreateModalOpen(false);
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
        onClick={onClose}
      >
        <div
          className="bg-[#1a1a2e] rounded-2xl w-[800px] max-w-[95vw] max-h-[90vh] overflow-y-auto border border-[#e94560] border-opacity-20 shadow-2xl shadow-black/50 animate-scaleIn"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Başlık */}
          <div className="sticky top-0 bg-[#1a1a2e] border-b border-white/5 p-6 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">Siteler</h2>
                <p className="text-gray-400 text-sm mt-1">
                  {siteList?.length} site bulunuyor
                </p>
              </div>
              <div className="flex items-center gap-3">
                {/* Site Ekle butonu - Sadece siteler varken göster */}
                {siteList && siteList.length > 0 && (
                  <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="px-4 py-2 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-lg text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-[#e94560]/50 flex items-center gap-2"
                  >
                    <span>+</span>
                    Site Ekle
                  </button>
                )}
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
          </div>

          {/* İçerik */}
          <div className="p-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-[#e94560] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-400 text-sm">Siteler yükleniyor...</p>
                </div>
              </div>
            ) : error ? (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
                <span className="text-2xl block mb-2">❌</span>
                <p className="text-red-400 text-sm">{error}</p>
                <button
                  onClick={loadSites}
                  className="mt-4 px-4 py-2 bg-[#e94560] text-white rounded-lg text-sm font-medium hover:bg-[#ff6b6b] transition-colors duration-200"
                >
                  Tekrar Dene
                </button>
              </div>
            ) : siteList?.length === 0 ? (
              <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
                <span className="text-6xl block mb-4">🌐</span>
                <h3 className="text-white text-lg font-semibold mb-2">
                  Henüz Site Yok
                </h3>
                <p className="text-gray-400 text-sm">
                  Bu takıma ait henüz bir site eklenmemiş.
                </p>
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="mt-4 px-6 py-2 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-[#e94560]/50"
                >
                  + Site Ekle
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider py-3 px-4">
                        Site Adı
                      </th>
                      <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider py-3 px-4">
                        URL
                      </th>
                      <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider py-3 px-4">
                        Durum
                      </th>
                      <th className="text-right text-xs font-medium text-gray-400 uppercase tracking-wider py-3 px-4">
                        İşlem
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {siteList?.map((site) => (
                      <tr
                        key={site.id}
                        className="border-b border-white/5 hover:bg-white/5 transition-colors duration-200"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#e94560]/20 to-[#ff6b6b]/20 flex items-center justify-center text-[#e94560] font-bold text-sm">
                              {site.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-white font-medium">
                              {site.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <a
                            href={site.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:text-blue-300 text-sm hover:underline transition-colors duration-200"
                          >
                            {site.url}
                          </a>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-3 py-1 text-xs rounded-full font-medium ${
                              site.status === "active" ||
                              site.status === "online"
                                ? "bg-green-500/10 text-green-400"
                                : site.status === "pending"
                                  ? "bg-yellow-500/10 text-yellow-400"
                                  : site.status === "error" ||
                                      site.status === "offline"
                                    ? "bg-red-500/10 text-red-400"
                                    : "bg-gray-500/10 text-gray-400"
                            }`}
                          >
                            {site.status || "Bilinmiyor"}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() =>
                              navigate(`/teams/${teamId}/sites/${site.id}`)
                            }
                            className="text-[#e94560] hover:text-[#ff6b6b] text-sm font-medium transition-colors duration-200"
                          >
                            Detaylar →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Site Modal */}
      <CreateSiteModal
        teamId={teamId}
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleCreateSuccess}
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
    </>
  );
};

export default SiteList;
