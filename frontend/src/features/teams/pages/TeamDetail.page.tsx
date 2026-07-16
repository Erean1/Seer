import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getTeamDetails } from "../api/get-team-details";
import { deleteTeam } from "../api/delete-team";
import UpdateTeamForm from "../components/update-team.form";
import SiteList from "../../site/components/SiteList.component";

interface TeamDetail {
  id: string;
  teamName: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  members?: Array<{
    id: string;
    username: string;
    email: string;
    role: string;
  }>;
  sites?: Array<{
    id: string;
    name: string;
    status: string;
  }>;
}

export const TeamDetailPage = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string>("");
  const [isSiteListOpen, setIsSiteListOpen] = useState(false);
  const loadTeamData = async () => {
    if (!teamId) {
      setError("Takım ID bulunamadı.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await getTeamDetails(teamId);
      console.log("Team Detail Response:", response);

      if (response?.data) {
        setTeam(response.data);
      } else {
        setError("Takım bilgileri alınamadı.");
      }
    } catch (error: any) {
      console.error("Failed to fetch team details:", error);
      if (error.response?.status === 404) {
        setError("Takım bulunamadı.");
      } else {
        setError(
          error.message || "Takım detayları yüklenirken bir hata oluştu.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTeamData();
  }, [teamId]);

  // Takım silme işlemi
  const handleDeleteTeam = async () => {
    if (!teamId) return;

    setIsDeleting(true);
    setDeleteError("");

    try {
      const response = await deleteTeam(teamId);
      if (response.status === 200 || response.status === 204) {
        setIsDeleteModalOpen(false);
        navigate("/my-teams");
      } else if (response.status === 404) {
        setDeleteError("Takım bulunamadı.");
      } else if (response.status === 403) {
        setDeleteError("Bu takımı silme yetkiniz yok.");
      } else {
        setDeleteError(
          response.data?.detail || "Takım silinirken bir hata oluştu.",
        );
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        setDeleteError("Takım bulunamadı.");
      } else if (error.response?.status === 403) {
        setDeleteError("Bu takımı silme yetkiniz yok.");
      } else {
        setDeleteError(error.message || "Takım silinirken bir hata oluştu.");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  // Yükleme durumu
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#e94560] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 text-sm">Takım detayları yükleniyor...</p>
        </div>
      </div>
    );
  }

  // Hata durumu
  if (error || !team) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center p-4">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 max-w-md w-full text-center">
          <span className="text-4xl block mb-3">❌</span>
          <p className="text-red-400 text-sm">{error || "Takım bulunamadı."}</p>
          <button
            onClick={() => navigate("/my-teams")}
            className="mt-4 px-6 py-2 bg-[#e94560] text-white rounded-lg text-sm font-medium hover:bg-[#ff6b6b] transition-colors duration-200"
          >
            Takımlara Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Geri Butonu */}
        <button
          onClick={() => navigate("/teams")}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-200 mb-6 group"
        >
          <span className="group-hover:-translate-x-1 transition-transform duration-200">
            ←
          </span>
          Takımlara Dön
        </button>

        {/* Takım Başlık Kartı */}
        <div className="bg-[#16213e] rounded-2xl border border-[#e94560]/20 p-8 mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#e94560] to-[#ff6b6b] flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-[#e94560]/30">
                {team.teamName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  {team.teamName}
                </h1>
                <p className="text-gray-400 text-sm">@{team.slug}</p>
                <p className="text-gray-500 text-xs mt-1">
                  Oluşturulma:{" "}
                  {new Date(team.createdAt).toLocaleDateString("tr-TR")}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="px-6 py-2 bg-gradient-to-r from-[#3B82F6] to-[#1D4ED8] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/50"
              >
                ✏️ Düzenle
              </button>
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="px-6 py-2 bg-gradient-to-r from-[#EF4444] to-[#DC2626] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/50"
              >
                🗑️ Sil
              </button>
            </div>
          </div>
        </div>

        {/* İstatistikler */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6 text-center">
            <p className="text-3xl font-bold text-white">
              {team.members?.length || 0}
            </p>
            <p className="text-gray-400 text-sm">Üye</p>
          </div>
          <div
            className="bg-[#16213e] rounded-2xl border border-white/10 p-6 text-center cursor-pointer hover:border-[#e94560]/50 transition-all duration-300 hover:shadow-lg hover:shadow-[#e94560]/10 group"
            onClick={() => setIsSiteListOpen(true)}
          >
            <p className="text-3xl font-bold text-white group-hover:text-[#e94560] transition-colors duration-200">
              {team.sites?.length || 0}
            </p>
            <p className="text-gray-400 text-sm group-hover:text-[#e94560] transition-colors duration-200">
              Siteler
              <span className="block text-xs text-gray-500 group-hover:text-[#e94560]/70 transition-colors duration-200">
                Tıkla ve Görüntüle →
              </span>
            </p>
          </div>
          <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6 text-center">
            <p className="text-3xl font-bold text-white">
              {new Date(team.createdAt).toLocaleDateString("tr-TR")}
            </p>
            <p className="text-gray-400 text-sm">Oluşturulma Tarihi</p>
          </div>
        </div>

        {/* Takım Üyeleri (varsa) */}
        {team.members && team.members.length > 0 && (
          <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6 mb-8">
            <h2 className="text-xl font-bold text-white mb-4">Takım Üyeleri</h2>
            <div className="space-y-3">
              {team.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#e94560]/20 to-[#ff6b6b]/20 flex items-center justify-center text-[#e94560] font-bold">
                      {member.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white font-medium">
                        {member.username}
                      </p>
                      <p className="text-gray-400 text-sm">{member.email}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-[#e94560]/10 text-[#e94560] text-xs rounded-full font-medium">
                    {member.role || "Üye"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Düzenleme Modalı */}
      {isEditModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
          onClick={() => setIsEditModalOpen(false)}
        >
          <div
            className="bg-[#1a1a2e] rounded-2xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-y-auto border border-[#e94560] border-opacity-20 shadow-2xl shadow-black/50 animate-scaleIn p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Takımı Düzenle</h2>
              <button
                onClick={() => setIsEditModalOpen(false)}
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

            <UpdateTeamForm
              teamId={team.id}
              currentData={{
                teamName: team.teamName,
              }}
              onSuccess={() => {
                setIsEditModalOpen(false);
                loadTeamData();
              }}
              onCancel={() => setIsEditModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Silme Modalı */}
      {isDeleteModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
          onClick={() => setIsDeleteModalOpen(false)}
        >
          <div
            className="bg-[#1a1a2e] rounded-2xl w-[450px] max-w-[95vw] border border-red-500/30 shadow-2xl shadow-black/50 animate-scaleIn p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Uyarı İkonu */}
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center border-2 border-red-500/30">
                <span className="text-4xl">⚠️</span>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white text-center mb-2">
              Takımı Sil
            </h2>
            <p className="text-gray-400 text-center mb-6">
              <span className="font-bold text-white">{team.teamName}</span>{" "}
              takımını silmek istediğinize emin misiniz?
              <br />
              <span className="text-red-400 text-sm">
                Bu işlem geri alınamaz!
              </span>
            </p>

            {/* Hata Mesajı */}
            {deleteError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
                <span className="text-red-400 text-sm">{deleteError}</span>
              </div>
            )}

            {/* Butonlar */}
            <div className="flex gap-3">
              <button
                onClick={handleDeleteTeam}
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
                    Siliniyor...
                  </>
                ) : (
                  <>
                    <span>🗑️</span>
                    Evet, Sil
                  </>
                )}
              </button>
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/10"
              >
                İptal
              </button>
            </div>

            {/* Kapatma Butonu */}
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

      {/* Site List Modal */}
      <SiteList
        teamId={team.id}
        isOpen={isSiteListOpen}
        onClose={() => setIsSiteListOpen(false)}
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

export default TeamDetailPage;
