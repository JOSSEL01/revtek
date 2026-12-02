import { usuariosService as apiUsuariosService } from '../../api';
import type { User } from '../../types';

export const usersService = {
  async list(): Promise<User[]> {
    const data = await apiUsuariosService.listar();
    return data.map((u) => ({
      id: String(u.id),
      fullName: u.nombre,
      email: u.email,
      role: u.rol,
      active: u.activo,
      deleted: !u.activo,
      createdAt: u.creadoEn,
    }));
  },

  async create(
    data: Omit<User, 'id' | 'deleted'>,
  ): Promise<User> {
    const created = await apiUsuariosService.crear({
      nombre: data.fullName.trim(),
      email: data.email.trim(),
      password: data.password || 'revtek123',
      rol: data.role,
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
    return {
      id: String(created.id),
      fullName: created.nombre,
      email: created.email,
      role: created.rol,
      active: created.activo,
      deleted: !created.activo,
      createdAt: created.creadoEn,
    };
  },

  async update(id: string, updates: Partial<User>): Promise<void> {
    await apiUsuariosService.actualizar(Number(id), {
      ...(updates.fullName !== undefined
        ? { nombre: updates.fullName.trim() }
        : {}),
      ...(updates.email !== undefined ? { email: updates.email.trim() } : {}),
      ...(updates.role !== undefined ? { rol: updates.role } : {}),
      ...(updates.password ? { password: updates.password } : {}),
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
  },

  async delete(id: string): Promise<void> {
    await apiUsuariosService.eliminar(Number(id));
    window.dispatchEvent(new Event('revtek-data-changed'));
  },
};