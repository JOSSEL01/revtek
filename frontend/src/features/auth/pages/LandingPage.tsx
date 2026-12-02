import { useNavigate, Link } from 'react-router-dom';
import { Monitor, Smartphone, Laptop, Wrench, HardDrive, FileText, BarChart3, Users, Terminal, Cpu } from 'lucide-react';

export const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh flex flex-col bg-[#0a0a0a] font-mono text-[#00ff9d] overflow-x-clip">
      
      {/* NAVBAR Estilo Terminal */}
      <nav className="bg-[#121212] border-b border-[#2a2a2a] py-3 sm:py-4 px-4 sm:px-6 md:px-12 flex justify-between items-center gap-2 sticky top-0 z-50">
        <div className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0" onClick={() => navigate('/')}>
          <Terminal className="text-[#00ff9d] h-5 w-5 sm:h-6 sm:w-6 shrink-0" />
          <span className="text-sm sm:text-xl md:text-2xl font-bold tracking-tighter uppercase group-hover:text-white transition-colors truncate">
            user@revtek:~#
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 md:gap-6 text-xs sm:text-sm shrink-0">
          <Link to="/login" className="text-slate-400 hover:text-[#00ff9d] transition-colors px-2 py-1.5">
            ./login.sh
          </Link>
          <Link 
            to="/register"
            className="bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded hover:bg-[#00ff9d] hover:text-black transition-all whitespace-nowrap"
          >
            ./register.sh
          </Link>
        </div>
      </nav>

      {/* HERO SECTION */}
      <div className="flex flex-col md:flex-row relative overflow-hidden text-white border-b border-[#2a2a2a]">
        <div className="w-full md:w-1/2 relative z-10 px-4 py-10 sm:px-8 sm:py-14 md:p-14 lg:p-20 flex flex-col justify-center min-w-0">
          <div className="text-[#00ff9d] mb-3 sm:mb-4 text-xs sm:text-sm break-all sm:break-normal">
            <span className="opacity-60">$</span> sudo apt-get install revtek-service
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-6xl font-extrabold mb-4 sm:mb-6 tracking-tight leading-tight text-white">
            Optimiza, Repara y <br className="hidden sm:block" /> Gestiona tus Equipos.
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-slate-400 mb-6 sm:mb-8 max-w-lg font-sans leading-relaxed">
            Revtek es el sistema integral para tu servicio técnico. Administra clientes, equipos, actualizaciones de hardware y software, todo en un solo lugar.
          </p>
          <div className="flex flex-wrap gap-3 sm:gap-4">
            <a 
              href="#caracteristicas"
              className="btn-primary text-xs sm:text-sm px-4 sm:px-6 py-2.5 sm:py-3"
            >
              <Terminal size={16} /> Ejecutar_ayuda
            </a>
          </div>
        </div>

        <div className="w-full md:w-1/2 relative z-10 flex items-center justify-center px-4 py-8 sm:p-10 md:p-12 bg-[#121212]/50 min-w-0">
          <div className="flex items-center justify-center gap-4 sm:gap-6 bg-[#1a1a1a] p-5 sm:p-8 rounded-xl border border-[#2a2a2a] shadow-2xl max-w-full">
            <Monitor className="w-10 h-10 sm:w-14 sm:h-14 lg:w-[60px] lg:h-[60px] text-[#00ff9d] opacity-85 shrink-0" />
            <Laptop className="w-10 h-10 sm:w-14 sm:h-14 lg:w-[60px] lg:h-[60px] text-[#00b8ff] opacity-85 shrink-0" />
            <Smartphone className="w-10 h-10 sm:w-14 sm:h-14 lg:w-[60px] lg:h-[60px] text-[#ff0055] opacity-85 shrink-0" />
          </div>
        </div>
      </div>

      {/* SECCIÓN DE CARACTERÍSTICAS */}
      <div id="caracteristicas" className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 md:px-12 bg-[#0a0a0a]">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 sm:mb-12 border-l-4 border-[#00ff9d] pl-3 sm:pl-4">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-2">
              <Terminal size={22} className="text-[#00ff9d] shrink-0"/> cat features.log
            </h2>
            <p className="text-sm sm:text-base text-slate-400 font-sans">Un ecosistema completo diseñado para facilitar la gestión de tu taller técnico.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <Users className="text-[#00ff9d]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">Gestión de Clientes</h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">Administra la información de tus clientes y mantén un historial de sus equipos.</p>
            </div>

            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <Wrench className="text-[#00b8ff]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">Servicios Técnicos</h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">Registra reparaciones, limpieza física y digital, instalación de SO y más.</p>
            </div>

            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <HardDrive className="text-[#ff0055]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">Actualizaciones</h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">Controla los cambios de hardware (RAM, SSD) y software de cada equipo.</p>
            </div>

            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <Cpu className="text-[#ffcc00]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">Compatibilidad</h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">Evalúa si los componentes que deseas instalar son aptos para el equipo.</p>
            </div>

            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <FileText className="text-[#00ff9d]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">Reportes en PDF</h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">Genera reportes detallados de servicios con un solo clic para tus clientes.</p>
            </div>

            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <BarChart3 className="text-[#00b8ff]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">Estadísticas</h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">Visualiza gráficos de rendimiento y tendencias de tu negocio.</p>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="bg-[#121212] border-t border-[#2a2a2a] py-6 px-4 text-center mt-auto">
        <p className="text-slate-500 text-xs font-mono">© {new Date().getFullYear()} Revtek - Terminal de Gestión Técnica v1.0.0</p>
      </footer>
    </div>
  );
};