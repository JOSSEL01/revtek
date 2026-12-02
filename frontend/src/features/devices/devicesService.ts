import { equiposService as apiEquiposService } from '../../api';
import type { Device, DeviceStatus } from '../../types';

const mapStatusToObs = (status: DeviceStatus): string => `estado:${status}`;

const parseStatusFromObs = (obs?: string | null): DeviceStatus => {
  if (!obs) return 'en_reparacion';
  const match = obs.match(
    /estado:(operativo|en_reparacion|reparado|entregado)/,
  );
  return (match?.[1] as DeviceStatus) || 'en_reparacion';
};

const parseSpecsFromObs = (obs?: string | null): string => {
  if (!obs) return '';
  return obs.replace(/\s*\|\s*estado:[a-z_]+$/i, '').trim();
};

export const devicesService = {
  async list(): Promise<Device[]> {
    const data = await apiEquiposService.listar();
    return data.map((eq) => ({
      id: String(eq.id),
      clientId: String(eq.clienteId),
      type: eq.tipo,
      brand: eq.marca,
      model: eq.modelo,
      specs: parseSpecsFromObs(eq.observaciones),
      serialNumber: eq.numeroSerie ?? undefined,
      status: parseStatusFromObs(eq.observaciones),
      deleted: !eq.activo,
      createdAt: eq.creadoEn,
    }));
  },

  async create(
    data: Omit<Device, 'id' | 'deleted' | 'createdAt'>,
  ): Promise<Device> {
    const obs = `${data.specs.trim()} | ${mapStatusToObs(data.status)}`;
    const created = await apiEquiposService.crear({
      tipo: data.type,
      marca: data.brand.trim(),
      modelo: data.model.trim(),
      numeroSerie: data.serialNumber?.trim() || undefined,
      observaciones: obs,
      clienteId: Number(data.clientId),
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
    return {
      id: String(created.id),
      clientId: String(created.clienteId),
      type: created.tipo,
      brand: created.marca,
      model: created.modelo,
      specs: data.specs.trim(),
      serialNumber: created.numeroSerie ?? undefined,
      status: data.status,
      deleted: !created.activo,
      createdAt: created.creadoEn,
    };
  },

  async update(id: string, updates: Partial<Device>): Promise<void> {
    const currentList = await this.list();
    const current = currentList.find((d) => d.id === id);

    const nextSpecs =
      updates.specs !== undefined ? updates.specs.trim() : current?.specs || '';
    const nextStatus =
      updates.status !== undefined
        ? updates.status
        : current?.status || 'en_reparacion';

    await apiEquiposService.actualizar(Number(id), {
      ...(updates.clientId !== undefined
        ? { clienteId: Number(updates.clientId) }
        : {}),
      ...(updates.type !== undefined ? { tipo: updates.type } : {}),
      ...(updates.brand !== undefined ? { marca: updates.brand.trim() } : {}),
      ...(updates.model !== undefined ? { modelo: updates.model.trim() } : {}),
      ...(updates.serialNumber !== undefined
        ? { numeroSerie: updates.serialNumber.trim() }
        : {}),
      ...(updates.specs !== undefined || updates.status !== undefined
        ? { observaciones: `${nextSpecs} | ${mapStatusToObs(nextStatus)}` }
        : {}),
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
  },

  async delete(id: string): Promise<void> {
    await apiEquiposService.eliminar(Number(id));
    window.dispatchEvent(new Event('revtek-data-changed'));
  },
};