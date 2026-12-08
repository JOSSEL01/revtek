import { Injectable, InternalServerErrorException } from '@nestjs/common';

@Injectable()
export class MailService {
  private async enviarCorreoBrevo(
    destinatarioEmail: string,
    destinatarioNombre: string,
    asunto: string,
    htmlContent: string,
  ): Promise<void> {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
      throw new InternalServerErrorException(
        'BREVO_API_KEY no está configurada en el servidor.',
      );
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: 'Revtek Soporte',
          email: 'jamamani70@umsa.bo',
        },
        to: [
          {
            email: destinatarioEmail,
            name: destinatarioNombre || 'Usuario Revtek',
          },
        ],
        subject: asunto,
        htmlContent,
      }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new InternalServerErrorException(
        `Error enviando correo con Brevo: ${JSON.stringify(data)}`,
      );
    }
  }

  async enviarEnlaceRecuperacion(
    destinatarioEmail: string,
    destinatarioNombre: string,
    enlaceRecuperacion: string,
  ): Promise<void> {
    const htmlContent = `
      <div style="font-family: monospace; background: #0d1117; color: #e6edf3; padding: 24px; border-radius: 8px;">
        <h2 style="color: #2ea043;">&gt;_ Revtek - Recuperación de Contraseña</h2>
        <p>Hola <strong>${destinatarioNombre || 'Usuario'}</strong>,</p>
        <p>Recibimos una solicitud para restablecer tu contraseña. Haz clic en el siguiente botón (válido por 15 minutos):</p>
        <p style="margin: 24px 0;">
          <a href="${enlaceRecuperacion}" style="background: #238636; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-decoration: none; display: inline-block; font-weight: bold;">
            Restablecer contraseña
          </a>
        </p>
        <p style="font-size: 12px; color: #8b949e;">Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
      </div>
    `;

    await this.enviarCorreoBrevo(
      destinatarioEmail,
      destinatarioNombre,
      'Recuperación de contraseña - Revtek',
      htmlContent,
    );
  }

  async enviarConfirmacionPassword(
    destinatarioEmail: string,
    destinatarioNombre: string,
  ): Promise<void> {
    const htmlContent = `
      <div style="font-family: monospace; background: #0d1117; color: #e6edf3; padding: 24px; border-radius: 8px;">
        <h2 style="color: #2ea043;">&gt;_ Revtek - Contraseña Actualizada</h2>
        <p>Hola <strong>${destinatarioNombre || 'Usuario'}</strong>,</p>
        <p>Tu contraseña de <strong>Revtek</strong> ha sido actualizada correctamente.</p>
        <p style="font-size: 12px; color: #8b949e;">Si tú no realizaste este cambio, contacta de inmediato al administrador del sistema.</p>
      </div>
    `;

    await this.enviarCorreoBrevo(
      destinatarioEmail,
      destinatarioNombre,
      'Contraseña actualizada - Revtek',
      htmlContent,
    );
  }
}