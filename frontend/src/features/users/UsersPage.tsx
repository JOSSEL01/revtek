import { useEffect, useState, type FormEvent } from 'react';
import {
  Plus,
  Trash2,
  Search,
  UserCog,
  X,
  Pencil,
  Shield,
  User as UserIcon,
} from 'lucide-react';
import { usersService } from './usersService';
import type { Role, User } from '../../types';
import { TableSkeleton } from '../../components/TableSkeleton';
import { Toast } from '../../components/Toast';
import { ConfirmModal } from '../../components/ConfirmModal';
import { useAuthStore } from '../../store/authStore';

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    fullName: string;
    email: string;
    role: Role;
    active: boolean;
  }>({
    fullName: '',
    email: '',
    role: 'tecnico',
    active: true,
  });

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const currentUser = useAuthStore((state) => state.user);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const usersData = await usersService.list();
      setUsers(usersData);
    } catch (err: unknown) {
      setToast({
        message:
          err instanceof Error ? err.message : 'Error al cargar usuarios',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingId(String(user.id));
      setFormData({
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        active: user.active ?? true,
      });
    } else {
      setEditingId(null);
      setFormData({
        fullName: '',
        email: '',
        role: 'tecnico',
        active: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await usersService.update(editingId, formData);
        setToast({
          message: 'Usuario actualizado correctamente',
          type: 'success',
        });
      } else {
        await usersService.create({ ...formData, password: 'Revtek123' });
        setToast({
          message: 'Usuario registrado exitosamente (clave inicial: Revtek123)',
          type: 'success',
        });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      setToast({
        message:
          err instanceof Error ? err.message : 'Error al guardar usuario',
        type: 'error',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await usersService.delete(userToDelete);
      await loadData();
      setToast({ message: 'Usuario eliminado', type: 'success' });
    } catch (err: unknown) {
      setToast({
        message:
          err instanceof Error ? err.message : 'Error al eliminar usuario',
        type: 'error',
      });
    } finally {
      setUserToDelete(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
            Gestión de Usuarios
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            // Administra las cuentas de técnicos y administradores.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="btn-primary w-full sm:w-fit shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" /> Nuevo Usuario
        </button>
      </div>

      <div className="relative w-full sm:max-w-md min-w-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar usuario..."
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
                    Usuario
                  </th>
                  <th className="p-3 sm:p-4 text-xs font-bold text-[#00ff9d] uppercase tracking-wider">
                    Rol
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
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 sm:p-12 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <UserCog className="h-10 w-10 sm:h-12 sm:w-12 text-slate-600 mb-3" />
                        <p className="text-sm sm:text-lg font-medium text-slate-400">
                          No hay usuarios registrados
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-[#1a1a1a] transition-colors"
                    >
                      <td className="p-3 sm:p-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-md bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center text-[#00ff9d] font-bold shrink-0">
                            {user.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-slate-200 truncate max-w-[180px] sm:max-w-[240px]">
                              {user.fullName}
                            </p>
                            <p className="text-[11px] sm:text-xs text-slate-500 truncate max-w-[180px] sm:max-w-[240px]">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 sm:p-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-sm border ${
                            user.role === 'admin'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                              : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                          }`}
                        >
                          {user.role === 'admin' ? (
                            <Shield size={12} className="shrink-0" />
                          ) : (
                            <UserIcon size={12} className="shrink-0" />
                          )}
                          {user.role.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 sm:p-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-sm border ${
                            user.active !== false
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-red-500/10 text-red-400 border-red-500/30'
                          }`}
                        >
                          {user.active !== false ? 'ACTIVO' : 'INACTIVO'}
                        </span>
                      </td>
                      <td className="p-3 sm:p-4 text-right whitespace-nowrap">
                        <div className="flex justify-end gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenModal(user)}
                            className="p-2 text-slate-400 hover:text-[#00b8ff] hover:bg-[#00b8ff]/10 rounded transition-colors"
                            title="Editar Usuario"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {currentUser?.role === 'admin' &&
                            String(currentUser.id) !== String(user.id) && (
                              <button
                                type="button"
                                onClick={() => setUserToDelete(String(user.id))}
                                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                                title="Eliminar Usuario"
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
                <UserCog className="text-[#00ff9d] shrink-0" />
              )}
              <span className="truncate">
                {editingId ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}
              </span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label">Nombre Completo</label>
                <input
                  required
                  className="input-field"
                  placeholder="Ej. Juan Pérez"
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="form-label">Correo Electrónico</label>
                <input
                  required
                  type="email"
                  className="input-field"
                  placeholder="juan@revtek.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="form-label">Rol del Sistema</label>
                <select
                  className="input-field"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value as Role })
                  }
                >
                  <option value="tecnico">Técnico</option>
                  <option value="admin">Administrador</option>
                  <option value="cliente">Cliente</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="active-check"
                  className="w-4 h-4 shrink-0 rounded border-[#2a2a2a] bg-[#1a1a1a] text-[#00ff9d] focus:ring-[#00ff9d]"
                  checked={formData.active}
                  onChange={(e) =>
                    setFormData({ ...formData, active: e.target.checked })
                  }
                />
                <label
                  htmlFor="active-check"
                  className="text-xs sm:text-sm text-slate-300 cursor-pointer"
                >
                  Permitir acceso al sistema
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
                  {editingId ? 'Actualizar Usuario' : 'Guardar Usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Eliminar Usuario"
        message="¿Estás seguro de que deseas eliminar este usuario? Ya no podrá acceder al sistema."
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