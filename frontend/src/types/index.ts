export type Role = 'admin' | 'tecnico' | 'cliente';

export interface User {
  id: string | number;
  fullName: string;
  email: string;
  role: Role;
  active: boolean;
  password?: string;
  deleted?: boolean;
  createdAt?: string;
}

export interface Client {
  id: string | number;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  deleted: boolean;
  createdAt?: string;
}

export type DeviceType = 'PC' | 'Laptop' | 'Celular' | 'Tablet';
export type DeviceStatus =
  | 'operativo'
  | 'en_reparacion'
  | 'reparado'
  | 'entregado';

export interface Device {
  id: string | number;
  clientId: string | number;
  type: DeviceType | string;
  brand: string;
  model: string;
  specs: string;
  serialNumber?: string;
  status: DeviceStatus;
  deleted: boolean;
  createdAt: string;
}

export type ServiceType =
  | 'instalacion_so'
  | 'actualizacion_hardware'
  | 'actualizacion_software'
  | 'limpieza';

export interface Service {
  id: string | number;
  deviceId: string | number;
  type: ServiceType;
  title?: string;
  description: string;
  cost?: number;
  status?: 'pendiente' | 'en_proceso' | 'completado' | 'cancelado';
  date: string;
  deleted: boolean;
  createdAt: string;
}

export interface Cleaning {
  id: string | number;
  deviceId: string | number;
  type: 'fisica' | 'digital';
  notes: string;
  date: string;
  deleted: boolean;
  createdAt: string;
}

export interface Update {
  id: string | number;
  deviceId: string | number;
  type: 'RAM' | 'SSD' | 'Software' | 'SO';
  detail: string;
  cost: number;
  deleted: boolean;
  createdAt: string;
}

export interface CompatibilityCheck {
  id: string | number;
  deviceId: string | number;
  ramUpgrade: boolean;
  ssdUpgrade: boolean;
  osUpgrade: boolean;
  result: string;
  date: string;
  deleted: boolean;
  createdAt: string;
}