// src/features/services/cleaningService.ts
import { serviciosService as apiServiciosService } from '../../api';
import type { Cleaning } from '../../types';

export const cleaningService = {
  async list(): Promise<Cleaning[]> {
    const data = await apiServiciosService.listar();
    return data
      .filter(
        (srv) =>
          srv.titulo.toLowerCase().includes('limpieza') ||
          srv.descripcion.toLowerCase().startsWith('[limpieza '),
      )
      .map((srv) => {
        const isDigital =
          srv.titulo.toLowerCase().includes('digital') ||
          srv.descripcion.toLowerCase().includes('[limpieza digital]');
        const cleanNotes = srv.descripcion
          .replace(/^\[limpieza (fisica|digital)\]\s*/i, '')
          .trim();

        return {
          id: String(srv.id),
          deviceId: String(srv.equipoId),
          type: isDigital ? 'digital' : 'fisica',
          notes: cleanNotes || srv.descripcion,
          date: (srv.creadoEn || '').split('T')[0] || '',
          deleted: !srv.activo,
          createdAt: srv.creadoEn,
        };
      });
  },

  async create(
    data: Omit<Cleaning, 'id' | 'deleted' | 'createdAt'>,
  ): Promise<Cleaning> {
    const created = await apiServiciosService.crear({
      titulo: `Limpieza ${data.type}`,
      descripcion: `[limpieza ${data.type}] ${data.notes.trim()}`,
      estado: 'completado',
      costo: 0,
      equipoId: Number(data.deviceId),
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
    return {
      id: String(created.id),
      deviceId: String(created.equipoId),
      type: data.type,
      notes: data.notes.trim(),
      date: data.date || (created.creadoEn || '').split('T')[0] || '',
      deleted: !created.activo,
      createdAt: created.creadoEn,
    };
  },

  async update(id: string, updates: Partial<Cleaning>): Promise<void> {
    const currentList = await this.list();
    const current = currentList.find((c) => c.id === id);
    const nextType = updates.type ?? current?.type ?? 'fisica';
    const nextNotes =
      updates.notes !== undefined ? updates.notes.trim() : current?.notes || '';

    await apiServiciosService.actualizar(Number(id), {
      ...(updates.deviceId !== undefined
        ? { equipoId: Number(updates.deviceId) }
        : {}),
      titulo: `Limpieza ${nextType}`,
      descripcion: `[limpieza ${nextType}] ${nextNotes}`,
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
  },

  async delete(id: string): Promise<void> {
    await apiServiciosService.eliminar(Number(id));
    window.dispatchEvent(new Event('revtek-data-changed'));
  },
};