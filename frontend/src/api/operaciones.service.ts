import { api } from './api';
import type { Cliente } from './taller.service';

// --- CONSULTAS REMOTAS ---
export type OrigenConsulta = 'landing' | 'portal';
export type EstadoConsulta =
  | 'pendiente'
  | 'en_revision'
  | 'respondida'
  | 'cerrada';

export interface ConsultaRemota {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  origen: OrigenConsulta;
  asunto: string;
  mensaje: string;
  respuestaTecnica: string | null;
  estado: EstadoConsulta;
  clienteId: number | null;
  cliente?: Cliente | null;
  activo: boolean;
  creadoEn: string;
}

export interface CreateConsultaPayload {
  nombre: string;
  email: string;
  telefono?: string;
  origen?: OrigenConsulta;
  asunto: string;
  mensaje: string;
  clienteId?: number;
}

export interface UpdateConsultaPayload extends Partial<CreateConsultaPayload> {
  estado?: EstadoConsulta;
  respuestaTecnica?: string;
}

export const consultasRemotasService = {
  listar: (filtros?: { origen?: OrigenConsulta; estado?: EstadoConsulta }) => {
    const params = new URLSearchParams();
    if (filtros?.origen) params.set('origen', filtros.origen);
    if (filtros?.estado) params.set('estado', filtros.estado);
    const query = params.toString() ? `?${params.toString()}` : '';
    return api.get<ConsultaRemota[]>(`/consultas-remotas${query}`);
  },
  obtener: (id: number) =>
    api.get<ConsultaRemota>(`/consultas-remotas/${id}`),
  crear: (payload: CreateConsultaPayload) =>
    api.post<ConsultaRemota>('/consultas-remotas', payload),
  actualizar: (id: number, payload: UpdateConsultaPayload) =>
    api.patch<ConsultaRemota>(`/consultas-remotas/${id}`, payload),
  eliminar: (id: number) =>
    api.delete<{ mensaje: string }>(`/consultas-remotas/${id}`),
};

// --- LOGS ---
export interface RegistroLog {
  id: number;
  usuarioId: number | null;
  usuario: string;
  evento: 'ingreso' | 'salida';
  ip: string;
  browser: string;
  fechaHora: string;
}

export const logsService = {
  listar: () => api.get<RegistroLog[]>('/logs'),
};

// --- ESTADÍSTICAS Y REPORTES ---
export interface ResumenEstadisticas {
  totales: {
    usuarios: number;
    clientes: number;
    equipos: number;
    servicios: number;
    consultasRemotas: number;
  };
  finanzas: {
    ingresoTotalEstimado: number;
    ingresoCompletado: number;
  };
  graficos: {
    serviciosPorEstado: Record<string, number>;
    consultasPorEstado: Record<string, number>;
    consultasPorOrigen: Record<string, number>;
  };
  ultimosLogs: RegistroLog[];
}

export const estadisticasReportesService = {
  obtenerResumen: () =>
    api.get<ResumenEstadisticas>('/estadisticas-reportes/resumen'),
  generarReporte: () =>
    api.get<{
      generadoEn: string;
      resumen: ResumenEstadisticas;
      reporte: {
        clientes: Cliente[];
        servicios: unknown[];
        consultasRemotas: ConsultaRemota[];
      };
    }>('/estadisticas-reportes/reporte'),
};