import { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  MonitorSmartphone,
  Wrench,
  BarChart3,
  FileText,
  LogOut,
  LayoutDashboard,
  History,
  Menu,
  X,
  UserCog,
  Sparkles,
  Cpu,
  ShieldCheck,
  Terminal,
  Globe,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { AiAgentWidget } from '../AiAgentWidget';

export function AppLayout() {
  const { user, logoutWithApi } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    setIsMobileMenuOpen(false);
    await logoutWithApi();
    navigate('/login');
  };

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileMenuOpen]);

  const currentRole = user?.role;
  const isClient = currentRole === 'cliente';

  const menuItems = [
    { path: '/app/portal', label: 'Mi Portal', icon: Globe, clientOnly: true },
    {
      path: '/app/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      staffOnly: true,
    },
    { path: '/app/clientes', label: 'Clientes', icon: Users, staffOnly: true },
    {
      path: '/app/equipos',
      label: 'Equipos',
      icon: MonitorSmartphone,
      staffOnly: true,
    },
    {
      path: '/app/servicios',
      label: 'Servicios',
      icon: Wrench,
      staffOnly: true,
    },
    {
      path: '/app/actualizaciones',
      label: 'Actualizaciones',
      icon: Cpu,
      staffOnly: true,
    },
    {
      path: '/app/compatibilidad',
      label: 'Compatibilidad',
      icon: ShieldCheck,
      staffOnly: true,
    },
    {
      path: '/app/limpieza',
      label: 'Limpieza',
      icon: Sparkles,
      staffOnly: true,
    },
    {
      path: '/app/reportes',
      label: 'Reportes PDF',
      icon: FileText,
      staffOnly: true,
    },
    {
      path: '/app/estadisticas',
      label: 'Estadísticas',
      icon: BarChart3,
      staffOnly: true,
    },
    {
      path: '/app/logs',
      label: 'Logs de Acceso',
      icon: History,
      adminOnly: true,
    },
    {
      path: '/app/usuarios',
      label: 'Usuarios',
      icon: UserCog,
      adminOnly: true,
    },
  ];

  const visibleItems = menuItems.filter((item) => {
    if (item.clientOnly) return isClient;
    if (isClient) return false;
    if (item.adminOnly) return currentRole === 'admin';
    return true;
  });

  const homePath = isClient ? '/app/portal' : '/app/dashboard';
  const currentModule =
    menuItems
      .find((m) => m.path === location.pathname)
      ?.label.toLowerCase()
      .replace(/\s+/g, '-') || (isClient ? 'portal' : 'dashboard');

  return (
    <div className="dark-system flex min-h-dvh w-full overflow-x-clip bg-[#0a0a0a] font-mono text-sm text-[#00ff9d]">
      {/* SIDEBAR ESCRITORIO / TABLET HORIZONTAL */}
      <aside className="w-64 shrink-0 bg-[#121212] border-r border-[#2a2a2a] flex-col hidden md:flex">
        <div className="h-16 flex items-center px-4 border-b border-[#2a2a2a] bg-[#0a0a0a] shrink-0">
          <Link to={homePath} className="flex items-center gap-2 min-w-0">
            <Terminal className="text-[#00ff9d] h-5 w-5 shrink-0" />
            <span className="text-base lg:text-lg font-bold text-[#00ff9d] truncate">
              user@revtek:~#
            </span>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <p className="px-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 mt-2">
            ./modules
          </p>
          {visibleItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded transition-all duration-150 border border-transparent ${
                  isActive
                    ? 'bg-[#00ff9d]/10 text-[#00ff9d] border-[#00ff9d]/30'
                    : 'text-slate-400 hover:text-[#00ff9d] hover:bg-[#1a1a1a]'
                }`}
              >
                <span className="text-[#00ff9d] opacity-70 shrink-0">&gt;</span>
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#2a2a2a] bg-[#0a0a0a] shrink-0">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 shrink-0 bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center text-[#00ff9d] font-bold">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-200 truncate">
                {user?.fullName || 'Usuario'}
              </p>
              <p className="text-[10px] text-[#00ff9d] opacity-80 uppercase mt-0.5 truncate">
                [{currentRole || 'guest'}]
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full min-h-[40px] flex items-center justify-center gap-2 text-xs bg-[#1a1a1a] hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/50 border border-[#2a2a2a] text-slate-400 py-2 rounded transition-all"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" /> exit
          </button>
        </div>
      </aside>

      {/* DRAWER MÓVIL (< md) */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden font-mono"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/80"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <aside className="relative w-[min(18rem,85vw)] bg-[#121212] border-r border-[#2a2a2a] h-dvh flex flex-col z-10 min-w-0">
            <div className="h-14 px-4 border-b border-[#2a2a2a] flex justify-between items-center bg-[#0a0a0a] shrink-0">
              <span className="text-sm font-bold text-[#00ff9d] truncate">
                user@revtek:~#
              </span>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 text-slate-400 hover:text-[#00ff9d] shrink-0"
                aria-label="Cerrar menú"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {visibleItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded ${
                      isActive
                        ? 'bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30'
                        : 'text-slate-400 hover:text-[#00ff9d] hover:bg-[#1a1a1a]'
                    }`}
                  >
                    <span className="text-[#00ff9d] opacity-70 shrink-0">&gt;</span>
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-3 border-t border-[#2a2a2a] bg-[#0a0a0a] shrink-0">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 shrink-0 bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center text-[#00ff9d] font-bold text-xs">
                  {user?.fullName?.charAt(0)?.toUpperCase() || 'A'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-200 truncate">
                    {user?.fullName || 'Usuario'}
                  </p>
                  <p className="text-[10px] text-[#00ff9d] uppercase truncate">
                    [{currentRole || 'guest'}]
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full min-h-[40px] flex items-center justify-center gap-2 text-xs bg-[#1a1a1a] hover:bg-red-500/20 hover:text-red-400 border border-[#2a2a2a] text-slate-400 py-2 rounded transition-all"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" /> exit
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 min-w-0 flex flex-col overflow-x-clip bg-[#0a0a0a]">
        <header className="min-h-14 py-2 bg-[#121212] border-b border-[#2a2a2a] flex justify-between items-center gap-2 px-3 sm:px-4 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              className="md:hidden p-2 -ml-1 text-slate-400 hover:text-[#00ff9d] shrink-0"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-xs sm:text-sm text-slate-300 flex items-center gap-1 min-w-0 truncate">
              <span className="text-[#00ff9d] shrink-0">~/revtek/</span>
              <span className="truncate">{currentModule}</span>
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 text-[11px] sm:text-xs shrink-0">
            <span className="flex items-center gap-1.5 text-[#00ff9d]">
              <span className="w-2 h-2 rounded-full bg-[#00ff9d] animate-pulse shrink-0"></span>
              <span>ONLINE</span>
            </span>
            <span className="text-slate-400 hidden sm:inline">
              {new Date().toLocaleDateString()}
            </span>
          </div>
        </header>

        <div className="flex-1 min-w-0 overflow-x-clip p-3 sm:p-5 md:p-6 bg-[#0a0a0a]">
          <div className="max-w-[1600px] mx-auto w-full min-w-0">
            <Outlet />
          </div>
        </div>
      </main>

      {/* AGENTE INTELIGENTE REVTEK AI */}
      <AiAgentWidget />
    </div>
  );
}