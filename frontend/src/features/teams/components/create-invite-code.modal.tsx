import { useState } from "react";
import { createInviteCode } from "../api/create-invite-code";

const CreateInviteCodeModal = ({ onClose, currentTeam, setInviteCode }) => {
  const [usernameInput, setUsernameInput] = useState<string>("");
  const [isCreatingInvite, setIsCreatingInvite] = useState(false);
  const [inviteError, setInviteError] = useState<string>("");
  // Username ile invite code oluştur
  const handleCreateInviteCode = async () => {
    if (!currentTeam.id) return;

    if (!usernameInput.trim()) {
      setInviteError("Username is required.");
      return;
    }

    if (usernameInput.trim().length < 3) {
      setInviteError("Username must be at least 3 characters.");
      return;
    }

    setIsCreatingInvite(true);
    setInviteError("");
    setInviteCode(null);

    try {
      const response = await createInviteCode(
        currentTeam.id,
        usernameInput.trim(),
      );

      if (response?.success === true && response?.data) {
        setInviteCode(response.data);
        onClose(false);
        setUsernameInput("");
      } else if (response?.data && typeof response.data === "string") {
        setInviteCode(response.data);
        onClose(false);
        setUsernameInput("");
      } else {
        setInviteError("Failed to create invite code. Please try again.");
      }
    } catch (error: any) {
      console.error("Error creating invite code:", error);
      setInviteError(
        error.message || "Failed to create invite code. Please try again.",
      );
    } finally {
      setIsCreatingInvite(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-[#1a1a2e] rounded-2xl w-[450px] max-w-[95vw] border border-purple-500/30 shadow-2xl shadow-black/50 animate-scaleIn p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 rounded-full bg-purple-500/20 flex items-center justify-center border-2 border-purple-500/30">
            <span className="text-4xl">🔑</span>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white text-center mb-2">
          Create Invite Code
        </h2>
        <p className="text-gray-400 text-center mb-6">
          Enter the username of the person you want to invite.
        </p>

        <div className="mb-6">
          <label
            htmlFor="username"
            className="block text-sm font-medium text-gray-300 mb-2"
          >
            Username
            <span className="text-[#e94560] ml-1">*</span>
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <span className="text-lg">👤</span>
            </div>
            <input
              id="username"
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="Enter username"
              disabled={isCreatingInvite}
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleCreateInviteCode();
                }
              }}
            />
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Username must be at least 3 characters.
          </p>
        </div>

        {inviteError && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
            <span className="text-red-400 text-sm">{inviteError}</span>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleCreateInviteCode}
            disabled={isCreatingInvite || !usernameInput.trim()}
            className="flex-1 py-3 bg-gradient-to-r from-[#8B5CF6] to-[#6D28D9] text-white rounded-xl font-semibold transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isCreatingInvite ? (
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
                Creating...
              </>
            ) : (
              <>
                <span>🔑</span>
                Generate Invite Code
              </>
            )}
          </button>
          <button
            onClick={() => {
              onClose();
              setInviteError("");
              setUsernameInput("");
            }}
            className="flex-1 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/10"
          >
            Cancel
          </button>
        </div>

        <button
          onClick={() => {
            onClose;
            setInviteError("");
            setUsernameInput("");
          }}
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
export default CreateInviteCodeModal;
