import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, Search, Cpu, X, Pencil } from 'lucide-react';
import { updatesService } from './updatesService';
import { devicesService } from '../devices/devicesService';
import type { Update, Device } from '../../types';
import { TableSkeleton } from '../../components/TableSkeleton';
import { Toast } from '../../components/Toast';
import { ConfirmModal } from '../../components/ConfirmModal';
import { useAuthStore } from '../../store/authStore';

export function UpdatesPage() {
  const [updates, setUpdates] = useState<Update[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    deviceId: string;
    type: Update['type'];
    detail: string;
    cost: number;
  }>({
    deviceId: '',
    type: 'RAM',
    detail: '',
    cost: 0,
  });

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const user = useAuthStore((state) => state.user);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [updatesData, devicesData] = await Promise.all([
        updatesService.list(),
        devicesService.list(),
      ]);
      setUpdates(updatesData);
      setDevices(devicesData);
    } catch (err: unknown) {
      setToast({
        message:
          err instanceof Error
            ? err.message
            : 'Error al cargar actualizaciones',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (item?: Update) => {
    if (item) {
      setEditingId(String(item.id));
      setFormData({
        deviceId: String(item.deviceId),
        type: item.type,
        detail: item.detail,
        cost: Number(item.cost) || 0,
      });
    } else {
      setEditingId(null);
      setFormData({ deviceId: '', type: 'RAM', detail: '', cost: 0 });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updatesService.update(editingId, formData);
        setToast({
          message: 'Actualización editada correctamente',
          type: 'success',
        });
      } else {
        await updatesService.create(formData);
        setToast({ message: 'Actualización registrada', type: 'success' });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      setToast({
        message:
          err instanceof Error
            ? err.message
            : 'Error al guardar actualización',
        type: 'error',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await updatesService.delete(itemToDelete);
      await loadData();
      setToast({ message: 'Registro eliminado', type: 'success' });
    } catch (err: unknown) {
      setToast({
        message:
          err instanceof Error ? err.message : 'Error al eliminar registro',
        type: 'error',
      });
    } finally {
      setItemToDelete(null);
    }
  };

  const getDeviceName = (id: string | number) => {
    const device = devices.find((d) => String(d.id) === String(id));
    return device ? `${device.brand} ${device.model}` : 'Equipo Desconocido';
  };

  const filteredUpdates = updates.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      u.type.toLowerCase().includes(q) ||
      u.detail.toLowerCase().includes(q) ||
      getDeviceName(u.deviceId).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
            Actualizaciones de Hardware/Software
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            // Gestiona las mejoras aplicadas a los equipos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="btn-primary w-full sm:w-fit shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" /> Nueva Actualización
        </button>
      </div>

      <div className="relative w-full sm:max-w-md min-w-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar actualización..."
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
                    Componente
                  </th>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                    Detalle
                  </th>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                    Costo
                  </th>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider text-right">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a2a2a]">
                {filteredUpdates.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 sm:p-12 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <Cpu className="h-10 w-10 sm:h-12 sm:w-12 text-slate-600 mb-3" />
                        <p className="text-sm sm:text-lg font-medium text-slate-400">
                          No hay actualizaciones registradas
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredUpdates.map((update) => (
                    <tr
                      key={update.id}
                      className="hover:bg-[#1a1a1a] transition-colors"
                    >
                      <td className="p-3 sm:p-4 text-xs sm:text-sm text-[#00b8ff] font-mono whitespace-nowrap">
                        {getDeviceName(update.deviceId)}
                      </td>
                      <td className="p-3 sm:p-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 bg-[#ffcc00]/10 text-[#ffcc00] border border-[#ffcc00]/30 text-xs font-medium rounded-sm">
                          {update.type}
                        </span>
                      </td>
                      <td className="p-3 sm:p-4 text-xs sm:text-sm text-slate-400 truncate max-w-[180px] sm:max-w-[300px]">
                        {update.detail}
                      </td>
                      <td className="p-3 sm:p-4 text-xs sm:text-sm font-medium text-slate-300 font-mono whitespace-nowrap">
                        Bs. {update.cost}
                      </td>
                      <td className="p-3 sm:p-4 text-right whitespace-nowrap">
                        <div className="flex justify-end gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenModal(update)}
                            className="p-2 text-slate-400 hover:text-[#00b8ff] hover:bg-[#00b8ff]/10 rounded transition-colors"
                            title="Editar Actualización"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {user?.role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => setItemToDelete(String(update.id))}
                              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                              title="Eliminar Actualización"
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
                <Cpu className="text-[#00ff9d] shrink-0" />
              )}
              <span className="truncate">
                {editingId
                  ? 'Editar Actualización'
                  : 'Registrar Actualización'}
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

              <div>
                <label className="form-label">Tipo de Mejora</label>
                <select
                  className="input-field"
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      type: e.target.value as Update['type'],
                    })
                  }
                >
                  <option value="RAM">Memoria RAM</option>
                  <option value="SSD">Disco SSD</option>
                  <option value="SO">Sistema Operativo</option>
                  <option value="Software">Software</option>
                </select>
              </div>

              <div>
                <label className="form-label">Detalle</label>
                <input
                  required
                  className="input-field"
                  placeholder="Ej. 8GB a 16GB RAM"
                  value={formData.detail}
                  onChange={(e) =>
                    setFormData({ ...formData, detail: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="form-label">Costo (Bs/USD)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  className="input-field"
                  placeholder="0.00"
                  value={formData.cost}
                  onChange={(e) =>
                    setFormData({ ...formData, cost: Number(e.target.value) })
                  }
                />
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
                  {editingId ? 'Actualizar Registro' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Eliminar Actualización"
        message="¿Estás seguro de que deseas eliminar este registro de actualización?"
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