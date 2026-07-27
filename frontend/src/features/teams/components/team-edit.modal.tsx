import UpdateTeamForm from "./update-team.form";

interface TeamEditModalProps {
  onClose: () => void;
  onSuccess: () => void;
  currentTeam: any;
}

const TeamEditModal = ({
  onClose,
  onSuccess,
  currentTeam,
}: TeamEditModalProps) => {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-[#1a1a2e] rounded-2xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-y-auto border border-[#e94560] border-opacity-20 shadow-2xl shadow-black/50 animate-scaleIn p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Edit Team</h2>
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

        <UpdateTeamForm
          teamId={currentTeam.id}
          currentData={{
            teamName: currentTeam.teamName,
          }}
          onSuccess={onSuccess}
          onCancel={onClose}
        />
      </div>
    </div>
  );
};
export default TeamEditModal;
