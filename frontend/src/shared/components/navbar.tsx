import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/context/auth.context";
import ProfileModal from "../../features/user/components/profile.modal";
import { logoutRequest } from "../../features/auth/api/logout.api";

export const Navbar = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const isAuthenticated = localStorage.getItem("isAuthenticated");
  const username = localStorage.getItem("username") || "Kullanıcı";
  const email = localStorage.getItem("email") || "";
  const avatarUrl = localStorage.getItem("avatarUrl") || "";
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await logoutRequest();
    signOut();
    setIsProfileDropdownOpen(false);
    setIsMobileMenuOpen(false);
    setIsProfileModalOpen(false);
    navigate("/");
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsProfileDropdownOpen(false);
    setIsMobileMenuOpen(false);
    setIsProfileModalOpen(false);
  };

  const handleRegister = () => {
    navigate("/login", { state: { forRegister: true } });
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <nav className="relative z-50 bg-gradient-to-r from-[#0f3460] via-[#16213e] to-[#1a1a2e] border-b border-[#e94560] border-opacity-30 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-[70px]">
            {/* Logo Section - Left aligned */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#e94560] to-[#ff6b6b] flex items-center justify-center shadow-lg shadow-[#e94560]/30">
                <span className="text-white font-bold text-xl">S</span>
              </div>
              <span
                onClick={() => navigate("/")}
                className="text-2xl font-bold text-white tracking-wider drop-shadow-lg hover:text-[#e94560] transition-colors duration-300 cursor-pointer"
              >
                Seer
              </span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              {isAuthenticated === "true" ? (
                <>
                  {/* Navigation Links */}
                  <div className="flex items-center gap-1 mr-4">
                    <button
                      onClick={() => handleNavigation("/my-teams")}
                      className="px-4 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-200 text-sm font-medium"
                    >
                      My Teams
                    </button>
                  </div>

                  {/* Profile Section */}
                  <div className="relative">
                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(!isProfileDropdownOpen);
                      }}
                      className="flex items-center gap-3 group focus:outline-none"
                    >
                      {/* Avatar with Status */}
                      <div className="relative">
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#e94560] to-[#ff6b6b] flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-[#e94560]/30 group-hover:shadow-[#e94560]/50 transition-all duration-300 group-hover:scale-105 overflow-hidden">
                          {avatarUrl ? (
                            <img
                              src={`http://localhost:3000/api/v1/uploads/user-avatars/${avatarUrl}`}
                              alt="Avatar"
                              className="w-full h-full object-cover rounded-full"
                            />
                          ) : (
                            username.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-[#16213e] rounded-full"></div>
                      </div>

                      <div className="text-left hidden lg:block">
                        <p className="text-white text-sm font-medium leading-tight">
                          {username}
                        </p>
                        <p className="text-gray-400 text-xs truncate max-w-[120px]">
                          {email}
                        </p>
                      </div>

                      <svg
                        className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isProfileDropdownOpen ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>

                    {/* Profile Dropdown */}
                    {isProfileDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-64 bg-[#1a1a2e] rounded-2xl border border-[#e94560] border-opacity-20 shadow-2xl shadow-black/50 py-2 overflow-hidden animate-slideDown">
                        {/* User Info */}
                        <div className="px-4 py-3 border-b border-white/5">
                          <p className="text-white font-semibold">{username}</p>
                          <p className="text-gray-400 text-sm">{email}</p>
                        </div>

                        {/* Menu Items */}
                        <div className="py-1">
                          <button
                            onClick={() => {
                              setIsProfileDropdownOpen(false);
                              setIsProfileModalOpen(true);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-200 text-sm"
                          >
                            <span className="text-lg">👤</span>
                            Profilim
                          </button>
                          <button
                            onClick={() => handleNavigation("/settings")}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-200 text-sm"
                          >
                            <span className="text-lg">⚙️</span>
                            Ayarlar
                          </button>
                          <button
                            onClick={() => handleNavigation("/notifications")}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-200 text-sm"
                          >
                            <span className="text-lg">🔔</span>
                            Bildirimler
                            <span className="ml-auto bg-[#e94560] text-white text-xs px-2 py-0.5 rounded-full">
                              3
                            </span>
                          </button>
                        </div>

                        <div className="border-t border-white/5 py-1">
                          <button
                            onClick={handleSignOut}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-[#e94560] hover:bg-[#e94560] hover:text-white transition-all duration-200 text-sm font-medium"
                          >
                            <span className="text-lg">🚪</span>
                            Çıkış Yap
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* Unauthenticated Navigation Links */}
                  <button
                    onClick={() => navigate("/login")}
                    className="px-6 py-2 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-full text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-[#e94560]/50"
                  >
                    Giriş Yap
                  </button>
                  <button
                    onClick={handleRegister}
                    className="px-6 py-2 border-2 border-[#e94560] text-white rounded-full text-sm font-semibold transition-all duration-300 hover:bg-[#e94560] hover:scale-105"
                  >
                    Kayıt Ol
                  </button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-lg hover:bg-white/5 transition-all duration-200"
              aria-label="Menu"
            >
              <span
                className={`block w-6 h-0.5 bg-white transition-all duration-300 ${isMobileMenuOpen ? "rotate-45 translate-y-2" : ""}`}
              ></span>
              <span
                className={`block w-6 h-0.5 bg-white transition-all duration-300 ${isMobileMenuOpen ? "opacity-0" : ""}`}
              ></span>
              <span
                className={`block w-6 h-0.5 bg-white transition-all duration-300 ${isMobileMenuOpen ? "-rotate-45 -translate-y-2" : ""}`}
              ></span>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-[#1a1a2e] border-t border-[#e94560] border-opacity-20 shadow-2xl animate-slideDown">
            <div className="px-4 py-3 space-y-1">
              {isAuthenticated === "true" ? (
                <>
                  {/* Mobile User Info */}
                  <div className="flex items-center gap-3 px-3 py-3 mb-2 bg-white/5 rounded-xl">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#e94560] to-[#ff6b6b] flex items-center justify-center text-white font-bold text-xl">
                      {username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">
                        {username}
                      </p>
                      <p className="text-gray-400 text-sm truncate">{email}</p>
                    </div>
                  </div>

                  {/* Mobile Navigation Links */}
                  <button
                    onClick={() => handleNavigation("/dashboard")}
                    className="w-full flex items-center gap-3 px-3 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                  >
                    <span>📊</span>
                    Dashboard
                  </button>
                  <button
                    onClick={() => handleNavigation("/projects")}
                    className="w-full flex items-center gap-3 px-3 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                  >
                    <span>📁</span>
                    Projeler
                  </button>
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsProfileModalOpen(true);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                  >
                    <span>👤</span>
                    Profilim
                  </button>
                  <button
                    onClick={() => handleNavigation("/settings")}
                    className="w-full flex items-center gap-3 px-3 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                  >
                    <span>⚙️</span>
                    Ayarlar
                  </button>

                  <div className="pt-2 border-t border-white/5">
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-3 px-3 py-3 text-[#e94560] hover:bg-[#e94560] hover:bg-opacity-10 rounded-xl transition-all duration-200 font-medium"
                    >
                      <span>🚪</span>
                      Çıkış Yap
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      navigate("/login");
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-3 mt-2 bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-xl font-medium transition-all duration-200 hover:scale-[1.02]"
                  >
                    Giriş Yap
                  </button>
                  <button
                    onClick={handleRegister}
                    className="w-full flex items-center justify-center gap-2 px-3 py-3 border-2 border-[#e94560] text-white rounded-xl font-medium transition-all duration-200 hover:bg-[#e94560] hover:bg-opacity-10"
                  >
                    Kayıt Ol
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* CSS Animations */}
        <style>{`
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
          .animate-slideDown {
            animation: slideDown 0.2s ease-out;
          }
        `}</style>
      </nav>

      {/* Profile Modal - Ayrı component olarak kullanılıyor */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </>
  );
};

export default Navbar;
