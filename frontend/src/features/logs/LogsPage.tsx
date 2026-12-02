import { useEffect, useState } from 'react';
import { logsService, type AccessLog } from './logsService';
import { Monitor, Smartphone, LogIn, LogOut, Search, History } from 'lucide-react';

export function LogsPage() {
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    logsService
      .list()
      .then(setLogs)
      .catch(() => setLogs([]));
  }, []);

  const filteredLogs = logs.filter(
    (log) =>
      log.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
            Logs de Acceso
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            // Historial de ingresos y salidas del sistema.
          </p>
        </div>
      </div>

      <div className="relative w-full sm:max-w-md min-w-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
        <input
          type="text"
          placeholder="Buscar por usuario o email..."
          className="w-full min-w-0 min-h-[42px] bg-[#1a1a1a] border border-[#2a2a2a] text-white pl-10 pr-4 py-2 rounded-md focus:border-[#00ff9d] focus:ring-1 focus:ring-[#00ff9d] outline-none transition font-mono text-xs sm:text-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-[#121212] border border-[#2a2a2a] rounded-md overflow-hidden min-w-0">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#1a1a1a] border-b border-[#2a2a2a]">
              <tr>
                <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                  Usuario
                </th>
                <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                  Evento
                </th>
                <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                  Dispositivo
                </th>
                <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                  Fecha y Hora
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a2a2a]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 sm:p-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <History className="h-10 w-10 sm:h-12 sm:w-12 text-slate-600 mb-3" />
                      <p className="text-sm sm:text-lg font-medium text-slate-400">
                        No hay registros de acceso
                      </p>
                      <p className="text-xs sm:text-sm mt-1 text-slate-500">
                        Los logs aparecerán aquí cuando inicies sesión.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-[#1a1a1a] transition-colors"
                  >
                    <td className="p-3 sm:p-4 text-xs sm:text-sm text-slate-200 font-mono whitespace-nowrap">
                      {log.email}
                    </td>
                    <td className="p-3 sm:p-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-sm border ${
                          log.event === 'ingreso'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {log.event === 'ingreso' ? (
                          <LogIn size={12} className="shrink-0" />
                        ) : (
                          <LogOut size={12} className="shrink-0" />
                        )}
                        {log.event === 'ingreso' ? 'INGRESO' : 'SALIDA'}
                      </span>
                    </td>
                    <td className="p-3 sm:p-4 text-xs sm:text-sm text-slate-400 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {log.browser === 'Móvil' ? (
                          <Smartphone size={14} className="shrink-0" />
                        ) : (
                          <Monitor size={14} className="shrink-0" />
                        )}
                        <span>{log.browser}</span>
                      </div>
                    </td>
                    <td className="p-3 sm:p-4 text-xs sm:text-sm text-slate-400 font-mono whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('es-ES')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}