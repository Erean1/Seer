import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/context/auth.context";

export const WelcomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen bg-[#1a1a2e] font-['Segoe_UI',Tahoma,Geneva,Verdana,sans-serif]">
      {/* HERO BÖLÜMÜ - Monitoring Temalı Arka Plan */}
      <section
        className="relative w-full h-[calc(100vh-70px)] min-h-[500px] bg-cover bg-center bg-no-repeat flex items-center justify-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop')",
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-[#1a1a2e] bg-opacity-75 backdrop-blur-[2px]"></div>

        {/* İçerik */}
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between w-[90%] max-w-[1200px] px-4 md:px-10 py-10 gap-8 md:gap-10">
          {!isAuthenticated ? (
            // Giriş yapılmamışsa: Varsayılan içerik
            <>
              {/* Sol taraf: yazılar */}
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] leading-tight">
                  Gerçek Zamanlı <br />
                  <span className="text-[#e94560]">Sistem İzleme</span>
                </h1>
                <p className="text-lg sm:text-xl text-[#e0e0e0] opacity-90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)] leading-relaxed">
                  Seer'in sunduğu hızlı çözümleri kullanarak uygulamanızı daha
                  verimli kontrol edin
                </p>
              </div>

              {/* Sağ taraf: buton */}
              <div className="flex-shrink-0">
                <button
                  onClick={() => navigate("/login")}
                  className="bg-gradient-to-r from-[#e94560] to-[#c23152] text-white px-8 sm:px-12 py-4 rounded-full text-lg sm:text-xl font-bold cursor-pointer transition-all duration-300 ease-in-out shadow-[0_8px_24px_rgba(233,69,96,0.4)] hover:shadow-[0_12px_32px_rgba(233,69,96,0.6)] hover:-translate-y-1 hover:scale-105 active:scale-95 uppercase tracking-wider whitespace-nowrap"
                >
                  Şimdi Başlayın
                </button>
              </div>
            </>
          ) : (
            // Giriş yapılmışsa: Boş alan (ileride TeamComponent gelecek)
            <div className="flex-1 text-center md:text-left">
              {/* Bu alan ileride TeamComponent için ayrıldı */}
              <div className="min-h-[200px] flex items-center justify-center">
                <p className="text-white text-xl opacity-50">
                  {/* İstersen buraya geçici bir mesaj koyabilirsin */}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default WelcomePage;
