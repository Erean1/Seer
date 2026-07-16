import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/auth.context";
import { uploadAvatar } from "../api/upload-avatar";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [error, setError] = useState<string>("");

  const username = localStorage.getItem("username") || "Kullanıcı";
  const email = localStorage.getItem("email") || "";

  const handleSignOut = () => {
    signOut();
    onClose();
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    onClose();
  };

  // Dosya seçme işlemi
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Dosya tipi kontrolü
    if (!file.type.startsWith("image/")) {
      setError("Lütfen geçerli bir resim dosyası seçin.");
      return;
    }

    // Dosya boyutu kontrolü (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Dosya boyutu 5MB'dan büyük olamaz.");
      return;
    }

    setError("");
    setSelectedFile(file);

    // Preview oluştur
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreviewUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);

    setIsImageModalOpen(true);
  };

  // Onayla butonu - console.log ile dosya bilgilerini göster
  const handleConfirm = async () => {
    if (selectedFile) {
      const res = await uploadAvatar(selectedFile);
      closeImageModal();
    }
  };

  // Fotoğraf yükleme modal'ını kapat
  const closeImageModal = () => {
    setIsImageModalOpen(false);
    setSelectedFile(null);
    setPreviewUrl(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
        onClick={onClose}
      >
        <div
          className="bg-[#1a1a2e] rounded-2xl w-[440px] max-w-[95vw] max-h-[90vh] overflow-y-auto border border-[#e94560] border-opacity-20 shadow-2xl shadow-black/50 animate-scaleIn"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Banner */}
          <div className="relative h-[120px] bg-gradient-to-r from-[#e94560]/30 via-[#ff6b6b]/20 to-[#e94560]/30 rounded-t-2xl">
            <div className="absolute -bottom-12 left-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#e94560] to-[#ff6b6b] flex items-center justify-center text-white font-bold text-3xl border-4 border-[#1a1a2e] shadow-xl shadow-[#e94560]/30">
                {username.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="pt-14 px-6 pb-6">
            {/* User Info */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-white text-2xl font-bold">{username}</h2>
                <p className="text-gray-400 text-sm">{email}</p>
              </div>
              <div className="flex items-center gap-2 bg-green-500/20 px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 text-xs font-medium">
                  Çevrimiçi
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <p className="text-white font-bold text-lg">13</p>
                <p className="text-gray-400 text-xs">Takım</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <p className="text-white font-bold text-lg">17</p>
                <p className="text-gray-400 text-xs">Site</p>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-white/5 my-4"></div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center gap-3 px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-all duration-200 text-sm font-medium"
              >
                <span className="text-xl">📸</span>
                Profil Fotoğrafı Değiştir
              </button>
              <button
                onClick={() => handleNavigation("/forgot-password")}
                className="w-full flex items-center gap-3 px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-all duration-200 text-sm font-medium"
              >
                <span className="text-xl">🔑</span>
                Şifre Değiştir
              </button>
            </div>

            {/* Divider */}
            <div className="border-t border-white/5 my-4"></div>

            {/* Close Button */}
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

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>
        </div>
      </div>

      {/* Fotoğraf Yükleme Modalı */}
      {isImageModalOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fadeIn"
          onClick={closeImageModal}
        >
          <div
            className="bg-[#1a1a2e] rounded-2xl w-[480px] max-w-[95vw] p-6 border border-[#e94560] border-opacity-20 shadow-2xl shadow-black/50 animate-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-white mb-4 text-center">
              Profil Fotoğrafını Güncelle
            </h3>

            {/* Preview */}
            <div className="flex justify-center mb-4">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#e94560]/20 to-[#ff6b6b]/20 flex items-center justify-center overflow-hidden border-2 border-[#e94560]/30">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-4xl text-gray-400">📸</span>
                )}
              </div>
            </div>

            {/* Dosya bilgisi */}
            {selectedFile && (
              <div className="text-center mb-4">
                <p className="text-gray-300 text-sm font-medium">
                  {selectedFile.name}
                </p>
                <p className="text-gray-500 text-xs">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
            )}

            {/* Hata Mesajı */}
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
                <span className="text-red-400 text-sm">{error}</span>
              </div>
            )}

            {/* Butonlar */}
            <div className="flex gap-3">
              <button
                onClick={handleConfirm}
                className="flex-1 py-3 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl font-semibold transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-[#e94560]/50 flex items-center justify-center gap-2"
              >
                <span>✅</span>
                Onayla
              </button>
              <button
                onClick={closeImageModal}
                className="flex-1 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/10"
              >
                İptal
              </button>
            </div>

            {/* Close Button */}
            <button
              onClick={closeImageModal}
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

      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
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

export default ProfileModal;
