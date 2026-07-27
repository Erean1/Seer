import { useState } from "react";
import { deleteTeam } from "../api/delete-team";
import { useNavigate } from "react-router-dom";
import { useTeams } from "../context/team.context";

interface TeamDeleteModalProps {
  onClose: () => void;
  currentTeam: any;
}

const TeamDeleteModal = ({ onClose, currentTeam }: TeamDeleteModalProps) => {
  const { saveTeams } = useTeams();
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string>("");

  const handleDeleteTeam = async () => {
    if (!currentTeam.id) return;

    setIsDeleting(true);
    setDeleteError("");

    const response = await deleteTeam(currentTeam.id);
    if (response.status === 200 || response.status === 204) {
      await saveTeams();
      onClose();
      navigate("/my-teams");
    } else if (response.status === 404) {
      setDeleteError("Team not found.");
    } else if (response.status === 403) {
      setDeleteError("You don't have permission to delete this team.");
    } else {
      setDeleteError(
        response.data?.detail || "An error occurred while deleting the team.",
      );
    }

    setIsDeleting(false);
  };
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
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
          Delete Team
        </h2>
        <p className="text-gray-400 text-center mb-6">
          Are you sure you want to delete{" "}
          <span className="font-bold text-white">{currentTeam.teamName}</span>
          ?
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
            onClick={onClose}
            className="flex-1 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/10"
          >
            Cancel
          </button>
        </div>

        <button
          onClick={onClose}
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
  );
};

export default TeamDeleteModal;
