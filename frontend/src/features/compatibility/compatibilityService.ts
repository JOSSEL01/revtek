import { serviciosService as apiServiciosService } from '../../api';
import type { CompatibilityCheck } from '../../types';

const PREFIX = '[COMPATIBILIDAD]';

const parseCheck = (srv: {
  id: number;
  equipoId: number;
  descripcion: string;
  activo: boolean;
  creadoEn: string;
}): CompatibilityCheck => {
  const ramUpgrade = /RAM:SI/i.test(srv.descripcion);
  const ssdUpgrade = /SSD:SI/i.test(srv.descripcion);
  const osUpgrade = /SO:SI/i.test(srv.descripcion);
  const resMatch = srv.descripcion.match(/RESULTADO:\s*(.+)$/i);

  return {
    id: String(srv.id),
    deviceId: String(srv.equipoId),
    ramUpgrade,
    ssdUpgrade,
    osUpgrade,
    result: resMatch?.[1]?.trim() || 'Básico (No recomendado)',
    date: (srv.creadoEn || '').split('T')[0] || '',
    deleted: !srv.activo,
    createdAt: srv.creadoEn,
  };
};

const buildDescription = (data: {
  ramUpgrade: boolean;
  ssdUpgrade: boolean;
  osUpgrade: boolean;
  result: string;
}) =>
  `${PREFIX} RAM:${data.ramUpgrade ? 'SI' : 'NO'} | SSD:${data.ssdUpgrade ? 'SI' : 'NO'} | SO:${data.osUpgrade ? 'SI' : 'NO'} | RESULTADO: ${data.result}`;

export const compatibilityService = {
  async list(): Promise<CompatibilityCheck[]> {
    const data = await apiServiciosService.listar();
    return data
      .filter((s) => s.descripcion.startsWith(PREFIX))
      .map(parseCheck);
  },

  async create(
    data: Omit<CompatibilityCheck, 'id' | 'deleted' | 'createdAt'>,
  ): Promise<CompatibilityCheck> {
    const created = await apiServiciosService.crear({
      titulo: 'Evaluación de Compatibilidad',
      descripcion: buildDescription(data),
      estado: 'completado',
      costo: 0,
      equipoId: Number(data.deviceId),
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
    return parseCheck(created);
  },

  async update(
    id: string,
    updates: Partial<CompatibilityCheck>,
  ): Promise<void> {
    const currentList = await this.list();
    const current = currentList.find((c) => c.id === id);

    const next = {
      ramUpgrade: updates.ramUpgrade ?? current?.ramUpgrade ?? false,
      ssdUpgrade: updates.ssdUpgrade ?? current?.ssdUpgrade ?? false,
      osUpgrade: updates.osUpgrade ?? current?.osUpgrade ?? false,
      result: updates.result ?? current?.result ?? 'Básico (No recomendado)',
    };

    await apiServiciosService.actualizar(Number(id), {
      ...(updates.deviceId !== undefined
        ? { equipoId: Number(updates.deviceId) }
        : {}),
      descripcion: buildDescription(next),
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
  },

  async delete(id: string): Promise<void> {
    await apiServiciosService.eliminar(Number(id));
    window.dispatchEvent(new Event('revtek-data-changed'));
  },
};