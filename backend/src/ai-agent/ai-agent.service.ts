import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class AiAgentService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  private async obtenerModeloActivo(apiKey: string): Promise<string> {
    const preferred = [
      'llama-3.1-8b-instant',
      'openai/gpt-oss-20b',
      'openai/gpt-oss-120b',
      'qwen/qwen3-32b',
    ];

    try {
      const res = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (!res.ok) return preferred[0];

      const data = await res.json();
      const disponibles: string[] = (data?.data ?? [])
        .map((m: { id?: string }) => m.id)
        .filter(
          (id: string | undefined): id is string =>
            typeof id === 'string' &&
            !id.includes('whisper') &&
            !id.includes('guard') &&
            !id.includes('tts'),
        );

      for (const candidato of preferred) {
        if (disponibles.includes(candidato)) return candidato;
      }
      if (disponibles.length > 0) return disponibles[0];
    } catch {
      // Usa el modelo por defecto si falla la consulta previa
    }

    return preferred[0];
  }

  async chat(mensaje: string): Promise<{ respuesta: string }> {
    const apiKey = process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new InternalServerErrorException(
        'API key no configurada en el servidor.',
      );
    }

    let resumenTaller = 'Contexto de base de datos no disponible.';
    try {
      const [clientes] = await this.dataSource.query(
        'SELECT COUNT(*) AS total FROM clientes WHERE deleted = 0',
      );
      const [equipos] = await this.dataSource.query(
        'SELECT COUNT(*) AS total FROM equipos WHERE deleted = 0',
      );
      const [servicios] = await this.dataSource.query(
        'SELECT COUNT(*) AS total FROM servicios WHERE deleted = 0',
      );
      resumenTaller = `Datos actuales del taller Revtek: ${clientes?.total ?? 0} clientes activos, ${equipos?.total ?? 0} equipos registrados y ${servicios?.total ?? 0} servicios realizados.`;
    } catch {
      // Continúa si alguna tabla usa otro esquema
    }

    const systemInstruction = `Eres Revtek AI, el asistente técnico inteligente del sistema de gestión de servicio técnico Revtek.
Tu función es ayudar a técnicos y administradores con:
1. Diagnóstico de fallas en PC, laptops y celulares.
2. Recomendaciones de limpieza, mantenimiento preventivo, compatibilidad de hardware y actualizaciones de software.
3. Consultas operativas del taller (${resumenTaller}).
Responde siempre en español, de forma clara, técnica, directa y concisa.`;

    try {
      const model = await this.obtenerModeloActivo(apiKey);
      const res = await fetch(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemInstruction },
              { role: 'user', content: mensaje },
            ],
            temperature: 0.4,
          }),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || `HTTP ${res.status}`);
      }

      return {
        respuesta:
          data?.choices?.[0]?.message?.content ??
          'No se pudo generar una respuesta.',
      };
    } catch (error: any) {
      throw new InternalServerErrorException(
        `Error al comunicarse con el agente inteligente: ${error?.message || 'Error desconocido'}`,
      );
    }
  }
}
