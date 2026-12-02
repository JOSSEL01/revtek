import { serviciosService as apiServiciosService } from '../../api';
import type { Update } from '../../types';

const VALID_TYPES: Array<Update['type']> = ['RAM', 'SSD', 'Software', 'SO'];

const parseUpdate = (srv: {
  id: number;
  equipoId: number;
  titulo: string;
  descripcion: string;
  costo: number | string;
  activo: boolean;
  creadoEn: string;
}): Update => {
  const match = srv.descripcion.match(/^[(RAM|SSD|Software|SO)]\s*(.*)$/i);
  const rawType = match?.[1]?.toUpperCase();
  const matchedType =
    VALID_TYPES.find((t) => t.toUpperCase() === rawType) ||
    (srv.titulo.toLowerCase().includes('ssd')
      ? 'SSD'
      : srv.titulo.toLowerCase().includes('ram')
        ? 'RAM'
        : srv.titulo.toLowerCase().includes('so')
          ? 'SO'
          : 'Software');

  return {
    id: String(srv.id),
    deviceId: String(srv.equipoId),
    type: matchedType,
    detail: match ? match[2].trim() : srv.descripcion,
    cost: Number(srv.costo) || 0,
    deleted: !srv.activo,
    createdAt: srv.creadoEn,
  };
};

export const updatesService = {
  async list(): Promise<Update[]> {
    const data = await apiServiciosService.listar();
    return data
      .filter(
        (s) =>
          /^[(RAM|SSD|Software|SO)]/i.test(s.descripcion) ||
          s.titulo.toLowerCase().includes('actualización'),
      )
      .map(parseUpdate);
  },

  async create(
    data: Omit<Update, 'id' | 'deleted' | 'createdAt'>,
  ): Promise<Update> {
    const created = await apiServiciosService.crear({
      titulo: `Actualización ${data.type}`,
      descripcion: `[${data.type}] ${data.detail.trim()}`,
      estado: 'completado',
      costo: Number(data.cost) || 0,
      equipoId: Number(data.deviceId),
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
    return parseUpdate(created);
  },

  async update(id: string, updates: Partial<Update>): Promise<void> {
    const currentList = await this.list();
    const current = currentList.find((u) => u.id === id);
    const nextType = updates.type ?? current?.type ?? 'RAM';
    const nextDetail =
      updates.detail !== undefined
        ? updates.detail.trim()
        : current?.detail || '';

    await apiServiciosService.actualizar(Number(id), {
      ...(updates.deviceId !== undefined
        ? { equipoId: Number(updates.deviceId) }
        : {}),
      titulo: `Actualización ${nextType}`,
      descripcion: `[${nextType}] ${nextDetail}`,
      ...(updates.cost !== undefined ? { costo: Number(updates.cost) } : {}),
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
  },

  async delete(id: string): Promise<void> {
    await apiServiciosService.eliminar(Number(id));
    window.dispatchEvent(new Event('revtek-data-changed'));
  },
};