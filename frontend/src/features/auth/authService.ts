import { authService as apiAuthService, usuariosService } from '../../api';
import type { Role, User } from '../../types';

export type UserRole = Role;

export interface UserDB {
  id: string;
  fullName: string;
  email: string;
  password?: string;
  role: UserRole;
  active?: boolean;
}

const isValidGmail = (email: string) =>
  /^[^\s@]+@gmail\.com$/i.test(email.trim());

export const authService = {
  register: async (user: {
    fullName: string;
    email: string;
    password: string;
  }): Promise<UserDB> => {
    const normalizedEmail = user.email.trim().toLowerCase();
    if (!isValidGmail(normalizedEmail)) {
      throw new Error('Solo se permiten correos @gmail.com para registrarse.');
    }

    const created = await usuariosService.crear({
      nombre: user.fullName.trim(),
      email: normalizedEmail,
      password: user.password,
      rol: 'cliente',
    });

    return {
      id: String(created.id),
      fullName: created.nombre,
      email: created.email,
      role: created.rol,
      active: created.activo,
    };
  },

  login: async (
    email: string,
    password: string,
    captchaToken: string,
    captchaRespuesta: string,
  ): Promise<User> => {
    const normalizedEmail = email.trim().toLowerCase();
    const res = await apiAuthService.login(
      normalizedEmail,
      password,
      captchaToken,
      captchaRespuesta,
    );
    const u = res.usuario;

    return {
      id: String(u.id),
      fullName: u.nombre,
      email: u.email,
      role: u.rol,
      active: u.activo,
    };
  },

  recoverPassword: async (
    email: string,
    nuevaPassword: string,
  ): Promise<string> => {
    const res = await apiAuthService.recuperarPassword(
      email.trim().toLowerCase(),
      nuevaPassword,
    );
    return res.mensaje;
  },
};