import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/context/auth.context";

export const WelcomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#1a1a2e] font-['Segoe_UI',Tahoma,Geneva,Verdana,sans-serif]">
      {/* HERO BÖLÜMÜ - Full Screen Background */}
      <section
        className="relative w-full h-screen min-h-[600px] bg-cover bg-center bg-no-repeat flex items-center justify-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop')",
        }}
      >
        {/* Overlay - Navbar'ın altında kalacak */}
        <div className="absolute inset-0 bg-[#1a1a2e] bg-opacity-75 backdrop-blur-[2px]"></div>

        {/* İçerik */}
        <div className="relative z-10 flex flex-col items-center justify-center w-[90%] max-w-[1200px] px-4 md:px-10 py-10 text-center">
          {!isAuthenticated ? (
            <>
              {/* Ana Başlık */}
              <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] leading-tight">
                Real-Time <br />
                <span className="text-[#e94560]">System Monitoring</span>
              </h1>

              {/* Alt Başlık */}
              <p className="text-lg sm:text-xl md:text-2xl text-[#e0e0e0] opacity-90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)] max-w-3xl mb-10">
                Monitor your systems in real-time with Seer's powerful
                solutions. Stay ahead of issues before they become problems.
              </p>

              {/* Butonlar */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => navigate("/login")}
                  className="bg-gradient-to-r from-[#e94560] to-[#c23152] text-white px-8 sm:px-12 py-4 rounded-full text-lg sm:text-xl font-bold cursor-pointer transition-all duration-300 ease-in-out shadow-[0_8px_24px_rgba(233,69,96,0.4)] hover:shadow-[0_12px_32px_rgba(233,69,96,0.6)] hover:-translate-y-1 hover:scale-105 active:scale-95 uppercase tracking-wider"
                >
                  Let's Begin
                </button>
                <button
                  onClick={() => {
                    document
                      .getElementById("features")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="bg-transparent border-2 border-white/30 text-white px-8 sm:px-12 py-4 rounded-full text-lg sm:text-xl font-semibold cursor-pointer transition-all duration-300 ease-in-out hover:bg-white/10 hover:border-[#e94560] hover:scale-105 active:scale-95 tracking-wider"
                >
                  Learn More ↓
                </button>
              </div>
            </>
          ) : (
            // Giriş yapılmışsa: Boş alan
            <div className="flex-1 text-center">
              <div className="min-h-[200px] flex items-center justify-center">
                <p className="text-white text-xl opacity-50">
                  {/* İleride TeamComponent gelecek */}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* WHAT CAN YOU EXPECT BÖLÜMÜ */}
      {!isAuthenticated && (
        <section id="features" className="py-20 px-4 bg-[#16213e]">
          <div className="max-w-7xl mx-auto">
            {/* Başlık */}
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
                What Can You <span className="text-[#e94560]">Expect</span>
              </h2>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                Discover the powerful features that Seer offers to help you
                monitor and manage your systems effectively.
              </p>
            </div>

            {/* Kart Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Kart 1 */}
              <div className="group bg-[#1a1a2e] rounded-2xl border border-[#e94560]/20 hover:border-[#e94560]/50 transition-all duration-300 hover:shadow-xl hover:shadow-[#e94560]/10 hover:-translate-y-2 overflow-hidden p-8">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#e94560]/20 to-[#ff6b6b]/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-3xl">📊</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#e94560] transition-colors duration-200">
                  Kart Başlığı 1
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {/* Burayı sen dolduracaksın */}
                  Kart içeriğini buraya yazabilirsin. Özellikleri, avantajları
                  veya açıklamaları ekleyebilirsin.
                </p>
              </div>

              {/* Kart 2 */}
              <div className="group bg-[#1a1a2e] rounded-2xl border border-[#e94560]/20 hover:border-[#e94560]/50 transition-all duration-300 hover:shadow-xl hover:shadow-[#e94560]/10 hover:-translate-y-2 overflow-hidden p-8">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#e94560]/20 to-[#ff6b6b]/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-3xl">⚡</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#e94560] transition-colors duration-200">
                  Kart Başlığı 2
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {/* Burayı sen dolduracaksın */}
                  Kart içeriğini buraya yazabilirsin. Özellikleri, avantajları
                  veya açıklamaları ekleyebilirsin.
                </p>
              </div>

              {/* Kart 3 */}
              <div className="group bg-[#1a1a2e] rounded-2xl border border-[#e94560]/20 hover:border-[#e94560]/50 transition-all duration-300 hover:shadow-xl hover:shadow-[#e94560]/10 hover:-translate-y-2 overflow-hidden p-8">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#e94560]/20 to-[#ff6b6b]/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-3xl">🛡️</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#e94560] transition-colors duration-200">
                  Kart Başlığı 3
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {/* Burayı sen dolduracaksın */}
                  Kart içeriğini buraya yazabilirsin. Özellikleri, avantajları
                  veya açıklamaları ekleyebilirsin.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default WelcomePage;
