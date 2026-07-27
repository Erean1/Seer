import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import SiteList from "../../site/components/SiteList.component";
import { teamRemoveMember } from "../api/remove-member";
import { useTeams } from "../context/team.context";
import TeamEditModal from "../components/team-edit.modal";
import TeamDeleteModal from "../components/team-delete.modal";
import CreateInviteCodeModal from "../components/create-invite-code.modal";
interface TeamDetail {
  id: string;
  teamName: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  sites?: Array<{
    id: string;
    name: string;
    status: string;
  }>;
}

interface TeamMember {
  id: string;
  userId: string;
  teamId: string;
  role: string;
  joinedAt: string;
  deletedAt: string | null;
  user: {
    username: string;
    avatarUrl: string;
  };
}

export const TeamDetailPage = () => {
  const currentUsername = localStorage.getItem("username");
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSiteListOpen, setIsSiteListOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState<string | null>(null);

  const [isUsernameModalOpen, setIsUsernameModalOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string>("");
  const {
    currentTeam,
    saveCurrentTeam,
    saveTeamMembers,
    teamMembers,
    teamOwner,
    saveTeams,
  } = useTeams();
  const loadTeamData = async () => {
    if (!teamId) {
      setError("Invalid Team.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await Promise.all([
        saveCurrentTeam(teamId),
        saveTeamMembers(teamId, currentUsername),
      ]);
    } catch (error: any) {
      console.error("Failed to fetch team details:", error);
      if (error.response?.status === 404) {
        setError("Team not found.");
      } else {
        setError(
          error.message || "An error occurred while loading team details.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentTeam != null && currentTeam.id === teamId) {
      setIsLoading(false);
      return;
    }
    loadTeamData();
  }, [teamId]);

  // Remove member
  const handleRemoveMember = async (member: TeamMember) => {
    if (!teamId) return;

    // Kendini çıkarmaya çalışıyorsa engelle
    if (member.user.username === currentUsername) {
      setRemoveError("You cannot remove yourself from the team.");
      setTimeout(() => setRemoveError(""), 3000);
      return;
    }

    // Owner'ı çıkarmaya çalışıyorsa engelle
    if (member.role === "OWNER") {
      setRemoveError("You cannot remove the team owner.");
      setTimeout(() => setRemoveError(""), 3000);
      return;
    }

    // Onay iste
    if (
      !window.confirm(
        `Are you sure you want to remove "${member.user.username}" from the team?`,
      )
    ) {
      return;
    }

    setIsRemoving(member.id);
    setRemoveError("");

    try {
      const response = await teamRemoveMember(teamId, member.userId);

      if (response.status === 200 || response.status === 204) {
        // Başarılı, member listesini yeniden yükle
        await saveTeamMembers(teamId, currentUsername);
      } else if (response.status === 403) {
        setRemoveError("You don't have permission to remove this member.");
        setTimeout(() => setRemoveError(""), 3000);
      } else if (response.status === 404) {
        setRemoveError("Member not found.");
        setTimeout(() => setRemoveError(""), 3000);
      } else {
        setRemoveError(
          response.data?.detail ||
            "An error occurred while removing the member.",
        );
        setTimeout(() => setRemoveError(""), 3000);
      }
    } catch (error: any) {
      console.error("Error removing member:", error);
      setRemoveError(
        error.message || "Failed to remove member. Please try again.",
      );
      setTimeout(() => setRemoveError(""), 3000);
    } finally {
      setIsRemoving(null);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert(`Invite code copied: ${text}`);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "OWNER":
        return "bg-purple-500/10 text-purple-400";
      case "ADMIN":
        return "bg-blue-500/10 text-blue-400";
      case "DEVELOPER":
        return "bg-green-500/10 text-green-400";
      case "VIEWER":
        return "bg-yellow-500/10 text-yellow-400";
      default:
        return "bg-gray-500/10 text-gray-400";
    }
  };

  const getRoleText = (role: string) => {
    switch (role) {
      case "OWNER":
        return "Owner";
      case "ADMIN":
        return "Admin";
      case "DEVELOPER":
        return "Developer";
      case "VIEWER":
        return "Viewer";
      default:
        return role;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#e94560] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 text-sm">Loading team details...</p>
        </div>
      </div>
    );
  }

  if (error || !currentTeam) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center p-4">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 max-w-md w-full text-center">
          <span className="text-4xl block mb-3">❌</span>
          <p className="text-red-400 text-sm">{error || "Team not found."}</p>
          <button
            onClick={() => navigate("/my-teams")}
            className="mt-4 px-6 py-2 bg-[#e94560] text-white rounded-lg text-sm font-medium hover:bg-[#ff6b6b] transition-colors duration-200"
          >
            Teams
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] p-6">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate("/my-teams")}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-200 mb-6 group"
        >
          <span className="group-hover:-translate-x-1 transition-transform duration-200">
            ←
          </span>
          Teams
        </button>

        {/* Team Header Card */}
        <div className="bg-[#16213e] rounded-2xl border border-[#e94560]/20 p-8 mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#e94560] to-[#ff6b6b] flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-[#e94560]/30">
                {currentTeam.teamName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  {currentTeam.teamName}
                </h1>
                <p className="text-gray-400 text-sm">@{currentTeam.slug}</p>
                <p className="text-gray-500 text-xs mt-1">
                  Created:{" "}
                  {new Date(currentTeam.createdAt).toLocaleDateString("en-US")}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="px-6 py-2 bg-gradient-to-r from-[#3B82F6] to-[#1D4ED8] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/50"
              >
                ✏️ Edit
              </button>
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="px-6 py-2 bg-gradient-to-r from-[#EF4444] to-[#DC2626] text-white rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/50"
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6 text-center">
            <p className="text-3xl font-bold text-white">
              {teamMembers.length || 0}
            </p>
            <p className="text-gray-400 text-sm">Members</p>
          </div>
          <div
            className="bg-[#16213e] rounded-2xl border border-white/10 p-6 text-center cursor-pointer hover:border-[#e94560]/50 transition-all duration-300 hover:shadow-lg hover:shadow-[#e94560]/10 group"
            onClick={() => setIsSiteListOpen(true)}
          >
            <p className="text-3xl font-bold text-white group-hover:text-[#e94560] transition-colors duration-200">
              {currentTeam.teamSitesCount || 0}
            </p>
            <p className="text-gray-400 text-sm group-hover:text-[#e94560] transition-colors duration-200">
              Sites
              <span className="block text-xs text-gray-500 group-hover:text-[#e94560]/70 transition-colors duration-200">
                Click to View →
              </span>
            </p>
          </div>
          <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6 text-center">
            <p className="text-3xl font-bold text-white">
              {new Date(currentTeam.createdAt).toLocaleDateString("en-US")}
            </p>
            <p className="text-gray-400 text-sm">Created Date</p>
          </div>
        </div>

        {/* Team Members */}
        <div className="bg-[#16213e] rounded-2xl border border-white/10 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">Team Members</h2>
            {teamOwner && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsUsernameModalOpen(true)}
                  className="px-4 py-2 bg-gradient-to-r from-[#8B5CF6] to-[#6D28D9] text-white rounded-lg text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <span>🔑</span>
                  Create Invite Code
                </button>
                <span className="text-sm text-gray-400">
                  {teamMembers.length}{" "}
                  {teamMembers.length === 1 ? "member" : "members"}
                </span>
              </div>
            )}
            {!teamOwner && (
              <span className="text-sm text-gray-400">
                {teamMembers.length}{" "}
                {teamMembers.length === 1 ? "member" : "members"}
              </span>
            )}
          </div>

          {/* Remove Error */}
          {removeError && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center animate-slideDown">
              <span className="text-red-400 text-sm">{removeError}</span>
            </div>
          )}

          {/* Invite Code Display */}
          {inviteCode && (
            <div className="mb-4 p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl flex items-center justify-between animate-slideDown">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🔑</span>
                <div>
                  <p className="text-white font-medium">Invite Code</p>
                  <p className="text-purple-400 font-mono text-lg font-bold tracking-wider">
                    {inviteCode}
                  </p>
                </div>
              </div>
              <button
                onClick={() => copyToClipboard(inviteCode)}
                className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2"
              >
                <span>📋</span>
                Copy
              </button>
            </div>
          )}

          {teamMembers.length === 0 ? (
            <div className="text-center py-8">
              <span className="text-4xl block mb-3">👥</span>
              <p className="text-gray-400 text-sm">No team members yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#e94560]/20 to-[#ff6b6b]/20 flex items-center justify-center text-[#e94560] font-bold overflow-hidden">
                      {member.user.avatarUrl ? (
                        <img
                          src={`http://localhost/api/v1/auth/${member.user.avatarUrl}`}
                          alt={member.user.username}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        member.user.username.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <p className="text-white font-medium">
                        {member.user.username}
                      </p>
                      <p className="text-gray-400 text-xs">
                        Joined:{" "}
                        {new Date(member.joinedAt).toLocaleDateString("en-US")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 text-xs rounded-full font-medium ${getRoleColor(
                        member.role,
                      )}`}
                    >
                      {getRoleText(member.role)}
                    </span>
                    {/* Remove Button - Sadece Owner görebilir ve kendini çıkaramaz */}
                    {teamOwner &&
                      member.user.username !== currentUsername &&
                      member.role !== "OWNER" && (
                        <button
                          onClick={() => handleRemoveMember(member)}
                          disabled={isRemoving === member.id}
                          className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                        >
                          {isRemoving === member.id ? (
                            <>
                              <svg
                                className="animate-spin h-3 w-3 text-red-400"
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
                              Removing...
                            </>
                          ) : (
                            <>
                              <span>✕</span>
                              Remove
                            </>
                          )}
                        </button>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Username Input Modal */}
      {isUsernameModalOpen && (
        <CreateInviteCodeModal
          onClose={() => setIsUsernameModalOpen(false)}
          currentTeam={currentTeam}
          setInviteCode={setInviteCode}
        />
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <TeamEditModal
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={() => {
            setIsEditModalOpen(false);
            loadTeamData();
          }}
          currentTeam={currentTeam}
        />
      )}

      {/* Delete Modal */}
      {isDeleteModalOpen && (
        <TeamDeleteModal
          onClose={() => setIsDeleteModalOpen(false)}
          currentTeam={currentTeam}
        />
      )}

      {/* Site List Modal */}
      <SiteList
        teamId={currentTeam.id}
        isOpen={isSiteListOpen}
        onClose={() => setIsSiteListOpen(false)}
      />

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

export default TeamDetailPage;
