import { clientesService as apiClientesService } from '../../api';
import type { Client } from '../../types';

export const clientsService = {
  async list(): Promise<Client[]> {
    const data = await apiClientesService.listar();
    return data.map((c) => ({
      id: String(c.id),
      fullName: c.nombre,
      email: c.email,
      phone: c.telefono ?? '',
      address: c.direccion ?? '',
      deleted: !c.activo,
      createdAt: c.creadoEn,
    }));
  },

  async create(
    client: Omit<Client, 'id' | 'deleted' | 'createdAt'>,
  ): Promise<Client> {
    const created = await apiClientesService.crear({
      nombre: client.fullName.trim(),
      email: client.email.trim(),
      telefono: client.phone.trim() || undefined,
      direccion: client.address.trim() || undefined,
    });
    window.dispatchEvent(new Event('revtek-data-changed'));
    return {
      id: String(created.id),
      fullName: created.nombre,
      email: created.email,
      phone: created.telefono ?? '',
      address: created.direccion ?? '',
      deleted: !created.activo,
      createdAt: created.creadoEn,
    };
  },

  async update(id: string, updates: Partial<Client>): Promise<void> {
    await apiClientesService.actualizar(Number(id), {
      ...(updates.fullName !== undefined
        ? { nombre: updates.fullName.trim() }
        : {}),
      ...(updates.email !== undefined ? { email: updates.email.trim() } : {}),
      ...(updates.phone !== undefined
        ? { telefono: updates.phone.trim() }
        : {}),
      ...(updates.address !== undefined
        ? { direccion: updates.address.trim() }
        : {}),
    });
    window.dispatchEvent(new Event('revtek-data-changed'));
  },

  async delete(id: string): Promise<void> {
    await apiClientesService.eliminar(Number(id));
    window.dispatchEvent(new Event('revtek-data-changed'));
  },
};