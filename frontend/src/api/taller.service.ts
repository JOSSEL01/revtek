import { api } from './api';

// --- CLIENTES ---
export interface Cliente {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  direccion: string | null;
  activo: boolean;
  creadoEn: string;
}

export interface ClientePayload {
  nombre: string;
  email: string;
  telefono?: string;
  direccion?: string;
}

export const clientesService = {
  listar: () => api.get<Cliente[]>('/clientes'),
  obtener: (id: number) => api.get<Cliente>(`/clientes/${id}`),
  crear: (payload: ClientePayload) => api.post<Cliente>('/clientes', payload),
  actualizar: (id: number, payload: Partial<ClientePayload>) =>
    api.patch<Cliente>(`/clientes/${id}`, payload),
  eliminar: (id: number) =>
    api.delete<{ mensaje: string }>(`/clientes/${id}`),
};

// --- EQUIPOS ---
export interface Equipo {
  id: number;
  tipo: string;
  marca: string;
  modelo: string;
  numeroSerie: string | null;
  observaciones: string | null;
  clienteId: number;
  cliente?: Cliente;
  activo: boolean;
  creadoEn: string;
}

export interface EquipoPayload {
  tipo: string;
  marca: string;
  modelo: string;
  numeroSerie?: string;
  observaciones?: string;
  clienteId: number;
}

export const equiposService = {
  listar: () => api.get<Equipo[]>('/equipos'),
  obtener: (id: number) => api.get<Equipo>(`/equipos/${id}`),
  crear: (payload: EquipoPayload) => api.post<Equipo>('/equipos', payload),
  actualizar: (id: number, payload: Partial<EquipoPayload>) =>
    api.patch<Equipo>(`/equipos/${id}`, payload),
  eliminar: (id: number) =>
    api.delete<{ mensaje: string }>(`/equipos/${id}`),
};

// --- SERVICIOS ---
export type EstadoServicio =
  | 'pendiente'
  | 'en_proceso'
  | 'completado'
  | 'cancelado';

export interface Servicio {
  id: number;
  titulo: string;
  descripcion: string;
  estado: EstadoServicio;
  costo: number | string;
  equipoId: number;
  equipo?: Equipo;
  activo: boolean;
  creadoEn: string;
}

export interface ServicioPayload {
  titulo: string;
  descripcion: string;
  estado?: EstadoServicio;
  costo?: number;
  equipoId: number;
}

export const serviciosService = {
  listar: () => api.get<Servicio[]>('/servicios'),
  obtener: (id: number) => api.get<Servicio>(`/servicios/${id}`),
  crear: (payload: ServicioPayload) =>
    api.post<Servicio>('/servicios', payload),
  actualizar: (id: number, payload: Partial<ServicioPayload>) =>
    api.patch<Servicio>(`/servicios/${id}`, payload),
  eliminar: (id: number) =>
    api.delete<{ mensaje: string }>(`/servicios/${id}`),
};