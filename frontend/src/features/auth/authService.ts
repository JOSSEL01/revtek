export type UserRole = 'admin' | 'tecnico' | 'cliente';

export interface UserDB {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
}

const USERS_KEY = 'revtek-users-db';

const isValidGmail = (email: string) =>
  /^[^\s@]+@gmail\.com$/i.test(email.trim());

export const authService = {
  register: (user: { fullName: string; email: string; password: string }) => {
    const normalizedEmail = user.email.trim().toLowerCase();
    if (!isValidGmail(normalizedEmail)) {
      throw new Error('Solo se permiten correos @gmail.com para registrarse.');
    }

    const users = authService.getUsers();
    if (users.some(u => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('El correo ya está registrado.');
    }

    const newUser: UserDB = {
      ...user,
      fullName: user.fullName.trim(),
      email: normalizedEmail,
      id: crypto.randomUUID(),
      role: 'cliente',
    };

    localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
    return newUser;
  },

  login: (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = authService.getUsers();

    const defaultAdmin: UserDB = {
      id: '0',
      fullName: 'Administrador Revtek',
      email: 'admin@revtek.com',
      password: 'admin123',
      role: 'admin',
    };

    const found =
      users.find(u => u.email.toLowerCase() === normalizedEmail && u.password === password) ||
      (normalizedEmail === defaultAdmin.email && password === defaultAdmin.password
        ? defaultAdmin
        : null);

    if (!found) {
      throw new Error('Credenciales incorrectas. Revisa tu correo o contraseña.');
    }
    return found;
  },

  getUsers: (): UserDB[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },
};