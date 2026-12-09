import { api } from './api';

export type RolUsuario = 'admin' | 'tecnico' | 'cliente';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
  creadoEn?: string;
}

export interface CreateUsuarioPayload {
  nombre: string;
  email: string;
  password: string;
  rol?: RolUsuario;
}

export const authService = {
  login: (
    email: string,
    password: string,
    captchaToken: string,
    captchaRespuesta: string,
  ) =>
    api.post<{ mensaje: string; usuario: Usuario }>('/auth/login', {
      email,
      password,
      captchaToken,
      captchaRespuesta,
    }),

  logout: (email?: string, usuario?: string) =>
    api.post<{ mensaje: string; usuario: string }>('/auth/logout', {
      email,
      usuario,
    }),

  recuperarPassword: (email: string, nuevaPassword: string) =>
    api.post<{ mensaje: string; email: string }>('/auth/recuperar-password', {
      email,
      nuevaPassword,
    }),
};

export const usuariosService = {
  listar: () => api.get<Usuario[]>('/usuarios'),
  obtener: (id: number) => api.get<Usuario>(`/usuarios/${id}`),
  crear: (payload: CreateUsuarioPayload) =>
    api.post<Usuario>('/usuarios', payload),
  actualizar: (id: number, payload: Partial<CreateUsuarioPayload>) =>
    api.patch<Usuario>(`/usuarios/${id}`, payload),
  eliminar: (id: number) =>
    api.delete<{ mensaje: string }>(`/usuarios/${id}`),
};