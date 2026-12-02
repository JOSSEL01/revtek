import { serviciosService as apiServiciosService } from '../../api';
import type { Service, ServiceType } from '../../types';

const TYPE_LABELS: Record<ServiceType, string> = {
  instalacion_so: 'Instalación de SO',
  actualizacion_hardware: 'Actualización de Hardware',
  actualizacion_software: 'Actualización de Software',
  limpieza: 'Limpieza',
};

const parseServiceType = (titulo?: string): ServiceType => {
  const lower = (titulo || '').toLowerCase();
  if (lower.includes('hardware')) return 'actualizacion_hardware';
  if (lower.includes('software')) return 'actualizacion_software';
  if (lower.includes('limpieza')) return 'limpieza';
  return 'instalacion_so';
};

export const servicesService = {
  async list(): Promise<Service[]> {
    const data = await apiServiciosService.listar();
    return data.map((srv) => {
      const parsedType = parseServiceType(srv.titulo);
      return {
        id: String(srv.id),
        deviceId: String(srv.equipoId),
        type: parsedType,
        title: srv.titulo,
        description: srv.descripcion,
        cost: Number(srv.costo) || 0,
        status: srv.estado,
        date: (srv.creadoEn || '').split('T')[0] || '',
        deleted: !srv.activo,
        createdAt: srv.creadoEn,
      };
    });
  },

  async create(
    data: Omit<Service, 'id' | 'deleted' | 'createdAt'>,
  ): Promise<Service> {
    const title = data.title?.trim() || TYPE_LABELS[data.type] || 'Servicio';
    const created = await apiServiciosService.crear({
      titulo: title,
      descripcion: data.description.trim(),
      estado: data.status ?? 'pendiente',
      costo: data.cost ?? 0,
      equipoId: Number(data.deviceId),
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
    return {
      id: String(created.id),
      deviceId: String(created.equipoId),
      type: data.type,
      title: created.titulo,
      description: created.descripcion,
      cost: Number(created.costo) || 0,
      status: created.estado,
      date: data.date || (created.creadoEn || '').split('T')[0] || '',
      deleted: !created.activo,
      createdAt: created.creadoEn,
    };
  },

  async update(id: string, updates: Partial<Service>): Promise<void> {
    await apiServiciosService.actualizar(Number(id), {
      ...(updates.deviceId !== undefined
        ? { equipoId: Number(updates.deviceId) }
        : {}),
      ...(updates.type !== undefined
        ? { titulo: updates.title?.trim() || TYPE_LABELS[updates.type] }
        : updates.title !== undefined
          ? { titulo: updates.title.trim() }
          : {}),
      ...(updates.description !== undefined
        ? { descripcion: updates.description.trim() }
        : {}),
      ...(updates.status !== undefined ? { estado: updates.status } : {}),
      ...(updates.cost !== undefined ? { costo: Number(updates.cost) } : {}),
    });

    window.dispatchEvent(new Event('revtek-data-changed'));
  },

  async delete(id: string): Promise<void> {
    await apiServiciosService.eliminar(Number(id));
    window.dispatchEvent(new Event('revtek-data-changed'));
  },
};