import { useEffect, useState, type FormEvent } from 'react';
import {
  Plus,
  Trash2,
  ShieldCheck,
  Search,
  X,
  Pencil,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { compatibilityService } from './compatibilityService';
import { devicesService } from '../devices/devicesService';
import type { CompatibilityCheck, Device } from '../../types';
import { TableSkeleton } from '../../components/TableSkeleton';
import { Toast } from '../../components/Toast';
import { ConfirmModal } from '../../components/ConfirmModal';
import { useAuthStore } from '../../store/authStore';

export function CompatibilityPage() {
  const [checks, setChecks] = useState<CompatibilityCheck[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    deviceId: '',
    ramUpgrade: false,
    ssdUpgrade: false,
    osUpgrade: false,
  });

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);
  const [checkToDelete, setCheckToDelete] = useState<string | null>(null);

  const user = useAuthStore((state) => state.user);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [checksData, devicesData] = await Promise.all([
        compatibilityService.list(),
        devicesService.list(),
      ]);
      setChecks(checksData);
      setDevices(devicesData);
    } catch (err: unknown) {
      setToast({
        message:
          err instanceof Error
            ? err.message
            : 'Error al cargar evaluaciones',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (item?: CompatibilityCheck) => {
    if (item) {
      setEditingId(String(item.id));
      setFormData({
        deviceId: String(item.deviceId),
        ramUpgrade: item.ramUpgrade,
        ssdUpgrade: item.ssdUpgrade,
        osUpgrade: item.osUpgrade,
      });
    } else {
      setEditingId(null);
      setFormData({
        deviceId: '',
        ramUpgrade: false,
        ssdUpgrade: false,
        osUpgrade: false,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    let result = 'Básico (No recomendado)';
    if (formData.ramUpgrade && formData.ssdUpgrade)
      result = 'Óptimo para Actualizar';
    else if (formData.ssdUpgrade) result = 'Compatible con mejora de disco';
    else if (formData.ramUpgrade) result = 'Compatible con mejora de RAM';
    else if (formData.osUpgrade) result = 'Compatible con nuevo SO';

    try {
      if (editingId) {
        await compatibilityService.update(editingId, { ...formData, result });
        setToast({ message: 'Evaluación actualizada', type: 'success' });
      } else {
        await compatibilityService.create({
          ...formData,
          result,
          date: new Date().toISOString().split('T')[0],
        });
        setToast({ message: 'Evaluación guardada', type: 'success' });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      setToast({
        message:
          err instanceof Error ? err.message : 'Error al guardar evaluación',
        type: 'error',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!checkToDelete) return;
    try {
      await compatibilityService.delete(checkToDelete);
      await loadData();
      setToast({ message: 'Registro eliminado', type: 'success' });
    } catch (err: unknown) {
      setToast({
        message:
          err instanceof Error ? err.message : 'Error al eliminar registro',
        type: 'error',
      });
    } finally {
      setCheckToDelete(null);
    }
  };

  const getDeviceName = (id: string | number) => {
    const device = devices.find((d) => String(d.id) === String(id));
    return device ? `${device.brand} ${device.model}` : 'Equipo Desconocido';
  };

  const filteredChecks = checks.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.result.toLowerCase().includes(q) ||
      getDeviceName(c.deviceId).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
            Evaluación de Compatibilidad
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            // Determina si un equipo soporta mejoras de hardware o software.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="btn-primary w-full sm:w-fit shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" /> Nueva Evaluación
        </button>
      </div>

      <div className="relative w-full sm:max-w-md min-w-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar evaluación..."
          className="w-full min-w-0 min-h-[42px] bg-[#1a1a1a] border border-[#2a2a2a] text-white pl-10 pr-4 py-2 rounded-md focus:border-[#00ff9d] focus:ring-1 focus:ring-[#00ff9d] outline-none transition font-mono text-xs sm:text-sm"
        />
      </div>

      <div className="bg-[#121212] border border-[#2a2a2a] rounded-md overflow-hidden min-w-0">
        {isLoading ? (
          <TableSkeleton />
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#1a1a1a] border-b border-[#2a2a2a]">
                <tr>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                    Equipo
                  </th>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                    Resultado
                  </th>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider text-right">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a2a2a]">
                {filteredChecks.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 sm:p-12 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <ShieldCheck className="h-10 w-10 sm:h-12 sm:w-12 text-slate-600 mb-3" />
                        <p className="text-sm sm:text-lg font-medium text-slate-400">
                          No hay evaluaciones registradas
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredChecks.map((check) => (
                    <tr
                      key={check.id}
                      className="hover:bg-[#1a1a1a] transition-colors"
                    >
                      <td className="p-3 sm:p-4 text-xs sm:text-sm text-[#00b8ff] font-mono whitespace-nowrap">
                        {getDeviceName(check.deviceId)}
                      </td>
                      <td className="p-3 sm:p-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-sm border ${
                            check.result.includes('Óptimo')
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : check.result.includes('Compatible')
                                ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                                : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          {check.result.includes('Óptimo') ? (
                            <CheckCircle2 size={12} className="shrink-0" />
                          ) : (
                            <XCircle size={12} className="shrink-0" />
                          )}
                          {check.result}
                        </span>
                      </td>
                      <td className="p-3 sm:p-4 text-xs sm:text-sm text-slate-400 font-mono whitespace-nowrap">
                        {check.date}
                      </td>
                      <td className="p-3 sm:p-4 text-right whitespace-nowrap">
                        <div className="flex justify-end gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenModal(check)}
                            className="p-2 text-slate-400 hover:text-[#00b8ff] hover:bg-[#00b8ff]/10 rounded transition-colors"
                            title="Editar Evaluación"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {user?.role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => setCheckToDelete(String(check.id))}
                              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                              title="Eliminar Evaluación"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-[#121212] border border-[#2a2a2a] rounded-md shadow-2xl w-full max-w-md p-4 sm:p-6 relative max-h-[90dvh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="p-2 absolute top-3 right-3 text-slate-400 hover:text-white"
              aria-label="Cerrar modal"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-base sm:text-xl font-bold text-white mb-5 sm:mb-6 flex items-center gap-2 pr-8">
              {editingId ? (
                <Pencil className="text-[#00b8ff] shrink-0" />
              ) : (
                <ShieldCheck className="text-[#00ff9d] shrink-0" />
              )}
              <span className="truncate">
                {editingId
                  ? 'Editar Evaluación'
                  : 'Evaluar Compatibilidad'}
              </span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label">Equipo</label>
                <select
                  required
                  className="input-field"
                  value={formData.deviceId}
                  onChange={(e) =>
                    setFormData({ ...formData, deviceId: e.target.value })
                  }
                >
                  <option value="" disabled>
                    Seleccione un equipo...
                  </option>
                  {devices.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.brand} {d.model} ({d.type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3 p-3.5 sm:p-4 bg-[#1a1a1a] rounded-md border border-[#2a2a2a]">
                <p className="text-xs font-bold text-[#00ff9d] uppercase tracking-wider mb-2">
                  Mejoras a evaluar:
                </p>

                <label className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={formData.ramUpgrade}
                    onChange={(e) =>
                      setFormData({ ...formData, ramUpgrade: e.target.checked })
                    }
                    className="w-4 h-4 shrink-0 rounded border-[#2a2a2a] bg-[#121212] text-[#00ff9d] focus:ring-[#00ff9d]"
                  />
                  <span>¿Soporta ampliación de RAM?</span>
                </label>

                <label className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={formData.ssdUpgrade}
                    onChange={(e) =>
                      setFormData({ ...formData, ssdUpgrade: e.target.checked })
                    }
                    className="w-4 h-4 shrink-0 rounded border-[#2a2a2a] bg-[#121212] text-[#00ff9d] focus:ring-[#00ff9d]"
                  />
                  <span>¿Soporta disco SSD?</span>
                </label>

                <label className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={formData.osUpgrade}
                    onChange={(e) =>
                      setFormData({ ...formData, osUpgrade: e.target.checked })
                    }
                    className="w-4 h-4 shrink-0 rounded border-[#2a2a2a] bg-[#121212] text-[#00ff9d] focus:ring-[#00ff9d]"
                  />
                  <span>¿Soporta nuevo Sistema Operativo?</span>
                </label>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 sm:gap-3 mt-6 pt-4 border-t border-[#2a2a2a]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary w-full sm:w-auto"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary w-full sm:w-auto"
                >
                  {editingId ? 'Actualizar Evaluación' : 'Evaluar y Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!checkToDelete}
        onClose={() => setCheckToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Eliminar Evaluación"
        message="¿Estás seguro de que deseas eliminar esta evaluación?"
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}