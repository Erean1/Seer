import { useEffect, useState } from "react";
import { getTeams } from "../api/get-teams";
import { useNavigate } from "react-router-dom";

interface Team {
  id: string;
  teamName: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export const TeamListPage = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getTeams();
        // response.data array olarak geliyor
        if (response?.data && Array.isArray(response.data)) {
          setTeams(response.data);
        } else {
          setTeams([]);
        }
      } catch (error: any) {
        setError(error.message || "Takımlar yüklenirken bir hata oluştu.");
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Yükleme durumu
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#e94560] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 text-sm">Takımlar yükleniyor...</p>
        </div>
      </div>
    );
  }

  // Hata durumu
  if (error) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center p-4">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 max-w-md w-full text-center">
          <span className="text-4xl block mb-3">❌</span>
          <p className="text-red-400 text-sm">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-[#e94560] text-white rounded-lg text-sm font-medium hover:bg-[#ff6b6b] transition-colors duration-200"
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  // Boş durum
  if (teams.length === 0) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center p-4">
        <div className="bg-white/5 border border-white/10 rounded-xl p-8 max-w-md w-full text-center">
          <span className="text-6xl block mb-4">🏗️</span>
          <h2 className="text-white text-xl font-bold mb-2">Henüz Takım Yok</h2>
          <p className="text-gray-400 text-sm">
            Henüz hiç takım oluşturulmamış. İlk takımını oluştur!
          </p>
          <button
            onClick={() => navigate("/create-team")}
            className="px-6 mt-5 py-2 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-[#e94560]/50"
          >
            + Yeni Takım
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Başlık */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Takımlarım</h1>
            <p className="text-gray-400 text-sm mt-1">
              Toplam {teams.length} takım bulunuyor
            </p>
          </div>
          <button
            onClick={() => navigate("/create-team")}
            className="px-6 py-2 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-[#e94560]/50"
          >
            + Yeni Takım
          </button>
        </div>

        {/* Kart Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {teams.map((team) => (
            <div
              key={team.id}
              className="group bg-[#16213e] rounded-2xl border border-[#e94560]/20 hover:border-[#e94560]/50 transition-all duration-300 hover:shadow-xl hover:shadow-[#e94560]/10 hover:-translate-y-1 overflow-hidden"
            >
              {/* Kart İçeriği */}
              <div className="p-5">
                {/* Takım Avatarı */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#e94560] to-[#ff6b6b] flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-[#e94560]/30">
                    {team.teamName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-[#e94560] transition-colors duration-200 line-clamp-1">
                      {team.teamName}
                    </h3>
                    <p className="text-gray-500 text-xs">@{team.slug}</p>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500 text-xs">
                      🗓️ {new Date(team.createdAt).toLocaleDateString("tr-TR")}
                    </span>
                  </div>
                  <button
                    onClick={() => navigate(`/team-details/${team.id}`)}
                    className="text-[#e94560] text-sm font-medium hover:text-[#ff6b6b] transition-colors duration-200 flex items-center gap-1"
                  >
                    Detaylar
                    <span className="group-hover:translate-x-1 transition-transform duration-200">
                      →
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeamListPage;
