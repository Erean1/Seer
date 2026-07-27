import { useEffect, useState } from "react";
import { getTeams } from "../api/get-teams";
import { joinTeam } from "../api/join-team";
import { useNavigate } from "react-router-dom";
import { useTeams } from "../context/team.context";

interface Team {
  id: string;
  teamName: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export const TeamListPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState<string>("");
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState<string>("");
  const [joinSuccess, setJoinSuccess] = useState<string>("");
  const { teamList, saveTeams } = useTeams();
  useEffect(() => {
    const init = async () => {
      if (teamList === null) {
        await saveTeams();
      }
      setIsLoading(false);
    };
    init();
  }, [teamList]);
  // Join Team işlemi
  const handleJoinTeam = async () => {
    if (!inviteCode.trim()) {
      setJoinError("Invite code is required.");
      return;
    }

    if (inviteCode.trim().length < 4) {
      setJoinError("Invite code must be at least 4 characters.");
      return;
    }

    setIsJoining(true);
    setJoinError("");
    setJoinSuccess("");

    try {
      // inviteCode'u olduğu gibi gönder (case-sensitive)
      const response = await joinTeam(inviteCode.trim());

      if (response?.success === true) {
        setJoinSuccess("You have successfully joined the team!");
        setInviteCode("");

        await saveTeams();

        setTimeout(() => {
          setIsJoinModalOpen(false);
          setJoinSuccess("");
        }, 2000);
      } else {
        setJoinError(
          response?.detail ||
            response?.message ||
            "Failed to join team. Please check your invite code.",
        );
      }
    } catch (error: any) {
      console.error("Error joining team:", error);
      setJoinError(error.message || "Failed to join team. Please try again.");
    } finally {
      setIsJoining(false);
    }
  };

  // Modal'ı aç
  const openJoinModal = () => {
    setInviteCode("");
    setJoinError("");
    setJoinSuccess("");
    setIsJoinModalOpen(true);
  };

  // Modal'ı kapat
  const closeJoinModal = () => {
    setIsJoinModalOpen(false);
    setJoinError("");
    setJoinSuccess("");
    setInviteCode("");
  };

  // Yükleme durumu
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#e94560] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 text-sm">Teams Loading...</p>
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
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Boş durum
  if (teamList?.length === 0) {
    return (
      <>
        <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center p-4">
          <div className="bg-white/5 border border-white/10 rounded-xl p-8 max-w-md w-full text-center">
            <span className="text-6xl block mb-4">🏗️</span>
            <h2 className="text-white text-xl font-bold mb-2">
              You are not yet a member of a team
            </h2>
            <p className="text-gray-400 text-sm">
              No teams yet. Create your first team!
            </p>
            <div className="flex flex-col gap-2 mt-5">
              <button
                onClick={() => navigate("/create-team")}
                className="px-6 py-2 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-[#e94560]/50"
              >
                + New Team
              </button>
              <button
                onClick={openJoinModal}
                className="px-6 py-2 border-2 border-[#e94560] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:bg-[#e94560]/20 hover:scale-105"
              >
                🔑 Join Team with Code
              </button>
            </div>
          </div>
        </div>

        {/* Join Team Modal - Boş durumda da göster */}
        {isJoinModalOpen && (
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
            onClick={closeJoinModal}
          >
            <div
              className="bg-[#1a1a2e] rounded-2xl w-[450px] max-w-[95vw] border border-[#e94560]/30 shadow-2xl shadow-black/50 animate-scaleIn p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-center mb-4">
                <div className="w-20 h-20 rounded-full bg-[#e94560]/20 flex items-center justify-center border-2 border-[#e94560]/30">
                  <span className="text-4xl">🔑</span>
                </div>
              </div>

              <h2 className="text-2xl font-bold text-white text-center mb-2">
                Join Team
              </h2>
              <p className="text-gray-400 text-center mb-6">
                Enter the invite code to join a team.
              </p>

              {joinSuccess && (
                <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-xl text-center animate-slideDown">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xl">✅</span>
                    <span className="text-green-400 text-sm">
                      {joinSuccess}
                    </span>
                  </div>
                </div>
              )}

              {joinError && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
                  <span className="text-red-400 text-sm">{joinError}</span>
                </div>
              )}

              <div className="mb-6">
                <label
                  htmlFor="inviteCode"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Invite Code
                  <span className="text-[#e94560] ml-1">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <span className="text-lg">🔐</span>
                  </div>
                  <input
                    id="inviteCode"
                    type="text"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="Enter invite code (e.g., XYgZkWsJ)"
                    disabled={isJoining || !!joinSuccess}
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#e94560]/50 focus:border-[#e94560] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-mono tracking-wider"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !isJoining && !joinSuccess) {
                        handleJoinTeam();
                      }
                    }}
                    autoFocus
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Enter the invite code you received from the team owner.
                  (Case-sensitive)
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleJoinTeam}
                  disabled={isJoining || !!joinSuccess || !inviteCode.trim()}
                  className="flex-1 py-3 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl font-semibold transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-[#e94560]/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isJoining ? (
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
                      Joining...
                    </>
                  ) : joinSuccess ? (
                    <>
                      <span>✅</span>
                      Joined!
                    </>
                  ) : (
                    <>
                      <span>🔑</span>
                      Join Team
                    </>
                  )}
                </button>
                <button
                  onClick={closeJoinModal}
                  disabled={isJoining}
                  className="flex-1 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/10 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>

              <button
                onClick={closeJoinModal}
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
      </>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[#1a1a2e] p-6">
        <div className="max-w-7xl mx-auto">
          {/* Başlık */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white">My Teams</h1>
              <p className="text-gray-400 text-sm mt-1">
                Total {teamList?.length} teams
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={openJoinModal}
                className="px-6 py-2 border-2 border-[#e94560] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:bg-[#e94560]/20 hover:scale-105"
              >
                🔑 Join Team
              </button>
              <button
                onClick={() => navigate("/create-team")}
                className="px-6 py-2 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-[#e94560]/50"
              >
                + New Team
              </button>
            </div>
          </div>

          {/* Kart Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {teamList?.map((team) => (
              <div
                key={team.id}
                className="group bg-[#16213e] rounded-2xl border border-[#e94560]/20 hover:border-[#e94560]/50 transition-all duration-300 hover:shadow-xl hover:shadow-[#e94560]/10 hover:-translate-y-1 overflow-hidden"
              >
                <div className="p-5">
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

                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 text-xs">
                        🗓️{" "}
                        {new Date(team.createdAt).toLocaleDateString("tr-TR")}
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

      {/* Join Team Modal - Ana render'da */}
      {isJoinModalOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
          onClick={closeJoinModal}
        >
          <div
            className="bg-[#1a1a2e] rounded-2xl w-[450px] max-w-[95vw] border border-[#e94560]/30 shadow-2xl shadow-black/50 animate-scaleIn p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-[#e94560]/20 flex items-center justify-center border-2 border-[#e94560]/30">
                <span className="text-4xl">🔑</span>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white text-center mb-2">
              Join Team
            </h2>
            <p className="text-gray-400 text-center mb-6">
              Enter the invite code to join a team.
            </p>

            {joinSuccess && (
              <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-xl text-center animate-slideDown">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-xl">✅</span>
                  <span className="text-green-400 text-sm">{joinSuccess}</span>
                </div>
              </div>
            )}

            {joinError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
                <span className="text-red-400 text-sm">{joinError}</span>
              </div>
            )}

            <div className="mb-6">
              <label
                htmlFor="inviteCode"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                Invite Code
                <span className="text-[#e94560] ml-1">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <span className="text-lg">🔐</span>
                </div>
                <input
                  id="inviteCode"
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="Enter invite code (e.g., XYgZkWsJ)"
                  disabled={isJoining || !!joinSuccess}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#e94560]/50 focus:border-[#e94560] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-mono tracking-wider"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !isJoining && !joinSuccess) {
                      handleJoinTeam();
                    }
                  }}
                  autoFocus
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Enter the invite code you received from the team owner.{" "}
                <span className="text-yellow-400">(Case-sensitive)</span>
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleJoinTeam}
                disabled={isJoining || !!joinSuccess || !inviteCode.trim()}
                className="flex-1 py-3 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl font-semibold transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-[#e94560]/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isJoining ? (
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
                    Joining...
                  </>
                ) : joinSuccess ? (
                  <>
                    <span>✅</span>
                    Joined!
                  </>
                ) : (
                  <>
                    <span>🔑</span>
                    Join Team
                  </>
                )}
              </button>
              <button
                onClick={closeJoinModal}
                disabled={isJoining}
                className="flex-1 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>

            <button
              onClick={closeJoinModal}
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
    </>
  );
};

export default TeamListPage;
