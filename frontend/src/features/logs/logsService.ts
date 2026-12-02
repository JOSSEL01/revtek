import { logsService as apiLogsService } from '../../api';

export interface AccessLog {
  id: string;
  userName: string;
  email: string;
  event: 'ingreso' | 'salida';
  browser: string;
  timestamp: string;
}

export const logsService = {
  async list(): Promise<AccessLog[]> {
    const data = await apiLogsService.listar();
    return data.map((item) => {
      const isMobile = /mobile|android|iphone/i.test(item.browser || '');
      return {
        id: String(item.id),
        userName: item.usuario,
        email: item.usuario,
        event: item.evento,
        browser: isMobile ? 'Móvil' : 'Escritorio',
        timestamp: item.fechaHora,
      };
    });
  },
};