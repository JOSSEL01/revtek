import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, Search, MonitorSmartphone, X, Pencil } from 'lucide-react';
import { devicesService } from './devicesService';
import { clientsService } from '../clients/clientsService';
import type { Device, Client, DeviceStatus } from '../../types';
import { TableSkeleton } from '../../components/TableSkeleton';
import { Toast } from '../../components/Toast';
import { ConfirmModal } from '../../components/ConfirmModal';
import { useAuthStore } from '../../store/authStore';

export function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    clientId: string;
    type: string;
    brand: string;
    model: string;
    specs: string;
    status: DeviceStatus;
  }>({
    clientId: '',
    type: 'Laptop',
    brand: '',
    model: '',
    specs: '',
    status: 'en_reparacion',
  });

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);
  const [deviceToDelete, setDeviceToDelete] = useState<string | null>(null);

  const user = useAuthStore((state) => state.user);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [devicesData, clientsData] = await Promise.all([
        devicesService.list(),
        clientsService.list(),
      ]);
      setDevices(devicesData);
      setClients(clientsData);
    } catch (err: unknown) {
      setToast({
        message: err instanceof Error ? err.message : 'Error al cargar equipos',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (device?: Device) => {
    if (device) {
      setEditingId(String(device.id));
      setFormData({
        clientId: String(device.clientId),
        type: device.type,
        brand: device.brand,
        model: device.model,
        specs: device.specs,
        status: device.status,
      });
    } else {
      setEditingId(null);
      setFormData({
        clientId: '',
        type: 'Laptop',
        brand: '',
        model: '',
        specs: '',
        status: 'en_reparacion',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await devicesService.update(editingId, formData);
        setToast({
          message: 'Equipo actualizado correctamente',
          type: 'success',
        });
      } else {
        await devicesService.create(formData);
        setToast({
          message: 'Equipo registrado exitosamente',
          type: 'success',
        });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      setToast({
        message: err instanceof Error ? err.message : 'Error al guardar equipo',
        type: 'error',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deviceToDelete) return;
    try {
      await devicesService.delete(deviceToDelete);
      await loadData();
      setToast({ message: 'Equipo eliminado', type: 'success' });
    } catch (err: unknown) {
      setToast({
        message: err instanceof Error ? err.message : 'Error al eliminar equipo',
        type: 'error',
      });
    } finally {
      setDeviceToDelete(null);
    }
  };

  const getClientName = (id: string | number) => {
    const client = clients.find((c) => String(c.id) === String(id));
    return client ? client.fullName : 'Cliente Desconocido';
  };

  const filteredDevices = devices.filter((d) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      d.brand.toLowerCase().includes(q) ||
      d.model.toLowerCase().includes(q) ||
      d.type.toLowerCase().includes(q) ||
      getClientName(d.clientId).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
            Directorio de Equipos
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            // Gestiona los dispositivos que ingresan al taller.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="btn-primary w-full sm:w-fit shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" /> Nuevo Equipo
        </button>
      </div>

      <div className="relative w-full sm:max-w-md min-w-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar equipo por marca o modelo..."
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
                    Propietario
                  </th>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                    Especificaciones
                  </th>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider text-right">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a2a2a]">
                {filteredDevices.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 sm:p-12 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <MonitorSmartphone className="h-10 w-10 sm:h-12 sm:w-12 text-slate-600 mb-3" />
                        <p className="text-sm sm:text-lg font-medium text-slate-400">
                          No hay equipos registrados
                        </p>
                        <p className="text-xs sm:text-sm mt-1 text-slate-500">
                          Haz clic en "Nuevo Equipo" para empezar.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredDevices.map((device) => (
                    <tr
                      key={device.id}
                      className="hover:bg-[#1a1a1a] transition-colors"
                    >
                      <td className="p-3 sm:p-4 whitespace-nowrap">
                        <p className="text-xs sm:text-sm font-medium text-slate-200 truncate max-w-[180px] sm:max-w-[220px]">
                          {device.brand} {device.model}
                        </p>
                        <p className="text-[11px] sm:text-xs text-slate-500">
                          {device.type}
                        </p>
                      </td>
                      <td className="p-3 sm:p-4 text-xs sm:text-sm text-[#00b8ff] font-mono whitespace-nowrap">
                        {getClientName(device.clientId)}
                      </td>
                      <td className="p-3 sm:p-4 text-xs sm:text-sm text-slate-400 truncate max-w-[160px] sm:max-w-[220px]">
                        {device.specs}
                      </td>
                      <td className="p-3 sm:p-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 text-xs font-medium rounded-sm capitalize border ${
                            device.status === 'en_reparacion'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                              : device.status === 'reparado'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : 'bg-slate-500/10 text-slate-400 border-slate-500/30'
                          }`}
                        >
                          {device.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3 sm:p-4 text-right whitespace-nowrap">
                        <div className="flex justify-end gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenModal(device)}
                            className="p-2 text-slate-400 hover:text-[#00b8ff] hover:bg-[#00b8ff]/10 rounded transition-colors"
                            title="Editar Equipo"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          {user?.role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => setDeviceToDelete(String(device.id))}
                              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                              title="Eliminar Equipo"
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
              className="p-2 absolute top-3 right-3 text-slate-400 hover:text-white transition-colors"
              aria-label="Cerrar modal"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-base sm:text-xl font-bold text-white mb-5 sm:mb-6 flex items-center gap-2 pr-8">
              {editingId ? (
                <Pencil className="text-[#00b8ff] shrink-0" />
              ) : (
                <MonitorSmartphone className="text-[#00ff9d] shrink-0" />
              )}
              <span className="truncate">
                {editingId ? 'Editar Equipo' : 'Registrar Nuevo Equipo'}
              </span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label">Propietario (Cliente)</label>
                <select
                  required
                  className="input-field"
                  value={formData.clientId}
                  onChange={(e) =>
                    setFormData({ ...formData, clientId: e.target.value })
                  }
                >
                  <option value="" disabled>
                    Seleccione un cliente...
                  </option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Tipo de Equipo</label>
                <select
                  className="input-field"
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                >
                  <option value="PC">PC de Escritorio</option>
                  <option value="Laptop">Laptop</option>
                  <option value="Celular">Celular</option>
                  <option value="Tablet">Tablet</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="form-label">Marca</label>
                  <input
                    required
                    className="input-field"
                    placeholder="HP, Lenovo..."
                    value={formData.brand}
                    onChange={(e) =>
                      setFormData({ ...formData, brand: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="form-label">Modelo</label>
                  <input
                    required
                    className="input-field"
                    placeholder="Pavilion..."
                    value={formData.model}
                    onChange={(e) =>
                      setFormData({ ...formData, model: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Especificaciones</label>
                <input
                  required
                  className="input-field"
                  placeholder="Core i5, 8GB RAM, 256GB SSD"
                  value={formData.specs}
                  onChange={(e) =>
                    setFormData({ ...formData, specs: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="form-label">Estado del Equipo</label>
                <select
                  className="input-field"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as DeviceStatus,
                    })
                  }
                >
                  <option value="en_reparacion">En Reparación</option>
                  <option value="reparado">Reparado / Listo</option>
                  <option value="entregado">Entregado</option>
                </select>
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
                  {editingId ? 'Actualizar Equipo' : 'Guardar Equipo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deviceToDelete}
        onClose={() => setDeviceToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Eliminar Equipo"
        message="¿Estás seguro de que deseas eliminar este equipo? Esta acción no se puede deshacer."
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