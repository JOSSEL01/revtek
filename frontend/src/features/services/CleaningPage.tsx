import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, Search, Sparkles, X, Pencil } from 'lucide-react';
import { cleaningService } from './cleaningService';
import { devicesService } from '../devices/devicesService';
import type { Cleaning, Device } from '../../types';
import { TableSkeleton } from '../../components/TableSkeleton';
import { Toast } from '../../components/Toast';
import { ConfirmModal } from '../../components/ConfirmModal';
import { useAuthStore } from '../../store/authStore';

export function CleaningPage() {
  const [items, setItems] = useState<Cleaning[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    deviceId: string;
    type: 'fisica' | 'digital';
    notes: string;
    date: string;
  }>({
    deviceId: '',
    type: 'fisica',
    notes: '',
    date: new Date().toISOString().split('T')[0],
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
      const [cleaningData, devicesData] = await Promise.all([
        cleaningService.list(),
        devicesService.list(),
      ]);
      setItems(cleaningData);
      setDevices(devicesData);
    } catch (err: unknown) {
      setToast({
        message:
          err instanceof Error ? err.message : 'Error al cargar registros',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (item?: Cleaning) => {
    if (item) {
      setEditingId(String(item.id));
      setFormData({
        deviceId: String(item.deviceId),
        type: item.type,
        notes: item.notes,
        date: item.date || new Date().toISOString().split('T')[0],
      });
    } else {
      setEditingId(null);
      setFormData({
        deviceId: '',
        type: 'fisica',
        notes: '',
        date: new Date().toISOString().split('T')[0],
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await cleaningService.update(editingId, formData);
        setToast({
          message: 'Registro actualizado correctamente',
          type: 'success',
        });
      } else {
        await cleaningService.create(formData);
        setToast({
          message: 'Limpieza registrada exitosamente',
          type: 'success',
        });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      setToast({
        message:
          err instanceof Error ? err.message : 'Error al guardar registro',
        type: 'error',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await cleaningService.delete(itemToDelete);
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

  const filteredItems = items.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.type.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q) ||
      getDeviceName(item.deviceId).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
            Gestión de Limpieza
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            // Registra la limpieza física y digital de los equipos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="btn-primary w-full sm:w-fit shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" /> Nuevo Registro
        </button>
      </div>

      <div className="relative w-full sm:max-w-md min-w-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar limpieza..."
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
                    Tipo
                  </th>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                    Notas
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
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 sm:p-12 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <Sparkles className="h-10 w-10 sm:h-12 sm:w-12 text-slate-600 mb-3" />
                        <p className="text-sm sm:text-lg font-medium text-slate-400">
                          No hay registros de limpieza
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#1a1a1a] transition-colors"
                    >
                      <td className="p-3 sm:p-4 text-xs sm:text-sm text-[#00b8ff] font-mono whitespace-nowrap">
                        {getDeviceName(item.deviceId)}
                      </td>
                      <td className="p-3 sm:p-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 text-xs font-medium rounded-sm capitalize border ${
                            item.type === 'fisica'
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          }`}
                        >
                          {item.type}
                        </span>
                      </td>
                      <td className="p-3 sm:p-4 text-xs sm:text-sm text-slate-400 truncate max-w-[180px] sm:max-w-[300px]">
                        {item.notes}
                      </td>
                      <td className="p-3 sm:p-4 text-xs sm:text-sm text-slate-400 font-mono whitespace-nowrap">
                        {item.date}
                      </td>
                      <td className="p-3 sm:p-4 text-right whitespace-nowrap">
                        <div className="flex justify-end gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenModal(item)}
                            className="p-2 text-slate-400 hover:text-[#00b8ff] hover:bg-[#00b8ff]/10 rounded transition-colors"
                            title="Editar Registro"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {user?.role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => setItemToDelete(String(item.id))}
                              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                              title="Eliminar Registro"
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
                <Sparkles className="text-[#00ff9d] shrink-0" />
              )}
              <span className="truncate">
                {editingId ? 'Editar Registro' : 'Registrar Limpieza'}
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
                <label className="form-label">Tipo de Limpieza</label>
                <select
                  className="input-field"
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      type: e.target.value as 'fisica' | 'digital',
                    })
                  }
                >
                  <option value="fisica">
                    Física (Aire comprimido, pasta térmica)
                  </option>
                  <option value="digital">
                    Digital (Antivirus, optimización)
                  </option>
                </select>
              </div>

              <div>
                <label className="form-label">Notas adicionales</label>
                <input
                  required
                  className="input-field"
                  placeholder="Detalles de la limpieza..."
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="form-label">Fecha</label>
                <input
                  required
                  type="date"
                  className="input-field"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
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
                  {editingId ? 'Actualizar Registro' : 'Guardar Registro'}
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
        title="Eliminar Registro"
        message="¿Estás seguro de que deseas eliminar este registro de limpieza?"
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