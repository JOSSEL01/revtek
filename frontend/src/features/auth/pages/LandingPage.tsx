import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Monitor,
  Smartphone,
  Laptop,
  Wrench,
  HardDrive,
  FileText,
  BarChart3,
  Users,
  Terminal,
  Cpu,
  Globe,
  Send,
  X,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../../../api/api';
import { saveRemoteRequest } from '../../portal/ClientPortalPage';
import { TerminalCaptcha } from '../../../components/TerminalCaptcha';

export const LandingPage = () => {
  const navigate = useNavigate();
  const [isRemoteModalOpen, setIsRemoteModalOpen] = useState(false);
  const [remoteSubmitted, setRemoteSubmitted] = useState(false);
  const [remoteSubmitting, setRemoteSubmitting] = useState(false);
  const [remoteConfirmationMsg, setRemoteConfirmationMsg] = useState('');
  const [remoteError, setRemoteError] = useState('');

  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const [captchaRefresh, setCaptchaRefresh] = useState(0);

  const [remoteForm, setRemoteForm] = useState({
    name: '',
    email: '',
    country: '',
    deviceType: 'Laptop',
    summary: '',
  });

  const triggerCaptchaRefresh = () => {
    setCaptchaRefresh((prev) => prev + 1);
  };

  const openRemoteModal = () => {
    triggerCaptchaRefresh();
    setRemoteError('');
    setCaptchaError('');
    setRemoteSubmitted(false);
    setIsRemoteModalOpen(true);
  };

  const handleRemoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (remoteSubmitting) return;

    const cleanEmail = remoteForm.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setRemoteError(
        'Ingresa un correo electrónico válido para recibir respuesta.',
      );
      return;
    }

    if (!captchaToken || !captchaInput.trim()) {
      setCaptchaError('Completa la verificación CAPTCHA.');
      return;
    }

    const cleanName = remoteForm.name.trim();
    const cleanCountry = remoteForm.country.trim() || 'Remoto / Internacional';
    const cleanSummary = remoteForm.summary.trim();

    setRemoteSubmitting(true);
    setRemoteError('');
    setCaptchaError('');

    try {
      const res = await api.post<{ mensaje?: string }>('/auth/soporte-remoto', {
        nombre: cleanName,
        email: cleanEmail,
        paisCiudad: cleanCountry,
        tipoEquipo: remoteForm.deviceType,
        detalle: cleanSummary,
        captchaToken,
        captchaRespuesta: captchaInput.trim(),
      });

      saveRemoteRequest({
        name: cleanName,
        email: cleanEmail,
        country: cleanCountry,
        deviceType: remoteForm.deviceType,
        summary: cleanSummary,
      });

      setRemoteConfirmationMsg(
        res?.mensaje ||
          'Tu consulta de soporte remoto fue enviada correctamente. Revisa tu correo para la confirmación.',
      );
      setRemoteSubmitted(true);
      triggerCaptchaRefresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo enviar la solicitud remota.';
      triggerCaptchaRefresh();

      if (message.toLowerCase().includes('captcha')) {
        setCaptchaError(message);
      } else {
        setRemoteError(message);
      }
    } finally {
      setRemoteSubmitting(false);
    }
  };

  const resetRemoteModal = () => {
    setIsRemoteModalOpen(false);
    setRemoteSubmitted(false);
    setRemoteSubmitting(false);
    setRemoteConfirmationMsg('');
    setRemoteError('');
    setCaptchaError('');
    triggerCaptchaRefresh();
    setRemoteForm({
      name: '',
      email: '',
      country: '',
      deviceType: 'Laptop',
      summary: '',
    });
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#0a0a0a] font-mono text-[#00ff9d] overflow-x-clip">
      {/* NAVBAR Estilo Terminal */}
      <nav className="bg-[#121212] border-b border-[#2a2a2a] py-3 sm:py-4 px-4 sm:px-6 md:px-12 flex justify-between items-center gap-2 sticky top-0 z-40">
        <div
          className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0"
          onClick={() => navigate('/')}
        >
          <Terminal className="text-[#00ff9d] h-5 w-5 sm:h-6 sm:w-6 shrink-0" />
          <span className="text-sm sm:text-xl md:text-2xl font-bold tracking-tighter uppercase group-hover:text-white transition-colors truncate">
            user@revtek:~#
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 md:gap-6 text-xs sm:text-sm shrink-0">
          <Link
            to="/login"
            className="text-slate-400 hover:text-[#00ff9d] transition-colors px-2 py-1.5"
          >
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
            <span className="opacity-60">$</span> sudo apt-get install
            revtek-service
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-6xl font-extrabold mb-4 sm:mb-6 tracking-tight leading-tight text-white">
            Optimiza, Repara y <br className="hidden sm:block" /> Gestiona tus
            Equipos.
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-slate-400 mb-6 sm:mb-8 max-w-lg font-sans leading-relaxed">
            Revtek es el sistema integral para tu servicio técnico. Administra
            clientes, equipos, actualizaciones de hardware y software, todo en un
            solo lugar.
          </p>
          <div className="flex flex-wrap gap-3 sm:gap-4">
            <a
              href="#caracteristicas"
              className="btn-primary text-xs sm:text-sm px-4 sm:px-6 py-2.5 sm:py-3"
            >
              <Terminal size={16} /> Ejecutar_ayuda
            </a>
            <button
              type="button"
              onClick={openRemoteModal}
              className="btn-secondary text-xs sm:text-sm px-4 sm:px-5 py-2.5 sm:py-3"
            >
              <Globe size={16} className="text-[#00b8ff] shrink-0" />{' '}
              Solicitud_remota
            </button>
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
      <div
        id="caracteristicas"
        className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 md:px-12 bg-[#0a0a0a]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 sm:mb-12 border-l-4 border-[#00ff9d] pl-3 sm:pl-4">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-2">
              <Terminal size={22} className="text-[#00ff9d] shrink-0" /> cat
              features.log
            </h2>
            <p className="text-sm sm:text-base text-slate-400 font-sans">
              Un ecosistema completo diseñado para facilitar la gestión de tu
              taller técnico.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <Users className="text-[#00ff9d]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">
                Gestión de Clientes
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">
                Administra la información de tus clientes y mantén un historial
                de sus equipos.
              </p>
            </div>

            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <Wrench className="text-[#00b8ff]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">
                Servicios Técnicos
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">
                Registra reparaciones, limpieza física y digital, instalación de
                SO y más.
              </p>
            </div>

            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <HardDrive className="text-[#ff0055]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">
                Actualizaciones
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">
                Controla los cambios de hardware (RAM, SSD) y software de cada
                equipo.
              </p>
            </div>

            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <Cpu className="text-[#ffcc00]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">
                Compatibilidad
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">
                Evalúa si los componentes que deseas instalar son aptos para el
                equipo.
              </p>
            </div>

            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <FileText className="text-[#00ff9d]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">
                Reportes en PDF
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">
                Genera reportes detallados de servicios con un solo clic para tus
                clientes.
              </p>
            </div>

            <div className="p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] hover:border-[#00ff9d]/50 transition-colors group min-w-0">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-lg flex items-center justify-center mb-4 border border-[#2a2a2a] group-hover:border-[#00ff9d]/30">
                <BarChart3 className="text-[#00b8ff]" size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">
                Estadísticas
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed">
                Visualiza gráficos de rendimiento y tendencias de tu negocio.
              </p>
            </div>
          </div>

          {/* BLOQUE INFERIOR: ATENCIÓN REMOTA / CUENTAS EXTERNAS */}
          <div className="mt-8 sm:mt-10 p-5 sm:p-6 bg-[#121212] rounded-lg border border-[#2a2a2a] flex flex-col lg:flex-row lg:items-center justify-between gap-5 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs text-[#00b8ff] font-bold uppercase tracking-wider">
                // Atención a distancia y consultas remotas
              </p>
              <h3 className="text-base sm:text-lg font-bold text-white">
                ¿Estás en otro país o no puedes venir en persona?
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 font-sans max-w-2xl">
                Envía una consulta rápida con datos básicos de tu equipo o
                regístrate para tener acceso de usuario sin datos presenciales
                obligatorios.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={openRemoteModal}
                className="btn-secondary text-xs sm:text-sm"
              >
                <Globe size={16} className="text-[#00b8ff] shrink-0" /> Enviar
                consulta rápida
              </button>
              <Link to="/register" className="btn-primary text-xs sm:text-sm">
                Crear cuenta
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DE SOLICITUD REMOTA / FUERA DEL PAÍS */}
      {isRemoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#121212] border border-[#2a2a2a] rounded-md shadow-2xl w-full max-w-md p-5 sm:p-6 relative max-h-[90dvh] overflow-y-auto min-w-0">
            <button
              type="button"
              onClick={resetRemoteModal}
              className="p-2 absolute top-3 right-3 text-slate-400 hover:text-white"
              aria-label="Cerrar ventana"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-base sm:text-xl font-bold text-white mb-1 pr-8 flex items-center gap-2">
              <Globe className="text-[#00b8ff] shrink-0" size={20} />
              <span className="truncate">Soporte Remoto / Otro País</span>
            </h2>
            <p className="text-xs text-slate-400 mb-5 font-sans">
              Solo necesitas indicar datos básicos para orientarte o preparar tu
              caso a distancia.
            </p>

            {remoteSubmitted ? (
              <div className="space-y-4 text-center py-2">
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-md text-xs sm:text-sm text-slate-200 space-y-2">
                  <CheckCircle2 className="h-7 w-7 text-[#00ff9d] mx-auto" />
                  <p className="font-bold text-[#00ff9d]">
                    Solicitud remota registrada
                  </p>
                  <p className="font-sans text-slate-300">
                    {remoteConfirmationMsg}
                  </p>
                  <p className="font-sans text-slate-400 text-xs">
                    Gracias,{' '}
                    <span className="font-bold text-slate-200">
                      {remoteForm.name}
                    </span>{' '}
                    ({remoteForm.country || 'Internacional'}). Revisaremos tu
                    consulta sobre tu{' '}
                    <span className="font-bold text-slate-200">
                      {remoteForm.deviceType}
                    </span>
                    .
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetRemoteModal}
                  className="btn-primary w-full"
                >
                  Listo
                </button>
              </div>
            ) : (
              <form onSubmit={handleRemoteSubmit} className="space-y-4">
                <div>
                  <label className="form-label">Nombre o Alias</label>
                  <input
                    required
                    className="input-field"
                    placeholder="Ej. Carlos / Usuario remoto"
                    value={remoteForm.name}
                    onChange={(e) =>
                      setRemoteForm({ ...remoteForm, name: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="form-label">Correo electrónico</label>
                  <input
                    required
                    type="email"
                    className="input-field"
                    placeholder="ejemplo@correo.com"
                    value={remoteForm.email}
                    onChange={(e) =>
                      setRemoteForm({ ...remoteForm, email: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="form-label">País / Ciudad</label>
                    <input
                      className="input-field"
                      placeholder="Ej. Perú, Chile, Remoto"
                      value={remoteForm.country}
                      onChange={(e) =>
                        setRemoteForm({ ...remoteForm, country: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">Tipo de Equipo</label>
                    <select
                      className="input-field"
                      value={remoteForm.deviceType}
                      onChange={(e) =>
                        setRemoteForm({
                          ...remoteForm,
                          deviceType: e.target.value,
                        })
                      }
                    >
                      <option value="Laptop">Laptop</option>
                      <option value="PC">PC de Escritorio</option>
                      <option value="Celular">Celular</option>
                      <option value="Tablet">Tablet</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="form-label">
                    Detalle breve del problema o mejora
                  </label>
                  <textarea
                    required
                    rows={3}
                    className="input-field min-h-[84px]"
                    placeholder="Describe brevemente qué ocurre o qué necesitas..."
                    value={remoteForm.summary}
                    onChange={(e) =>
                      setRemoteForm({ ...remoteForm, summary: e.target.value })
                    }
                  />
                </div>

                <TerminalCaptcha
                  value={captchaInput}
                  onChange={(val) => {
                    setCaptchaInput(val);
                    if (captchaError) setCaptchaError('');
                  }}
                  onTokenChange={setCaptchaToken}
                  refreshSignal={captchaRefresh}
                  error={captchaError}
                />

                {remoteError && (
                  <p className="text-red-400 text-xs">{remoteError}</p>
                )}

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-3 border-t border-[#2a2a2a]">
                  <button
                    type="button"
                    onClick={resetRemoteModal}
                    className="btn-secondary w-full sm:w-auto"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={remoteSubmitting}
                    className="btn-primary w-full sm:w-auto disabled:opacity-50"
                  >
                    <Send size={15} />{' '}
                    {remoteSubmitting ? 'Enviando...' : 'Enviar consulta'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-[#121212] border-t border-[#2a2a2a] py-6 px-4 text-center mt-auto">
        <p className="text-slate-500 text-xs font-mono">
          © {new Date().getFullYear()} Revtek - Terminal de Gestión Técnica
          v1.0.0
        </p>
      </footer>
    </div>
  );
};